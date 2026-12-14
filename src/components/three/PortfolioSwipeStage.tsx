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
import type { PortfolioMediaItem } from "@/lib/projects";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { loadCachedImage, useCachedFBX } from "@/lib/modelCache";
import { BRAND_HEX } from "@/styles/theme";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

export interface PortfolioSwipeCommand {
  seq: number;
  targetIndex: number;
  dir: 1 | -1;
}

class PortfolioStageErrorBoundary extends Component<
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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Generates a smooth cylindrical curved showcase card bent convex along `curveRadius`.
 */
function createCurvedCardGeometry(
  width = 0.56,
  height = 0.35,
  curveRadius = 1.4,
  segments = 24,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const angle = x / curveRadius;
    pos.setX(i, Math.sin(angle) * curveRadius);
    pos.setZ(i, (Math.cos(angle) - 1) * curveRadius);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Loads /assets/portfolios/*.webp textures cleanly with cached image decode and adaptive resolution.
 */
function createFramedPortfolioTexture(
  item: PortfolioMediaItem,
  lowDetail: boolean,
): { texture: THREE.CanvasTexture; dispose: () => void } {
  const canvas = document.createElement("canvas");
  canvas.width = lowDetail ? 512 : 768;
  canvas.height = lowDetail ? 320 : 480;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = lowDetail ? 1 : 4;

  if (ctx) {
    ctx.fillStyle = "#141418";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
  }

  let cancelled = false;
  const src = lowDetail ? (item.mobileImage ?? item.image) : item.image;

  if (typeof window !== "undefined") {
    void loadCachedImage(src)
      .then((img) => {
        if (cancelled || !ctx || img.naturalWidth <= 0) return;
        const w = canvas.width;
        const h = canvas.height;
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (w - dw) * 0.5;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, dx, 0, dw, dh);
        texture.needsUpdate = true;
      })
      .catch(() => {});
  }

  return {
    texture,
    dispose: () => {
      cancelled = true;
      texture.dispose();
    },
  };
}

/**
 * Spatial 3D Selected Work Carousel matching codeofsagar.in proportions:
 * - Close thigh-up framing so executive's head overlaps "Selected Work."
 * - Close perspective camera (camZ=2.55) over a wide ring radiusX~98% viewport width,
 *   yielding a bold 3.3x front-to-back scale ratio and wide air gaps between all 12 cards.
 * - Continuous wipe.fbx hand motion drives rhythmic orbital surges + drag interaction.
 */
