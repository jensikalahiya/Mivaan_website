import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { StageLoader } from "@/components/ui/StageLoader";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { useCachedFBXList } from "@/lib/modelCache";
import { BRAND_HEX } from "@/styles/theme";
import { stabilizeClipHipsXZ } from "@/utils/fbxClips";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

export interface HeroCharacterScrollState {
  /** Normalized scroll progress [0..1] across the entire HeroScrollFilm section */
  overallProgress: number;
  pointerX: number;
  pointerY: number;
  /** DOM element (the "g" in "advertising.") that the character's hands contact and push */
  targetEl?: HTMLElement | null;
}

class HeroCharErrorBoundary extends Component<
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

const HERO_APPROACH_START = 0.004;
const HERO_PUSH_MOVE_START = 0.036;
const HERO_PUSH_END = 0.116;

/**
 * Loads `/assets/models/Model.fbx` with `/assets/models/Standing Greeting.fbx`
 * and `/assets/models/push.fbx` clips sharing the exact `Random_Agent_Model` rig:
 *  - On landing (`scroll = 0`): glides in smoothly from the right & greets warmly
 *  - On initial scroll (`0.015 -> 0.155`): pivots left into `push.fbx` and
 *    physically pushes `"We don't do Just advertising."` across & off screen
 */
const HERO_MODEL_URLS = [
  "/assets/models/Model.fbx",
  "/assets/models/Standing Greeting.fbx",
  "/assets/models/push.fbx",
] as const;

