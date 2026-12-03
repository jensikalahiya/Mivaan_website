import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Component,
  Suspense,
  type MutableRefObject,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { BRAND_HEX } from "@/styles/theme";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

export interface ClapInteractionState {
  pointerX: number;
  pointerY: number;
  burst: number;
}

class ClapErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Loads /assets/models/clap.fbx and /assets/models/office_chair.glb.
 * Holds seated pose at t=0 until `triggered` flips true when scrolled into view,
 * then automatically plays the Stand -> Clap -> Sit-Down sequence once in real time.
 */
function ClapAndChairRig({
  interactionRef,
  triggered,
  playCount,
  lowDetail,
  onBeatChange,
}: {
  interactionRef: MutableRefObject<ClapInteractionState>;
  triggered: boolean;
  playCount: number;
  lowDetail: boolean;
  onBeatChange: (beat: 0 | 1 | 2) => void;
}) {
  const fbxRaw = useLoader(FBXLoader, "/assets/models/clap.fbx");
  const chairGltf = useGLTF("/assets/models/office_chair.glb");

  const stageRef = useRef<THREE.Group | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const clipDurationRef = useRef(4.63);
  const lastBeatRef = useRef<0 | 1 | 2>(0);
  const { camera } = useThree();

  const characterScene = useMemo(() => cloneSkinned(fbxRaw), [fbxRaw]);
  const chairScene = useMemo(() => chairGltf.scene.clone(true), [chairGltf.scene]);

  useLayoutEffect(() => {
    // 1. Normalize character to ~1.72m tall facing +Z
    characterScene.scale.setScalar(1);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const normScale = 1.72 / 174.44;
    characterScene.scale.setScalar(normScale);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    // 2. Ground office_chair.glb cleanly beneath seated hips
    chairScene.scale.setScalar(1);
    chairScene.position.set(0, 0, 0);
    chairScene.rotation.set(0, 0, 0);
    chairScene.updateMatrixWorld(true);

    const rawChairBox = new THREE.Box3().setFromObject(chairScene);
    const chairSize = rawChairBox.getSize(new THREE.Vector3());
    const chairHeight = Math.max(chairSize.y, 0.001);
    const chairScale = 1.24 / chairHeight;
    chairScene.scale.setScalar(chairScale);
    chairScene.updateMatrixWorld(true);

    const scaledChairBox = new THREE.Box3().setFromObject(chairScene);
    const chairCenter = scaledChairBox.getCenter(new THREE.Vector3());
    chairScene.position.set(-chairCenter.x, -scaledChairBox.min.y, -0.06);
    chairScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    // 3. Configure one-shot Sit -> Stand & Clap -> Sit-Back-Down AnimationAction
    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const clip =
      fbxRaw.animations?.find((a) => a.duration > 0.1) ?? fbxRaw.animations?.[0];

    if (clip) {
      clipDurationRef.current = Math.max(0.2, clip.duration);
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      action.paused = true;
      action.time = 0;
      mixer.update(0);
      actionRef.current = action;
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, chairScene, fbxRaw]);

  // Trigger real-time playback when entering viewport or clicking replay
  useEffect(() => {
    const action = actionRef.current;
    if (!action || !triggered) return;

    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.paused = false;
    action.play();
  }, [triggered, playCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (mixerRef.current && triggered) {
      mixerRef.current.update(dt);
    }

    const duration = clipDurationRef.current;
    const elapsed = actionRef.current ? actionRef.current.time : 0;
    const p = THREE.MathUtils.clamp(elapsed / duration, 0, 1);

    const nextBeat: 0 | 1 | 2 = p < 0.16 ? 0 : p < 0.72 ? 1 : 2;
    if (nextBeat !== lastBeatRef.current) {
      lastBeatRef.current = nextBeat;
      onBeatChange(nextBeat);
    }

    if (interactionRef.current.burst > 0.001) {
      interactionRef.current.burst = Math.max(0, interactionRef.current.burst - dt * 1.8);
    }

    const { pointerX, pointerY, burst } = interactionRef.current;

    if (stageRef.current) {
      const baseYaw = lowDetail ? -0.22 : -0.34;
      stageRef.current.rotation.y = THREE.MathUtils.lerp(
        stageRef.current.rotation.y,
        baseYaw + pointerX * 0.18,
        dt * 4,
      );
    }

    if (haloRef.current) {
      const clapEnergy = Math.sin(
        Math.min(1, Math.max(0, (p - 0.15) / 0.65)) * Math.PI,
      );
      const scale =
        1 +
        clapEnergy * 0.16 +
        burst * 0.18 +
        Math.sin(state.clock.elapsedTime * 3) * 0.02;
      haloRef.current.scale.setScalar(scale);
    }

    const standArc = Math.sin(
      Math.min(1, Math.max(0, (p - 0.12) / 0.72)) * Math.PI,
    );
    const camX = (lowDetail ? 0.1 : -0.55) + pointerX * 0.22;
    const camY = 0.28 + standArc * 0.24 + pointerY * 0.14;
    const camZ = lowDetail ? 4.4 : 3.55;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, dt * 4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, dt * 4);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 4);
    camera.lookAt(lowDetail ? 0 : -0.35, -0.05 + standArc * 0.18, 0.1);
  });

  return (
    <group ref={stageRef} position={[lowDetail ? 0 : 0.45, -0.9, 0]}>
      <primitive object={chairScene} />
      <primitive object={characterScene} />

      <mesh
        ref={haloRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.008, 0.12]}
      >
        <ringGeometry args={[0.92, 1.05, 64]} />
        <meshStandardMaterial
          color={BRAND_HEX.red600}
          emissive={BRAND_HEX.red600}
          emissiveIntensity={1.4}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} receiveShadow>
        <circleGeometry args={[2.1, 48]} />
        <meshStandardMaterial
          color="#000000"
          transparent
          opacity={0.14}
          roughness={1}
        />
      </mesh>
    </group>
  );
}

/**
 * Lazy-loaded Three.js canvas for automatic stand -> clap -> sit playback upon arrival.
 */
export default function ClapChairStage({
  interactionRef,
  active,
  triggered,
  playCount,
  onBeatChange,
}: {
  interactionRef: MutableRefObject<ClapInteractionState>;
  active: boolean;
  triggered: boolean;
  playCount: number;
  onBeatChange: (beat: 0 | 1 | 2) => void;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <ClapErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [-0.55, 0.28, 3.55], fov: 42, near: 0.1, far: 45 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.85} color="#FFFFFF" />
          <directionalLight
            position={[3.5, 6, 4.5]}
            intensity={1.9}
            castShadow
            shadow-mapSize={[1024, 1024]}
            color="#FFFFFF"
          />
          <pointLight
            position={[-2.5, 2.2, 2.5]}
            intensity={2.6}
            distance={12}
            color={BRAND_HEX.red600}
          />
          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#FFFFFF"
                scale={[10, 4, 1]}
                position={[0, 5, -5]}
              />
              <Lightformer
                form="circle"
                intensity={2.8}
                color={BRAND_HEX.red600}
                scale={4}
                position={[-5, 2, 2]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <ClapAndChairRig
              interactionRef={interactionRef}
              triggered={triggered}
              playCount={playCount}
              lowDetail={isMobile || isLowTier}
              onBeatChange={onBeatChange}
            />
          </Suspense>
        </Canvas>
      </div>
    </ClapErrorBoundary>
  );
}
