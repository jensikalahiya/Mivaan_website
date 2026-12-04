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

export interface HeroLaptopScrollState {
  progress: number;
  pointerX: number;
  pointerY: number;
}

class HeroLaptopErrorBoundary extends Component<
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
 * Generates an illuminated 1280x800 CanvasTexture for the Hero Laptop Screen
 * featuring the "Our Philosophy — Manifesto" composition inside the bezel.
 */
function createManifestoScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#090406");
    bg.addColorStop(0.55, "#150509");
    bg.addColorStop(1, "#050507");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.42,
      30,
      w * 0.5,
      h * 0.42,
      540,
    );
    glow.addColorStop(0, "rgba(227, 6, 19, 0.52)");
    glow.addColorStop(0.55, "rgba(152, 4, 13, 0.2)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 160; x < w; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillRect(90, 140, 64, 3);

    ctx.fillStyle = "#D8D8D8";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("OUR PHILOSOPHY", 172, 141);

    ctx.textAlign = "right";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "italic 400 76px Georgia, serif";
    ctx.fillText("Manifesto", w - 90, 148);

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillRect(90, 270, 5, 280);

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "italic 400 34px Georgia, serif";
    const lines = [
      "We don't do advertising. We identify a goal,",
      "sort through the possibilities and find ways.",
      "With heart and mind, we see the people behind",
      "the audience, form messages and pour them",
      "into stories and experiences.",
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, 128, 305 + idx * 54);
    });

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(90, 650, w - 180, 48);
    ctx.fillStyle = BRAND_HEX.red400;
    ctx.font = "700 15px Inter, sans-serif";
    ctx.fillText(
      "MIVAAN DIGITAL SOLUTIONS  //  STRATEGY · CREATIVE · CAMPAIGNS · WEB",
      118,
      675,
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Loads /assets/models/holding.fbx and /assets/models/laptop.glb:
 * - Landing (0% scroll): Character stands poised at bottom-right holding laptop.glb
 *   directly on her raised LeftHand palm (Random_Agent_ModelLeftHandMiddle1).
 * - Scroll (0% -> 45%): Laptop lifts smoothly off her hand into dead-center showcase
 *   while her figure drops smoothly below viewport frame.
 * - Scroll (42% -> 84%): Camera zooms straight into the illuminated laptop screen
 *   revealing the full-bleed Manifesto view.
 */
function AnimatedHeroHolderAndLaptop({
  scrollRef,
  lowDetail,
  reducedMotion,
}: {
  scrollRef: MutableRefObject<HeroLaptopScrollState>;
  lowDetail: boolean;
  reducedMotion: boolean;
}) {
  const holdingRaw = useLoader(FBXLoader, "/assets/models/holding.fbx");
  const laptopGltf = useGLTF("/assets/models/laptop.glb");

  const holderGroupRef = useRef<THREE.Group | null>(null);
  const laptopRef = useRef<THREE.Group | null>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const spillLightRef = useRef<THREE.PointLight | null>(null);
  const leftHandBoneRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const smoothProgressRef = useRef(0);
  const { camera } = useThree();

  const characterScene = useMemo(() => cloneSkinned(holdingRaw), [holdingRaw]);
  const laptopScene = useMemo(() => laptopGltf.scene.clone(true), [laptopGltf.scene]);
  const screenTexture = useMemo(() => createManifestoScreenTexture(), []);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  useLayoutEffect(() => {
    characterScene.scale.setScalar(1.72 / 174.44);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    leftHandBoneRef.current =
      characterScene.getObjectByName("Random_Agent_ModelLeftHandMiddle1") ?? null;

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const clip =
      holdingRaw.animations?.find((a) => a.duration > 0.1) ??
      holdingRaw.animations?.[0];

    if (clip) {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
      mixer.update(0);
      if (reducedMotion) {
        action.paused = true;
      }
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, holdingRaw, reducedMotion]);

  const tmpHandWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpScreenWorld = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    const targetP = THREE.MathUtils.clamp(scrollRef.current.progress, 0, 1);
    smoothProgressRef.current = THREE.MathUtils.lerp(
      smoothProgressRef.current,
      targetP,
      Math.min(1, dt * 8),
    );
    const p = smoothProgressRef.current;
    const { pointerX, pointerY } = scrollRef.current;

    const glideT = THREE.MathUtils.smoothstep(p, 0.02, 0.45);
    const diveT = THREE.MathUtils.smoothstep(p, 0.42, 0.84);
    const exitT = THREE.MathUtils.smoothstep(p, 0.1, 0.42);

    // 1. Update bottom-right corner character holder position cleanly (zero text overlap)
    if (holderGroupRef.current) {
      const holderX = lowDetail ? 1.0 : 2.32;
      const baseHolderY = lowDetail ? -1.48 : -1.36;
      const holderY = THREE.MathUtils.lerp(baseHolderY, baseHolderY - 1.75, exitT);
      const holderRotY = -0.44 + pointerX * 0.08 * (1 - exitT);

      holderGroupRef.current.position.set(holderX, holderY, 0.05);
      holderGroupRef.current.rotation.y = holderRotY;
      holderGroupRef.current.visible = p < 0.55;
      holderGroupRef.current.updateMatrixWorld(true);
    }

    // 2. Seat ergonomic-scale laptop.glb cleanly atop her raised cradling LeftHand palm (zero body clipping)
    if (laptopRef.current) {
      if (leftHandBoneRef.current) {
        leftHandBoneRef.current.getWorldPosition(tmpHandWorld);
        tmpHandWorld.x += 0.04;
        tmpHandWorld.y += 0.01;
        tmpHandWorld.z += 0.14;
      } else {
        tmpHandWorld.set(lowDetail ? 0.95 : 2.15, -0.05, 0.45);
      }

      const handScale = lowDetail ? 1.15 : 1.38;
      const centerScale = lowDetail ? 5.6 : 6.9;

      const centerPos = new THREE.Vector3(0, -0.72, 0);
      const laptopPos = new THREE.Vector3().lerpVectors(
        tmpHandWorld,
        centerPos,
        glideT,
      );
      const targetScale = THREE.MathUtils.lerp(handScale, centerScale, glideT);

      const parallaxFade = 1 - THREE.MathUtils.smoothstep(p, 0.45, 0.78);
      const targetRotY =
        THREE.MathUtils.lerp(-0.42, 0, glideT) + pointerX * 0.1 * parallaxFade;
      const targetRotX =
        THREE.MathUtils.lerp(0.06, 0, glideT) - pointerY * 0.05 * parallaxFade;

      laptopRef.current.position.copy(laptopPos);
      laptopRef.current.scale.setScalar(targetScale);
      laptopRef.current.rotation.set(targetRotX, targetRotY, 0);
      laptopRef.current.updateMatrixWorld(true);

      if (screenMatRef.current) {
        screenMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          0.38,
          1.38,
          glideT,
        );
      }
      if (spillLightRef.current) {
        spillLightRef.current.intensity = THREE.MathUtils.lerp(0.25, 1.25, glideT);
      }

      tmpScreenWorld
        .set(0, 0.127, -0.1055)
        .applyMatrix4(laptopRef.current.matrixWorld);
    }

    // 3. Steady Hero camera initially -> swings inline & dives inside illuminated screen
    const startCamPos = new THREE.Vector3(
      pointerX * 0.14,
      0.04 + pointerY * 0.08,
      4.45,
    );
    const frontScreenPos = new THREE.Vector3(
      tmpScreenWorld.x,
      tmpScreenWorld.y + 0.01,
      tmpScreenWorld.z + 2.2,
    );
    const insideScreenPos = new THREE.Vector3(
      tmpScreenWorld.x,
      tmpScreenWorld.y,
      tmpScreenWorld.z + 0.36,
    );

    const alignBlend = THREE.MathUtils.smoothstep(p, 0.25, 0.56);
    const stepPos = new THREE.Vector3().lerpVectors(
      startCamPos,
      frontScreenPos,
      alignBlend,
    );
    const finalCamPos = new THREE.Vector3().lerpVectors(
      stepPos,
      insideScreenPos,
      diveT,
    );
    camera.position.lerp(finalCamPos, Math.min(1, dt * 6));

    const startLook = new THREE.Vector3(0, 0, 0);
    const lookTarget = new THREE.Vector3().lerpVectors(
      startLook,
      tmpScreenWorld,
      alignBlend,
    );
    camera.lookAt(lookTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = THREE.MathUtils.lerp(42, 34, diveT);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 6);
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <group>
      {/* Holding Character standing cleanly at far bottom-right with laptop in hand */}
      <group
        ref={holderGroupRef}
        position={[lowDetail ? 1.0 : 2.32, lowDetail ? -1.48 : -1.36, 0.05]}
        rotation={[0, -0.44, 0]}
      >
        <primitive object={characterScene} />
      </group>

      {/* Laptop model lifted smoothly from her LeftHand palm into full-screen zoom */}
      <group ref={laptopRef}>
        <primitive object={laptopScene} />

        <mesh position={[0, 0.127, -0.1055]}>
          <planeGeometry args={[0.278, 0.172]} />
          <meshStandardMaterial
            ref={screenMatRef}
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#FFFFFF"
            emissiveIntensity={0.38}
            roughness={0.2}
            metalness={0.05}
            toneMapped={false}
          />
        </mesh>

        <pointLight
          ref={spillLightRef}
          position={[0, 0.11, -0.02]}
          intensity={0.25}
          distance={2.8}
          color={BRAND_HEX.red600}
        />
      </group>
    </group>
  );
}

/**
 * Hero 3D Canvas featuring holding.fbx carrying laptop.glb at bottom-right ->
 * gliding laptop into center -> zooming into screen Manifesto.
 */
export default function HeroLaptopStage({
  scrollRef,
  active,
}: {
  scrollRef: MutableRefObject<HeroLaptopScrollState>;
  active: boolean;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <HeroLaptopErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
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
          camera={{ position: [0, 0.04, 4.45], fov: 42, near: 0.02, far: 50 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.9} color="#FFFFFF" />
          <directionalLight position={[4, 6, 5]} intensity={1.9} color="#FFFFFF" />
          <pointLight
            position={[-3.5, 2.5, 2.5]}
            intensity={2.4}
            distance={14}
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
            <AnimatedHeroHolderAndLaptop
              scrollRef={scrollRef}
              lowDetail={isMobile || isLowTier}
              reducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </Canvas>
      </div>
    </HeroLaptopErrorBoundary>
  );
}
