import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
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
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { StageLoader } from "@/components/ui/StageLoader";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { useCachedFBXList } from "@/lib/modelCache";
import { BRAND_HEX } from "@/styles/theme";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

class CardsErrorBoundary extends Component<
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
 * Generates a crisp engraved currency bill CanvasTexture for the 3D cash props.
 */
function createBanknoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#DCEAD5";
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 260);
    grad.addColorStop(0, "#EEF6E8");
    grad.addColorStop(1, "#BDD4B4");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#1E4620";
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    ctx.fillStyle = "#1E4620";
    ctx.font = "900 32px Georgia, serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("₹", 44, 58);
    ctx.textAlign = "right";
    ctx.fillText("₹", w - 44, 58);
    ctx.fillText("₹", w - 44, h - 54);
    ctx.textAlign = "left";
    ctx.fillText("₹", 44, h - 54);

    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 58, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(30, 70, 32, 0.12)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#1E4620";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#1E4620";
    ctx.font = "900 62px Georgia, serif";
    ctx.fillText("₹", w / 2, h / 2 - 4);

    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText("MIVAAN RESERVE", w / 2, h / 2 + 42);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 3D Fanned Banknote Bundle synced smoothly inside the presenter's hand bones.
 */
function CashBundle({
  texture,
  billCount = 5,
  banded = false,
}: {
  texture: THREE.CanvasTexture;
  billCount?: number;
  banded?: boolean;
}) {
  const offsets = useMemo(
    () =>
      Array.from({ length: billCount }, (_, i) => {
        const mid = (billCount - 1) / 2;
        const delta = i - mid;
        return {
          y: delta * 0.0045,
          rotY: delta * 0.16,
          rotZ: delta * 0.04,
          x: delta * 0.008,
        };
      }),
    [billCount],
  );

  return (
    <group>
      {offsets.map((o, idx) => (
        <mesh
          key={idx}
          position={[o.x, o.y, 0]}
          rotation={[0, o.rotY, o.rotZ]}
        >
          <boxGeometry args={[0.155, 0.0028, 0.078]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.62}
            metalness={0.04}
          />
        </mesh>
      ))}

      {banded && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.028, billCount * 0.0048 + 0.003, 0.082]} />
          <meshStandardMaterial color={BRAND_HEX.red600} roughness={0.45} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Loads /assets/models/count.fbx + /assets/models/joyful.fbx on one shared skeleton:
 * 1) Plays active money counting clip (`count.fbx` trimmed cleanly to hands-up counting),
 * 2) Smoothly crossfades into celebratory jump (`joyful.fbx`, happy to pay!),
 * 3) Loops seamlessly back (or triggers joyful celebration immediately on click).
 */
const PRICING_MODEL_URLS = [
  "/assets/models/count.fbx",
  "/assets/models/joyful.fbx",
] as const;

