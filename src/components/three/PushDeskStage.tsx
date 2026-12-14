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
import { createHandsOnWaistClip, stabilizeClipHipsXZ } from "@/utils/fbxClips";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

export interface PushScrollState {
  progress: number;
  pointerX: number;
  pointerY: number;
}

class PushErrorBoundary extends Component<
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

function createDeskMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#09090B";
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, 420);
    glow.addColorStop(0, "rgba(227, 6, 19, 0.48)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#141418";
    ctx.fillRect(36, 36, 260, h - 72);
    ctx.strokeStyle = "rgba(227, 6, 19, 0.5)";
    ctx.strokeRect(36, 36, 260, h - 72);

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("MIVAAN STUDIO", 58, 78);

    ctx.fillStyle = "#B3B3B3";
    ctx.font = "500 15px Inter, sans-serif";
    ["01 · Strategy", "02 · Funnels", "03 · Creative", "04 · Web Builds"].forEach(
      (item, idx) => {
        ctx.fillText(item, 58, 130 + idx * 42);
      },
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 48px Inter, sans-serif";
    ctx.fillText("SYSTEMS THAT", 340, 210);
    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillText("CONVERT.", 340, 268);

    ctx.strokeStyle = BRAND_HEX.red600;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(340, 440);
    ctx.lineTo(480, 410);
    ctx.lineTo(620, 365);
    ctx.lineTo(760, 315);
    ctx.lineTo(920, 235);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural Studio Workstation Desk sized cleanly to align its left push edge
 * directly at palm height (Y ≈ 0.96m) matching Push.fbx hand positions.
 */
function StudioWorkstationDesk({
  monitorTexture,
}: {
  monitorTexture: THREE.CanvasTexture;
}) {
  return (
    <group>
      {/* Brushed Steel Desk Frame Legs seated cleanly on y = 0 up to tabletop underside (y = 0.99) */}
      {[-0.66, 0.66].map((lx) => (
        <group key={lx} position={[lx, 0.495, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.06, 0.99, 0.7]} />
            <meshStandardMaterial color="#111114" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.48, 0]}>
            <boxGeometry args={[0.09, 0.03, 0.78]} />
            <meshStandardMaterial color="#27272A" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Tabletop & desktop gear raised +0.07m (center Y=1.02, top=1.05) to match push.fbx palm height */}
      <group position={[0, 0.07, 0]}>
        {/* Tabletop centered at Y = 1.02 (width = 1.50 -> left edge = -0.75) */}
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.06, 0.86]} />
          <meshPhysicalMaterial
            color="#18181B"
            roughness={0.34}
            metalness={0.28}
            clearcoat={0.45}
          />
        </mesh>

        {/* Crimson LED Back & Side Accent Trim */}
        <mesh position={[0, 0.95, 0.432]}>
          <boxGeometry args={[1.48, 0.018, 0.01]} />
          <meshStandardMaterial
            color={BRAND_HEX.red600}
            emissive={BRAND_HEX.red600}
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Studio Monitor on Desk facing +Z toward viewer */}
        <group position={[0.04, 0.98, -0.18]}>
          <mesh position={[0, 0.14, -0.05]}>
            <boxGeometry args={[0.07, 0.28, 0.04]} />
            <meshStandardMaterial color="#111114" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.01, -0.01]}>
            <boxGeometry args={[0.28, 0.02, 0.18]} />
            <meshStandardMaterial color="#18181B" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[0.92, 0.5, 0.032]} />
            <meshStandardMaterial color="#101012" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.34, 0.018]}>
            <planeGeometry args={[0.88, 0.46]} />
            <meshStandardMaterial
              map={monitorTexture}
              emissiveMap={monitorTexture}
              emissive="#FFFFFF"
              emissiveIntensity={1.3}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Mechanical Keyboard & Mouse */}
        <mesh position={[-0.08, 0.99, 0.17]} castShadow>
          <boxGeometry args={[0.42, 0.02, 0.15]} />
          <meshStandardMaterial color="#202024" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0.24, 0.99, 0.17]} castShadow>
          <boxGeometry args={[0.07, 0.022, 0.11]} />
          <meshStandardMaterial color="#202024" metalness={0.5} roughness={0.3} />
        </mesh>

        {/* Workstation PC Tower */}
        <group position={[0.56, 1.19, -0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.42, 0.42]} />
            <meshPhysicalMaterial
              color="#111114"
              metalness={0.8}
              roughness={0.2}
              clearcoat={0.6}
            />
          </mesh>
          <mesh position={[-0.122, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.32, 0.32]} />
            <meshStandardMaterial
              color={BRAND_HEX.red600}
              emissive={BRAND_HEX.red600}
              emissiveIntensity={1.2}
              transparent
              opacity={0.75}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