function AnimatedHeroCharacter({
  scrollRef,
  lowDetail,
  reducedMotion,
  onReady,
}: {
  scrollRef: MutableRefObject<HeroCharacterScrollState>;
  lowDetail: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}) {
  const [modelRaw, greetRaw, pushRaw] = useCachedFBXList(HERO_MODEL_URLS);

  const rootRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const greetActionRef = useRef<THREE.AnimationAction | null>(null);
  const pushActionRef = useRef<THREE.AnimationAction | null>(null);
  const handBonesRef = useRef<THREE.Object3D[]>([]);
  const pushDurRef = useRef(2.58);

  const tmpHandPos = useMemo(() => new THREE.Vector3(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpDir = useMemo(() => new THREE.Vector3(), []);

  const arrivalRef = useRef(reducedMotion ? 1 : 0);
  const smoothProgressRef = useRef(0);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const { camera, size, gl } = useThree();

  const characterScene = useMemo(() => {
    const cloned = cloneSkinned(modelRaw);
    cloned.scale.setScalar(1);
    cloned.position.set(0, 0, 0);
    cloned.rotation.set(0, 0, 0);
    cloned.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(cloned);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const height = Math.max(rawSize.y, 0.001);
    cloned.scale.setScalar(1.72 / height);
    cloned.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(cloned);
    cloned.position.set(0, -scaledBox.min.y, 0);
    cloned.updateMatrixWorld(true);
    return cloned;
  }, [modelRaw]);

  useLayoutEffect(() => {
    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;

    const rawGreetClip =
      greetRaw.animations?.find((a) => a.duration > 0.1) ?? greetRaw.animations?.[0];
    const rawPushClip =
      pushRaw.animations?.find((a) => a.duration > 0.1) ?? pushRaw.animations?.[0];

    let greetAction: THREE.AnimationAction | null = null;
    let pushAction: THREE.AnimationAction | null = null;

    if (rawGreetClip) {
      // Focus cleanly on the warm greeting wave segment (0.6s -> 4.35s)
      const waveSubclip = THREE.AnimationUtils.subclip(rawGreetClip, "heroGreet", 18, 130, 30);
      const stableGreet = stabilizeClipHipsXZ(waveSubclip, "heroGreetStable", false);
      greetAction = mixer.clipAction(stableGreet);
      greetAction.setLoop(THREE.LoopRepeat, Infinity);
      greetAction.play();
      greetAction.setEffectiveWeight(1);
      if (reducedMotion) {
        greetAction.paused = true;
        greetAction.time = stableGreet.duration * 0.42;
      }
    }

    if (rawPushClip) {
      const stablePush = stabilizeClipHipsXZ(rawPushClip, "heroPushStable", true);
      pushDurRef.current = Math.max(0.2, stablePush.duration);
      pushAction = mixer.clipAction(stablePush);
      pushAction.setLoop(THREE.LoopOnce, 1);
      pushAction.clampWhenFinished = true;
      pushAction.play();
      pushAction.paused = true;
      pushAction.setEffectiveWeight(0);
    }

    greetActionRef.current = greetAction;
    pushActionRef.current = pushAction;

    const hands: THREE.Object3D[] = [];
    characterScene.traverse((obj) => {
      if (
        /hand/i.test(obj.name) &&
        !/thumb|index|middle|ring|pinky/i.test(obj.name)
      ) {
        hands.push(obj);
      }
    });
    handBonesRef.current = hands;

    mixer.update(0);
    onReadyRef.current?.();

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      greetActionRef.current = null;
      pushActionRef.current = null;
      handBonesRef.current = [];
      disposeOutfit();
    };
  }, [characterScene, greetRaw, pushRaw, reducedMotion]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    const targetOverall = THREE.MathUtils.clamp(scrollRef.current.overallProgress, 0, 1);
    smoothProgressRef.current = targetOverall;
    const p = smoothProgressRef.current;

    if (rootRef.current) {
      rootRef.current.visible = p <= HERO_PUSH_END + 0.015;
    }
    if (p > HERO_PUSH_END + 0.015) return;

    // Gentle arrival slide-in on page mount
    if (arrivalRef.current < 1) {
      arrivalRef.current = Math.min(1, arrivalRef.current + dt * 1.15);
    }
    const easedArrival = 1 - Math.pow(1 - arrivalRef.current, 3);

    // Phase 1: Approach & place hands on "g" of "advertising." BEFORE text moves
    const approachT = THREE.MathUtils.smoothstep(
      p,
      HERO_APPROACH_START,
      HERO_PUSH_MOVE_START,
    );
    // Phase 2: Push text off-screen in 1:1 sync
    const pushMoveT = THREE.MathUtils.clamp(
      (p - HERO_PUSH_MOVE_START) / (HERO_PUSH_END - HERO_PUSH_MOVE_START),
      0,
      1,
    );
    const blendT = approachT;

    if (mixerRef.current) {
      if (greetActionRef.current) {
        greetActionRef.current.setEffectiveWeight(1 - blendT);
      }
      if (pushActionRef.current) {
        pushActionRef.current.setEffectiveWeight(blendT);
        pushActionRef.current.time =
          THREE.MathUtils.lerp(0.18, 0.78, pushMoveT) * pushDurRef.current;
      }

      if (!reducedMotion && blendT < 0.99) {
        mixerRef.current.update(dt);
      } else {
        mixerRef.current.update(0);
      }
    }

    const aspect = size.width / Math.max(1, size.height);
    const wideFactor = Math.min(1, Math.max(0, (aspect - 0.65) / 0.85));

    // Responsive camera so she stays cleanly framed on mobile & ultrawide displays
    const { pointerX, pointerY, targetEl } = scrollRef.current;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(21));
    const requiredHalfW = THREE.MathUtils.lerp(1.55, 2.35, wideFactor);
    const camZ = Math.max(4.45, requiredHalfW / (tanHalfFov * Math.max(0.35, aspect)));
    const camX = pointerX * 0.14 * (1 - blendT * 0.6);
    const camY = 0.04 + pointerY * 0.08 * (1 - blendT * 0.6);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, dt * 4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, dt * 4);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 4);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // Character placement: greets on right -> turns & places hands on "g" -> pushes text in 1:1 sync
    if (rigRef.current) {
      const charZ = lowDetail ? 0 : 0.15;
      const restX = THREE.MathUtils.lerp(0.68, 1.52, wideFactor);
      const arrivalStartX = restX + 1.35;
      const greetX = THREE.MathUtils.lerp(arrivalStartX, restX, easedArrival);
      const restCharY = THREE.MathUtils.lerp(-1.26, -1.04, wideFactor);

      // Rotate smoothly from greeting angle (-0.34 rad toward viewer) -> pushing left (-Math.PI / 2)
      const greetRotY = -0.34 + pointerX * 0.12 * (1 - blendT);
      const pushRotY = -Math.PI / 2;
      const charRotY = THREE.MathUtils.lerp(greetRotY, pushRotY, blendT);

      // Measure current hand offset relative to rigRef.current.position at current rotation/pose
      rigRef.current.rotation.set(0, charRotY, 0);
      rigRef.current.updateMatrixWorld(true);

      let handOffsetX = -0.38;
      let handOffsetY = 1.15;
      if (handBonesRef.current.length > 0) {
        let minX = Infinity;
        let sumY = 0;
        for (const bone of handBonesRef.current) {
          bone.getWorldPosition(tmpHandPos);
          const ox = tmpHandPos.x - rigRef.current.position.x;
          const oy = tmpHandPos.y - rigRef.current.position.y;
          if (ox < minX) minX = ox;
          sumY += oy;
        }
        handOffsetX = minX;
        handOffsetY = sumY / handBonesRef.current.length;
      }

      let contactCharX = THREE.MathUtils.lerp(-0.4, -2.8, pushMoveT);
      let charY = restCharY;

      if (targetEl) {
        const gRect = targetEl.getBoundingClientRect();
        const canvasRect = gl.domElement.getBoundingClientRect();
        if (canvasRect.width > 0 && canvasRect.height > 0 && gRect.width > 0) {
          const contactScreenX = gRect.right;
          const contactScreenY = gRect.top + gRect.height * 0.52;
          const ndcX = ((contactScreenX - canvasRect.left) / canvasRect.width) * 2 - 1;
          const ndcY = -(((contactScreenY - canvasRect.top) / canvasRect.height) * 2 - 1);

          tmpVec.set(ndcX, ndcY, 0.5).unproject(camera);
          tmpDir.copy(tmpVec).sub(camera.position).normalize();
          if (Math.abs(tmpDir.z) > 1e-4) {
            const tPlane = (charZ - camera.position.z) / tmpDir.z;
            const targetWorldX = camera.position.x + tmpDir.x * tPlane;
            const targetWorldY = camera.position.y + tmpDir.y * tPlane;
            contactCharX = targetWorldX - handOffsetX;

            const alignedY = THREE.MathUtils.clamp(
              targetWorldY - handOffsetY,
              restCharY - 0.36,
              restCharY + 0.16,
            );
            charY = THREE.MathUtils.lerp(restCharY, alignedY, approachT);
          }
        }
      }

      const charX =
        p < HERO_PUSH_MOVE_START
          ? THREE.MathUtils.lerp(greetX, contactCharX, approachT)
          : contactCharX;

      rigRef.current.position.set(charX, charY, charZ);
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={rigRef} position={[1.38, -1.04, 0.15]} rotation={[0, -0.34, 0]}>
        <primitive object={characterScene} />
      </group>
    </group>
  );
}

/**
 * Transparent 3D WebGL hero stage rendering `/assets/models/Model.fbx` over
 * the unified hero space video across both dark and light themes.
 */
export default function HeroCharacterStage({
  scrollRef,
  active,
}: {
  scrollRef: MutableRefObject<HeroCharacterScrollState>;
  active: boolean;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <HeroCharErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[8] overflow-hidden"
      >
        {!ready && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-end p-6 sm:p-10">
            <StageLoader label="Loading 3D host" className="min-h-0 w-auto" />
          </div>
        )}
        <Canvas
          dpr={[1, 1.5]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [0, 0.04, 4.45], fov: 42, near: 0.05, far: 40 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.95} color="#FFFFFF" />
          <directionalLight position={[3.5, 5.5, 4.5]} intensity={1.95} color="#FFFFFF" />
          <pointLight
            position={[-3.2, 2.2, 2.5]}
            intensity={2.4}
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
            <AnimatedHeroCharacter
              scrollRef={scrollRef}
              lowDetail={isMobile || isLowTier}
              reducedMotion={prefersReducedMotion}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </HeroCharErrorBoundary>
  );
}
