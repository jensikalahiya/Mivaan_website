import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import {
  Component,
  Suspense,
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

class ThinkingErrorBoundary extends Component<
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
 * Loads /assets/models/thinking.fbx cleanly grounded at y = 0, styled with
 * MIVAAN outfit materials, playing the 19.05s thoughtful contemplation loop.
 */
function ThinkingCharacter({
  reducedMotion,
  pointerRef,
}: {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const fbxRaw = useLoader(FBXLoader, "/assets/models/thinking.fbx");
  const groupRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  const characterScene = useMemo(() => cloneSkinned(fbxRaw), [fbxRaw]);

  useLayoutEffect(() => {
    characterScene.scale.setScalar(1.72 / 174.44);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const clip =
      fbxRaw.animations?.find((a) => a.duration > 0.1) ?? fbxRaw.animations?.[0];

    if (clip) {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
      mixer.update(0);
      if (reducedMotion) {
        action.paused = true;
        mixer.setTime(clip.duration * 0.25);
      }
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, fbxRaw, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    if (groupRef.current) {
      const targetYaw = -0.3 + pointerRef.current.x * 0.2;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetYaw,
        dt * 4,
      );
    }

    state.camera.lookAt(0, -0.02, 0);
  });

  return (
    <group ref={groupRef} position={[0, -0.86, 0]} rotation={[0, -0.3, 0]}>
      <primitive object={characterScene} />
    </group>
  );
}

/**
 * Frameless transparent 3D canvas rendering thinking.fbx positioned cleanly
 * below the Manifesto heading on the right column.
 */
export default function ThinkingStage({ active = true }: { active?: boolean }) {
  const { isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <ThinkingErrorBoundary>
      <div
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          pointerRef.current.x = 0;
          pointerRef.current.y = 0;
        }}
        className="relative h-[280px] w-full sm:h-[340px] lg:h-[380px]"
      >
        <Canvas
          dpr={[1, 1.5]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [-0.08, 0.08, 3.15], fov: 40, near: 0.1, far: 30 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.85} color="#FFFFFF" />
          <directionalLight position={[2.5, 5, 4]} intensity={1.9} color="#FFFFFF" />
          <pointLight
            position={[-2, 2, 2]}
            intensity={2.4}
            distance={10}
            color={BRAND_HEX.red600}
          />
          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#FFFFFF"
                scale={[8, 4, 1]}
                position={[0, 4, -4]}
              />
              <Lightformer
                form="circle"
                intensity={2.8}
                color={BRAND_HEX.red600}
                scale={3.5}
                position={[-4, 2, 2]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <ThinkingCharacter
              reducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
            />
          </Suspense>
        </Canvas>
      </div>
    </ThinkingErrorBoundary>
  );
}