function ExecutiveWipeCarousel({
  items,
  command,
  lowDetail,
  reducedMotion,
  pointerRef,
  dragDeltaRef,
  onSelectCard,
  onReady,
}: {
  items: PortfolioMediaItem[];
  command: PortfolioSwipeCommand;
  lowDetail: boolean;
  reducedMotion: boolean;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  dragDeltaRef: MutableRefObject<number>;
  onSelectCard: (index: number) => void;
  onReady?: () => void;
}) {
  const fbxRaw = useCachedFBX("/assets/models/wipe.fbx");
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const characterRef = useRef<THREE.Group | null>(null);
  const cardRefs = useRef<Array<THREE.Mesh | null>>([]);
  const rightHandBoneRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const clipDurationRef = useRef(2.233);

  const orbitAngleRef = useRef(0);
  const angularVelRef = useRef(0);
  const lastSeqRef = useRef(0);
  const prevHandXRef = useRef(-0.22);
  const handTiltRef = useRef(0);

  const tmpHandWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLocalQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpRingEuler = useMemo(() => new THREE.Euler(0.24, 0, -0.14), []);
  const tmpTiltQuat = useMemo(() => new THREE.Quaternion().setFromEuler(tmpRingEuler), [tmpRingEuler]);
  const tmpLocalEuler = useMemo(() => new THREE.Euler(), []);

  const { camera } = useThree();

  const characterScene = useMemo(() => cloneSkinned(fbxRaw), [fbxRaw]);
  const curvedGeo = useMemo(() => createCurvedCardGeometry(0.64, 0.4, 1.5, 24), []);
  const cardTextureHandles = useMemo(
    () => items.map((item) => createFramedPortfolioTexture(item, lowDetail)),
    [items, lowDetail],
  );
  const cardTextures = useMemo(
    () => cardTextureHandles.map((h) => h.texture),
    [cardTextureHandles],
  );

  useEffect(() => {
    return () => {
      curvedGeo.dispose();
      cardTextureHandles.forEach((h) => h.dispose());
    };
  }, [curvedGeo, cardTextureHandles]);

  useLayoutEffect(() => {
    // 1.48x thigh-up portrait framing so head overlaps "Selected Work." at top 17%
    characterScene.scale.setScalar((1.72 / 174.44) * 1.48);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    rightHandBoneRef.current =
      characterScene.getObjectByName("Random_Agent_ModelRightHandMiddle1") ??
      characterScene.getObjectByName("Random_Agent_ModelRightHand") ??
      null;

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const rawClip =
      fbxRaw.animations?.find((a) => a.duration > 0.1) ?? fbxRaw.animations?.[0];

    if (rawClip) {
      // Trim cleanly to the active raised-hand wipe segment (0.2s -> 1.2s) and ping-pong seamlessly
      const activeClip = THREE.AnimationUtils.subclip(rawClip, "activeWipe", 6, 36, 30);
      clipDurationRef.current = Math.max(0.2, activeClip.duration);
      const action = mixer.clipAction(activeClip);
      action.setLoop(THREE.LoopPingPong, Infinity);
      action.timeScale = 0.72;
      action.play();
      mixer.setTime(activeClip.duration * 0.45);
      if (reducedMotion) action.paused = true;
      actionRef.current = action;
    }
    onReadyRef.current?.();

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, fbxRaw, reducedMotion]);

  // Clicking a card rotates the ring cleanly toward that card
  useEffect(() => {
    if (command.seq === lastSeqRef.current) return;
    lastSeqRef.current = command.seq;
    const angleStep = (Math.PI * 2) / items.length;
    const targetTheta = -command.targetIndex * angleStep;
    const diff = Math.atan2(
      Math.sin(targetTheta - orbitAngleRef.current),
      Math.cos(targetTheta - orbitAngleRef.current),
    );
    angularVelRef.current += diff * 2.8;
  }, [command, items.length]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const count = items.length;

    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    // Consume pointer drag delta and add momentum
    if (Math.abs(dragDeltaRef.current) > 0.0001) {
      angularVelRef.current += dragDeltaRef.current * 4.5;
      dragDeltaRef.current = 0;
    }

    let handVelX = 0;
    if (rightHandBoneRef.current) {
      rightHandBoneRef.current.getWorldPosition(tmpHandWorld);
      handVelX = tmpHandWorld.x - prevHandXRef.current;
      prevHandXRef.current = tmpHandWorld.x;
    }

    // Sync orbital surge speed dynamically with wipe.fbx RightHand stroke phase (0.18..0.48)
    let wipeSurge = 0;
    if (actionRef.current && !reducedMotion) {
      const clipP = (actionRef.current.time / clipDurationRef.current) % 1;
      if (clipP >= 0.16 && clipP <= 0.5) {
        wipeSurge = Math.sin(((clipP - 0.16) / 0.34) * Math.PI);
      }
    }

    if (!reducedMotion) {
      const autoSpeed = 0.07 + wipeSurge * 0.28;
      // Reversed spin direction synchronized with RightHand sweep
      orbitAngleRef.current += (-autoSpeed + angularVelRef.current) * dt;
      angularVelRef.current *= Math.pow(0.88, 60 * dt);
    }

    handTiltRef.current = THREE.MathUtils.lerp(
      handTiltRef.current,
      THREE.MathUtils.clamp((handVelX * 16 + angularVelRef.current * 0.15), -0.22, 0.22),
      Math.min(1, dt * 12),
    );

    // Clean vertical band separation: large foreground hero cards stepping smoothly down in size toward the back
    const camZ = lowDetail ? 3.55 : 2.95;
    const aspect = stateAspect(camera);
    const visibleHalfW = camZ * Math.tan(THREE.MathUtils.degToRad(21)) * aspect;
    const radiusX = lowDetail ? Math.max(1.4, visibleHalfW * 0.88) : Math.max(1.92, visibleHalfW * 0.94);
    const radiusZ = lowDetail ? 1.15 : 1.52;
    const angleStep = (Math.PI * 2) / count;

    for (let i = 0; i < count; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;

      const theta = i * angleStep + orbitAngleRef.current;
      const frontFactor = clamp01((Math.cos(theta) + 1) * 0.5);

      const ex = Math.sin(theta) * radiusX;
      const ez = Math.cos(theta) * radiusZ;
      tmpPos.set(ex, 0, ez).applyEuler(tmpRingEuler);
      card.position.set(tmpPos.x, tmpPos.y + 0.16, tmpPos.z);

      // Tangential outward orientation so side cards turn edge-on and never touch neighbors
      const tangentYaw = Math.atan2(radiusZ * Math.sin(theta), radiusX * Math.cos(theta));
      tmpLocalEuler.set(0, tangentYaw + handTiltRef.current * 0.35, -handTiltRef.current * 0.16);
      tmpLocalQuat.setFromEuler(tmpLocalEuler);
      card.quaternion.copy(tmpTiltQuat).multiply(tmpLocalQuat);

      // Smooth monotonic scale progression: largest in front (1.38x) -> decreasing strictly around flanks & back (0.62x)
      const depthScale = THREE.MathUtils.lerp(0.62, 1.38, Math.pow(frontFactor, 1.15));
      card.scale.setScalar((lowDetail ? 0.84 : 1.0) * depthScale);
    }

    if (characterRef.current) {
      const targetYaw = pointerRef.current.x * 0.14;
      characterRef.current.rotation.y = THREE.MathUtils.lerp(
        characterRef.current.rotation.y,
        targetYaw,
        Math.min(1, dt * 4),
      );
    }

    const camX = pointerRef.current.x * 0.12;
    const camY = 0.26 + pointerRef.current.y * 0.06;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, Math.min(1, dt * 4));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, Math.min(1, dt * 4));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, Math.min(1, dt * 4));
    camera.lookAt(0, 0.02, 0);
  });

  return (
    <group>
      {/* Standing Executive cropped cleanly from upper thighs so head overlaps "Selected Work." */}
      <group ref={characterRef} position={[0, -1.78, 0]}>
        <primitive object={characterScene} />
      </group>

      {/* 12 Non-Overlapping Curved Website Screenshots */}
      {items.map((item, idx) => (
        <mesh
          key={item.id}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          geometry={curvedGeo}
          onClick={(e) => {
            e.stopPropagation();
            onSelectCard(idx);
          }}
        >
          <meshBasicMaterial
            map={cardTextures[idx]}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function stateAspect(camera: THREE.Camera): number {
  if (camera instanceof THREE.PerspectiveCamera && camera.aspect > 0) {
    return camera.aspect;
  }
  return 1.6;
}

/**
 * Interactive WebGL stage matching codeofsagar.in non-overlapping Selected Work
 * perspective ring driven in continuous sync with wipe.fbx.
 */
export default function PortfolioSwipeStage({
  active = true,
  items,
  command,
  onSelectCard,
}: {
  active?: boolean;
  items: PortfolioMediaItem[];
  command: PortfolioSwipeCommand;
  onSelectCard: (index: number) => void;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const [ready, setReady] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragDeltaRef = useRef(0);
  const draggingRef = useRef(false);
  const lastDragXRef = useRef(0);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const lowDetail = isMobile || isLowTier;

  return (
    <PortfolioStageErrorBoundary>
      <div
        onPointerMove={(e) => {
          if (e.pointerType !== "touch") {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          }
          if (draggingRef.current) {
            const dx = e.clientX - lastDragXRef.current;
            lastDragXRef.current = e.clientX;
            dragDeltaRef.current += dx * 0.004;
          }
        }}
        onPointerLeave={() => {
          pointerRef.current.x = 0;
          pointerRef.current.y = 0;
          draggingRef.current = false;
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          lastDragXRef.current = e.clientX;
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        className="relative z-10 h-[86svh] min-h-[580px] w-full cursor-grab select-none active:cursor-grabbing"
      >
        {!ready && (
          <StageLoader
            label="Loading 3D portfolio"
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}
        <Canvas
          dpr={lowDetail ? 1 : [1, 1.3]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [0, 0.26, 2.95], fov: 42, near: 0.1, far: 30 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={1.0} color="#FFFFFF" />
          <directionalLight position={[2.8, 5, 4.5]} intensity={1.9} color="#FFFFFF" />
          <pointLight
            position={[-2.5, 2, 2.5]}
            intensity={2.1}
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
                intensity={2.4}
                color={BRAND_HEX.red600}
                scale={3.5}
                position={[-4, 2, 2]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <ExecutiveWipeCarousel
              items={items}
              command={command}
              lowDetail={lowDetail}
              reducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
              dragDeltaRef={dragDeltaRef}
              onSelectCard={onSelectCard}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </PortfolioStageErrorBoundary>
  );
}