const PUSH_PHASE_END = 0.62;
const DUST_PHASE_START = 0.68;

/**
 * Loads `/assets/models/Model.fbx`, `/assets/models/push.fbx`, and `/assets/models/Standing Greeting.fbx`:
 *  - Scroll `0.00 -> 0.62`: `Model.fbx` pushes `StudioWorkstationDesk` left -> center
 *    with `Middle1` palms locked flush against the desk's left edge.
 *  - Scroll `0.62 -> 1.00`: Desk stays planted at settled center while `Model.fbx`
 *    straightens up, turns toward viewer, and briskly dusts off both hands.
 */
const PUSH_MODEL_URLS = [
  "/assets/models/Model.fbx",
  "/assets/models/push.fbx",
  "/assets/models/Standing Greeting.fbx",
] as const;

function PushCharacterAndDesk({
  scrollRef,
  onReady,
}: {
  scrollRef: MutableRefObject<PushScrollState>;
  onReady?: () => void;
}) {
  const [modelRaw, pushRaw, standRaw] = useCachedFBXList(PUSH_MODEL_URLS);
  const monitorTexture = useMemo(() => createDeskMonitorTexture(), []);

  const stageRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<THREE.Group | null>(null);
  const deskRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const pushActionRef = useRef<THREE.AnimationAction | null>(null);
  const dustActionRef = useRef<THREE.AnimationAction | null>(null);
  const handBonesRef = useRef<{
    left: THREE.Object3D | null;
    right: THREE.Object3D | null;
  }>({ left: null, right: null });

  const pushDurationRef = useRef(2.58);
  const dustDurationRef = useRef(2.04);
  const dustTriggeredRef = useRef(false);
  // Precomputed forward reach at end of push so desk position is deterministic even on rapid scroll jumps
  const pushEndOffsetRef = useRef({ palmZ: 1.38, hipsZ: 0.7 });
  const smoothProgressRef = useRef(0);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const { camera, size } = useThree();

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

  useEffect(() => {
    return () => {
      monitorTexture.dispose();
    };
  }, [monitorTexture]);

  useLayoutEffect(() => {
    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    const found: {
      leftPalm: THREE.Object3D | null;
      rightPalm: THREE.Object3D | null;
      leftWrist: THREE.Object3D | null;
      rightWrist: THREE.Object3D | null;
      hips: THREE.Object3D | null;
    } = {
      leftPalm: null,
      rightPalm: null,
      leftWrist: null,
      rightWrist: null,
      hips: null,
    };

    characterScene.traverse((obj) => {
      if (/lefthandmiddle1$/i.test(obj.name)) found.leftPalm = obj;
      if (/righthandmiddle1$/i.test(obj.name)) found.rightPalm = obj;
      if (/lefthand$/i.test(obj.name)) found.leftWrist = obj;
      if (/righthand$/i.test(obj.name)) found.rightWrist = obj;
      if (/hips$/i.test(obj.name)) found.hips = obj;
    });

    const palmL = found.leftPalm ?? found.leftWrist;
    const palmR = found.rightPalm ?? found.rightWrist;
    const hipsNode = found.hips;
    handBonesRef.current = { left: palmL, right: palmR };

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;

    const rawPushClip =
      pushRaw.animations?.find((a) => a.duration > 0.1) ?? pushRaw.animations?.[0];
    const rawStandClip =
      standRaw.animations?.find((a) => a.duration > 0.1) ?? standRaw.animations?.[0];

    let pushAction: THREE.AnimationAction | null = null;
    let dustAction: THREE.AnimationAction | null = null;

    if (rawPushClip) {
      const stablePush = stabilizeClipHipsXZ(rawPushClip, "deskPushClip", true);
      pushDurationRef.current = Math.max(0.2, stablePush.duration);
      pushAction = mixer.clipAction(stablePush);
      pushAction.play();
      pushAction.paused = true;
      pushAction.setEffectiveWeight(1);

      // Measure exact push end-of-stride palm & hips forward (+Z) reach in `rigRef` local space
      pushAction.time = pushDurationRef.current * 0.7;
      mixer.update(0);
      const measureParent = rigRef.current ?? characterScene;
      measureParent.updateMatrixWorld(true);
      const lVec = new THREE.Vector3();
      const rVec = new THREE.Vector3();
      const hVec = new THREE.Vector3();
      if (palmL) {
        palmL.getWorldPosition(lVec);
        measureParent.worldToLocal(lVec);
      }
      if (palmR) {
        palmR.getWorldPosition(rVec);
        measureParent.worldToLocal(rVec);
      }
      if (hipsNode) {
        hipsNode.getWorldPosition(hVec);
        measureParent.worldToLocal(hVec);
      }
      pushEndOffsetRef.current = {
        palmZ: Math.max(lVec.z, rVec.z),
        hipsZ: hVec.z,
      };
    }

    if (rawStandClip) {
      const waistClip = createHandsOnWaistClip(rawStandClip, characterScene, "handsOnWaist");
      dustDurationRef.current = Math.max(0.2, waistClip.duration);
      dustAction = mixer.clipAction(waistClip);
      dustAction.setLoop(THREE.LoopOnce, 1);
      dustAction.clampWhenFinished = true;
      dustAction.play();
      dustAction.paused = true;
      dustAction.setEffectiveWeight(0);
    }

    pushActionRef.current = pushAction;
    dustActionRef.current = dustAction;

    if (pushAction) {
      pushAction.time = 0;
    }
    mixer.update(0);
    onReadyRef.current?.();

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      pushActionRef.current = null;
      dustActionRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, pushRaw, standRaw]);

  const tmpVecL = useMemo(() => new THREE.Vector3(), []);
  const tmpVecR = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = THREE.MathUtils.clamp(scrollRef.current.progress, 0, 1);
    smoothProgressRef.current = THREE.MathUtils.lerp(
      smoothProgressRef.current,
      targetP,
      Math.min(1, dt * 8),
    );
    const p = smoothProgressRef.current;

    const pushT = THREE.MathUtils.clamp(p / PUSH_PHASE_END, 0, 1);
    const turnT = THREE.MathUtils.smoothstep(p, PUSH_PHASE_END, DUST_PHASE_START + 0.04);

    // 1. Scrub Push stride during Push phase, then play continuous real-time two-hand dusting after table settles
    if (mixerRef.current) {
      if (pushActionRef.current) {
        pushActionRef.current.setEffectiveWeight(1 - turnT);
        pushActionRef.current.time = pushT * pushDurationRef.current * 0.7;
      }
      if (dustActionRef.current) {
        dustActionRef.current.setEffectiveWeight(turnT);
        if (turnT > 0.02) {
          if (!dustTriggeredRef.current) {
            dustTriggeredRef.current = true;
            dustActionRef.current.reset();
            dustActionRef.current.time = 0;
          }
          dustActionRef.current.paused = false;
          mixerRef.current.update(dt * 0.95);
        } else {
          dustTriggeredRef.current = false;
          dustActionRef.current.paused = true;
          dustActionRef.current.time = 0;
          mixerRef.current.update(0);
        }
      } else {
        mixerRef.current.update(0);
      }
    }

    const aspect = size.width / Math.max(1, size.height);
    const wideFactor = Math.min(1, Math.max(0, (aspect - 0.65) / 0.85));
    const startX = THREE.MathUtils.lerp(-1.25, -1.72, wideFactor);
    const endX = THREE.MathUtils.lerp(-1.12, -0.92, wideFactor);
    const settledHipsX = endX + pushEndOffsetRef.current.hipsZ - 0.18;

    // 2. Slide character right during Push, then release step-back & pivot toward camera to dust hands
    if (rigRef.current) {
      const pushSlideX = THREE.MathUtils.lerp(startX, endX, pushT);
      rigRef.current.position.x = THREE.MathUtils.lerp(pushSlideX, settledHipsX, turnT);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(Math.PI / 2, 0.36, turnT);
    }

    // 3. Keep desk flush against pushing palms while pushing, then swipe right & disappear once push stops
    if (stageRef.current) {
      stageRef.current.updateMatrixWorld(true);
    }
    if (deskRef.current && stageRef.current) {
      const settledDeskX = endX + pushEndOffsetRef.current.palmZ + 0.76;
      const swipeT = THREE.MathUtils.clamp(
        (p - PUSH_PHASE_END) / 0.24,
        0,
        1,
      );
      const swipeEase = swipeT * swipeT;
      const swipeOffRightX = settledDeskX + THREE.MathUtils.lerp(4.6, 6.8, wideFactor);

      if (p <= PUSH_PHASE_END) {
        deskRef.current.visible = true;
        const { left, right } = handBonesRef.current;
        let palmX = (rigRef.current?.position.x ?? -1.2) + 0.85;
        if (left && right) {
          left.getWorldPosition(tmpVecL);
          right.getWorldPosition(tmpVecR);
          stageRef.current.worldToLocal(tmpVecL);
          stageRef.current.worldToLocal(tmpVecR);
          palmX = Math.max(tmpVecL.x, tmpVecR.x);
        }
        deskRef.current.position.x = palmX + 0.76;
      } else {
        deskRef.current.position.x = THREE.MathUtils.lerp(
          settledDeskX,
          swipeOffRightX,
          swipeEase,
        );
        deskRef.current.visible = swipeT < 0.99;
      }
      deskRef.current.updateMatrixWorld(true);
    }

    // 4. Keep camera distance responsive to viewport aspect so full character + desk fit cleanly
    const { pointerX, pointerY } = scrollRef.current;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(21));
    const requiredHalfW = THREE.MathUtils.lerp(1.98, 2.2, wideFactor);
    const camX = 0.06 + pointerX * 0.22;
    const camY = 0.52 + pointerY * 0.14;
    const camZ = Math.max(4.45, requiredHalfW / (tanHalfFov * Math.max(0.35, aspect)));

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, dt * 3.5);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, dt * 3.5);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 3.5);
    camera.lookAt(0.05, 0.24, 0);
  });

  return (
    <group ref={stageRef} position={[0, -1.04, 0]}>
      {/* Character facing +X pushing desk, then turning toward camera to dust hands off */}
      <group ref={rigRef} position={[-1.95, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <primitive object={characterScene} />
      </group>

      {/* Studio Workstation Desk locked cleanly to pushing palms then anchored in frame center */}
      <group ref={deskRef} position={[-0.35, 0, 0]}>
        <StudioWorkstationDesk monitorTexture={monitorTexture} />
      </group>

      {/* Ground floor shadow plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[9, 3.6]} />
        <meshStandardMaterial
          color="#000000"
          transparent
          opacity={0.12}
          roughness={1}
        />
      </mesh>
    </group>
  );
}

export default function PushDeskStage({
  scrollRef,
  active,
}: {
  scrollRef: MutableRefObject<PushScrollState>;
  active: boolean;
}) {
  const { isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <PushErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      >
        {!ready && (
          <StageLoader
            label="Loading 3D studio"
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}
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
          camera={{ position: [0.1, 0.62, 4.35], fov: 42, near: 0.1, far: 50 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.8} color="#FFFFFF" />
          <directionalLight
            position={[3.5, 6, 4.5]}
            intensity={1.9}
            castShadow
            shadow-mapSize={[1024, 1024]}
            color="#FFFFFF"
          />
          <pointLight
            position={[-3, 2, 2.5]}
            intensity={2.4}
            distance={12}
            color={BRAND_HEX.red600}
          />
          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.2}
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
            <PushCharacterAndDesk
              scrollRef={scrollRef}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </PushErrorBoundary>
  );
}