function CardsHostCharacter({
  reducedMotion,
  pointerRef,
  celebrateCount,
  onReady,
}: {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  celebrateCount: number;
  onReady?: () => void;
}) {
  const [countRaw, joyfulRaw] = useCachedFBXList(PRICING_MODEL_URLS);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const leftCashRef = useRef<THREE.Group | null>(null);
  const rightCashRef = useRef<THREE.Group | null>(null);
  const handBonesRef = useRef<{
    left: THREE.Object3D | null;
    right: THREE.Object3D | null;
  }>({ left: null, right: null });
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const actionsRef = useRef<{
    cards: THREE.AnimationAction | null;
    joyful: THREE.AnimationAction | null;
    phase: "cards" | "joyful";
  }>({ cards: null, joyful: null, phase: "cards" });

  const characterScene = useMemo(() => cloneSkinned(countRaw), [countRaw]);
  const noteTexture = useMemo(() => createBanknoteTexture(), []);

  useEffect(() => {
    return () => noteTexture.dispose();
  }, [noteTexture]);

  useLayoutEffect(() => {
    characterScene.scale.setScalar(1.72 / 174.44);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    let leftHand: THREE.Object3D | null = null;
    let rightHand: THREE.Object3D | null = null;
    characterScene.traverse((obj) => {
      if (obj.name === "Random_Agent_ModelLeftHandMiddle1") leftHand = obj;
      if (obj.name === "Random_Agent_ModelRightHandMiddle1") rightHand = obj;
    });
    handBonesRef.current = { left: leftHand, right: rightHand };

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;

    const rawCountClip =
      countRaw.animations?.find((a) => a.duration > 0.1) ?? countRaw.animations?.[0];
    // Trim 23.55s count.fbx cleanly to the active two-handed counting segment (1.5s -> 7.5s)
    const countClip = rawCountClip
      ? THREE.AnimationUtils.subclip(rawCountClip, "countActive", 45, 225, 30)
      : undefined;
    const joyfulClip =
      joyfulRaw.animations?.find((a) => a.duration > 0.1) ?? joyfulRaw.animations?.[0];

    const countAction = countClip ? mixer.clipAction(countClip) : null;
    const joyfulAction = joyfulClip ? mixer.clipAction(joyfulClip) : null;

    actionsRef.current = {
      cards: countAction,
      joyful: joyfulAction,
      phase: "cards",
    };

    if (countAction) {
      countAction.setLoop(THREE.LoopOnce, 1);
      countAction.clampWhenFinished = true;
      countAction.timeScale = 1.15;
      countAction.play();
      mixer.update(0);
      if (reducedMotion) {
        countAction.paused = true;
        mixer.setTime((countClip?.duration ?? 4) * 0.4);
      }
    }

    if (joyfulAction) {
      joyfulAction.setLoop(THREE.LoopRepeat, 2);
      joyfulAction.clampWhenFinished = true;
    }

    const onFinished = (e: { action: THREE.AnimationAction }) => {
      if (!countAction || !joyfulAction) return;
      if (e.action === countAction) {
        actionsRef.current.phase = "joyful";
        joyfulAction.reset();
        joyfulAction.setLoop(THREE.LoopRepeat, 2);
        joyfulAction.play();
        countAction.crossFadeTo(joyfulAction, 0.35, true);
      } else if (e.action === joyfulAction) {
        actionsRef.current.phase = "cards";
        countAction.reset();
        countAction.setLoop(THREE.LoopOnce, 1);
        countAction.timeScale = 1.15;
        countAction.play();
        joyfulAction.crossFadeTo(countAction, 0.38, true);
      }
    };

    mixer.addEventListener("finished", onFinished);
    onReadyRef.current?.();

    return () => {
      mixer.removeEventListener("finished", onFinished);
      mixer.stopAllAction();
      mixerRef.current = null;
      actionsRef.current = { cards: null, joyful: null, phase: "cards" };
      disposeOutfit();
    };
  }, [characterScene, countRaw, joyfulRaw, reducedMotion]);

  // Allow clicking presenter to trigger the joyful leap immediately
  useEffect(() => {
    if (celebrateCount === 0 || reducedMotion) return;
    const { cards, joyful, phase } = actionsRef.current;
    if (!cards || !joyful) return;
    if (phase !== "joyful") {
      actionsRef.current.phase = "joyful";
      joyful.reset();
      joyful.setLoop(THREE.LoopRepeat, 2);
      joyful.play();
      cards.crossFadeTo(joyful, 0.28, true);
    }
  }, [celebrateCount, reducedMotion]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const invRootQuat = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    if (rootGroupRef.current) {
      const targetYaw = 0.28 + pointerRef.current.x * 0.22;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetYaw,
        dt * 4,
      );
      rootGroupRef.current.updateMatrixWorld(true);
      rootGroupRef.current.getWorldQuaternion(invRootQuat).invert();
    }

    const { left, right } = handBonesRef.current;
    if (left && leftCashRef.current && rootGroupRef.current) {
      left.getWorldPosition(tmpPos);
      rootGroupRef.current.worldToLocal(tmpPos);
      left.getWorldQuaternion(tmpQuat);
      leftCashRef.current.position.copy(tmpPos);
      leftCashRef.current.quaternion.copy(invRootQuat).multiply(tmpQuat);
    }
    if (right && rightCashRef.current && rootGroupRef.current) {
      right.getWorldPosition(tmpPos);
      rootGroupRef.current.worldToLocal(tmpPos);
      right.getWorldQuaternion(tmpQuat);
      rightCashRef.current.position.copy(tmpPos);
      rightCashRef.current.quaternion.copy(invRootQuat).multiply(tmpQuat);
    }

    state.camera.lookAt(0, 0.08, 0);
  });

  return (
    <group ref={rootGroupRef} position={[0, -0.88, 0]} rotation={[0, 0.28, 0]}>
      <primitive object={characterScene} />

      <group ref={leftCashRef}>
        <group position={[0, 0.02, 0.025]} rotation={[0.25, 0.2, 0]}>
          <CashBundle texture={noteTexture} billCount={6} banded />
        </group>
      </group>

      <group ref={rightCashRef}>
        <group position={[0, 0.02, 0.03]} rotation={[-0.2, -0.3, 0.15]}>
          <CashBundle texture={noteTexture} billCount={3} />
        </group>
      </group>
    </group>
  );
}

/**
 * Transparent, frameless 3D canvas rendering the money-counting -> joyful jump cycle
 * directly over the Pricing section backdrop.
 */
export default function PricingCardsStage({ active = true }: { active?: boolean }) {
  const { isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const [ready, setReady] = useState(false);
  const [celebrateCount, setCelebrateCount] = useState(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <CardsErrorBoundary>
      <div
        onClick={() => setCelebrateCount((n) => n + 1)}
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
        className="relative h-[400px] w-full cursor-pointer lg:h-[580px]"
      >
        {!ready && (
          <StageLoader
            label="Loading 3D host"
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}
        <Canvas
          dpr={isLowTier ? 1 : [1, 1.25]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [0.08, 0.14, 3.55], fov: 40, near: 0.1, far: 30 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.9} color="#FFFFFF" />
          <directionalLight position={[2.5, 5, 4]} intensity={1.95} color="#FFFFFF" />
          <pointLight
            position={[-2, 2, 2]}
            intensity={2.2}
            distance={10}
            color={BRAND_HEX.red600}
          />
          <Environment resolution={64} frames={1}>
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
                intensity={2.6}
                color={BRAND_HEX.red600}
                scale={3.5}
                position={[-4, 2, 2]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <CardsHostCharacter
              reducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
              celebrateCount={celebrateCount}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </CardsErrorBoundary>
  );
}
