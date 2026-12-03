import { Environment, Lightformer, useGLTF } from "@react-three/drei";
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
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { BRAND_HEX } from "@/styles/theme";

export interface LaptopScrollState {
  progress: number;
  pointerX: number;
  pointerY: number;
  burst: number;
}

class LaptopErrorBoundary extends Component<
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
 * Renders a crisp high-DPI MIVAAN brand interface CanvasTexture for the
 * 3D laptop display so the screen is vividly illuminated from every angle.
 */
function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;

    // 1. Deep obsidian backdrop + crimson volumetric aurora
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#090406");
    bg.addColorStop(0.55, "#140508");
    bg.addColorStop(1, "#050507");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glowTop = ctx.createRadialGradient(w * 0.52, h * 0.34, 20, w * 0.52, h * 0.34, 520);
    glowTop.addColorStop(0, "rgba(227, 6, 19, 0.58)");
    glowTop.addColorStop(0.5, "rgba(152, 4, 13, 0.24)");
    glowTop.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, w, h);

    const glowBottom = ctx.createRadialGradient(w * 0.2, h * 0.85, 10, w * 0.2, h * 0.85, 380);
    glowBottom.addColorStop(0, "rgba(249, 35, 47, 0.3)");
    glowBottom.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glowBottom;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle precision architectural grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 160; x < w; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 140; y < h; y += 180) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3. Top OS / MIVAAN HUD header bar
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(48, 36, w - 96, 48);
    ctx.strokeStyle = "rgba(227, 6, 19, 0.45)";
    ctx.strokeRect(48, 36, w - 96, 48);

    // Live crimson indicator dot
    ctx.fillStyle = BRAND_HEX.red600;
    ctx.beginPath();
    ctx.arc(80, 60, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("MIVAAN DIGITAL SOLUTIONS  //  GROWTH ENGINE", 102, 60);

    ctx.fillStyle = "#F9232F";
    ctx.textAlign = "right";
    ctx.font = "700 16px Inter, sans-serif";
    ctx.fillText("32+ PARTNER BRANDS", w - 76, 60);

    // 4. Center Hero Content directly inside Laptop Screen
    ctx.textAlign = "center";
    ctx.fillStyle = "#F9232F";
    ctx.font = "700 20px Inter, sans-serif";
    ctx.fillText("INSIDE THE WORKSPACE", w / 2, 195);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 94px 'Futura Now Headline', Inter, sans-serif";
    ctx.fillText("IN GOOD", w / 2, 290);

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillText("COMPANY.", w / 2, 386);

    ctx.fillStyle = "#D8D8D8";
    ctx.font = "400 24px Inter, sans-serif";
    ctx.fillText(
      "Strategy  ·  Paid Acquisition  ·  Conversion Websites  ·  Brand Kits",
      w / 2,
      456,
    );

    // 5. Three illuminated KPI telemetry panels
    const cards = [
      { metric: "+4.2x", label: "AVG. ROAS LIFT" },
      { metric: "120+", label: "SYSTEMS SHIPPED" },
      { metric: "98%", label: "CLIENT RETENTION" },
    ];
    const cardW = 340;
    const gap = 34;
    const startX = (w - (cardW * 3 + gap * 2)) / 2;

    cards.forEach((c, idx) => {
      const cx = startX + idx * (cardW + gap);
      const cy = 520;
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(cx, cy, cardW, 130);
      ctx.strokeStyle = "rgba(227, 6, 19, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx, cy, cardW, 130);

      ctx.textAlign = "center";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 46px Inter, sans-serif";
      ctx.fillText(c.metric, cx + cardW / 2, cy + 56);

      ctx.fillStyle = "#F9232F";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(c.label, cx + cardW / 2, cy + 100);
    });

    // 6. Client ticker strip at bottom of laptop screen
    ctx.fillStyle = "rgba(227, 6, 19, 0.14)";
    ctx.fillRect(48, 690, w - 96, 60);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.strokeRect(48, 690, w - 96, 60);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText(
      "VINI   ·   BANQUE DE TAHITI   ·   AIR MOANA   ·   BRASSERIE DE TAHITI   ·   SOCREDO   ·   SUPER U",
      w / 2,
      720,
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Loads stone.glb + laptop.glb, places laptop cleanly atop the stone surface,
 * lights the keyboard deck with crimson screen reflection, and zooms camera
 * into the illuminated MIVAAN Retina screen on scroll.
 */
function StoneAndLaptopModels({
  scrollRef,
  lowDetail,
}: {
  scrollRef: MutableRefObject<LaptopScrollState>;
  lowDetail: boolean;
}) {
  const stoneGltf = useGLTF("/assets/models/stone.glb");
  const laptopGltf = useGLTF("/assets/models/laptop.glb");

  const stageGroupRef = useRef<THREE.Group | null>(null);
  const stoneRef = useRef<THREE.Group | null>(null);
  const laptopRef = useRef<THREE.Group | null>(null);
  const screenWorldPosRef = useRef(new THREE.Vector3(0, 0.45, -0.7));
  const { camera } = useThree();

  const stoneScene = useMemo(() => stoneGltf.scene.clone(true), [stoneGltf.scene]);
  const laptopScene = useMemo(() => laptopGltf.scene.clone(true), [laptopGltf.scene]);
  const screenTexture = useMemo(() => createLaptopScreenTexture(), []);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  useLayoutEffect(() => {
    // 1. Normalize & position stone.glb
    stoneScene.scale.setScalar(1);
    stoneScene.position.set(0, 0, 0);
    stoneScene.rotation.set(0, 0, 0);
    stoneScene.updateMatrixWorld(true);

    const rawStoneBox = new THREE.Box3().setFromObject(stoneScene);
    const stoneSize = rawStoneBox.getSize(new THREE.Vector3());
    const stoneMaxDim = Math.max(stoneSize.x, stoneSize.y, stoneSize.z, 0.001);
    const stoneTargetScale = (lowDetail ? 3.4 : 4.2) / stoneMaxDim;

    stoneScene.scale.setScalar(stoneTargetScale);
    stoneScene.updateMatrixWorld(true);

    const scaledStoneBox = new THREE.Box3().setFromObject(stoneScene);
    const stoneCenter = scaledStoneBox.getCenter(new THREE.Vector3());
    stoneScene.position.set(
      -stoneCenter.x,
      -0.9 - scaledStoneBox.min.y,
      -stoneCenter.z,
    );
    stoneScene.updateMatrixWorld(true);

    const finalStoneBox = new THREE.Box3().setFromObject(stoneScene);
    const stoneTopY = finalStoneBox.max.y;

    // 2. Seat laptop.glb flush on the stone surface
    if (laptopRef.current) {
      const laptopScale = lowDetail ? 5.6 : 6.8;
      laptopRef.current.scale.setScalar(laptopScale);
      laptopRef.current.position.set(0, stoneTopY - 0.14, 0.08);
      laptopRef.current.updateMatrixWorld(true);

      // Compute exact world center of the screen panel
      const screenLocal = new THREE.Vector3(0, 0.127, -0.1055);
      screenLocal.applyMatrix4(laptopRef.current.matrixWorld);
      screenWorldPosRef.current.copy(screenLocal);
    }
  }, [stoneScene, laptopScene, lowDetail]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, pointerX, pointerY, burst } = scrollRef.current;

    if (scrollRef.current.burst > 0.001) {
      scrollRef.current.burst = Math.max(0, burst - dt * 1.8);
    }

    if (stageGroupRef.current) {
      const parallaxFade = 1 - THREE.MathUtils.smoothstep(progress, 0.18, 0.55);
      const targetRotY = pointerX * 0.14 * parallaxFade;
      const targetRotX = -pointerY * 0.06 * parallaxFade;
      stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.y,
        targetRotY,
        dt * 4,
      );
      stageGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.x,
        targetRotX,
        dt * 4,
      );
    }

    // Camera Flight:
    // 0.00 -> 0.20: 3/4 wide architectural overview showing Stone + Glowing Laptop Screen
    // 0.20 -> 0.72: Sweep inline and push right into the illuminated display until it fills the frame
    const alignT = THREE.MathUtils.smoothstep(progress, 0.12, 0.5);
    const diveT = THREE.MathUtils.smoothstep(progress, 0.34, 0.76);

    const screenCenter = screenWorldPosRef.current;
    const startPos = new THREE.Vector3(
      1.05 + pointerX * 0.24,
      screenCenter.y + 0.58 + pointerY * 0.14,
      4.6,
    );
    const frontAlignPos = new THREE.Vector3(
      screenCenter.x,
      screenCenter.y + 0.02,
      screenCenter.z + 2.25,
    );
    const insideScreenPos = new THREE.Vector3(
      screenCenter.x,
      screenCenter.y,
      screenCenter.z + 0.42,
    );

    const stepPos = new THREE.Vector3().lerpVectors(startPos, frontAlignPos, alignT);
    const finalPos = new THREE.Vector3().lerpVectors(stepPos, insideScreenPos, diveT);

    camera.position.lerp(finalPos, Math.min(1, dt * 5));

    const lookTarget = new THREE.Vector3(
      screenCenter.x,
      THREE.MathUtils.lerp(screenCenter.y - 0.1, screenCenter.y, alignT),
      screenCenter.z,
    );
    camera.lookAt(lookTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = THREE.MathUtils.lerp(42, 34, diveT);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 5);
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <group ref={stageGroupRef}>
      <group ref={stoneRef}>
        <primitive object={stoneScene} />
      </group>

      <group ref={laptopRef}>
        <primitive object={laptopScene} />

        {/* Powered-On Retina Display (proud at Z = -0.1055 to sit cleanly in front of -0.1078 bezel) */}
        <mesh position={[0, 0.127, -0.1055]}>
          <planeGeometry args={[0.278, 0.172]} />
          <meshStandardMaterial
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#FFFFFF"
            emissiveIntensity={1.35}
            roughness={0.22}
            metalness={0.05}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle crimson display backlight spill onto the keyboard deck */}
        <pointLight
          position={[0, 0.11, -0.02]}
          intensity={1.1}
          distance={2.8}
          color={BRAND_HEX.red600}
        />
      </group>
    </group>
  );
}

/**
 * Lazy-loaded Three.js canvas specifically for the Stone + Laptop Zoom-Into-Screen showcase.
 */
export default function LaptopOnStoneStage({
  scrollRef,
  active,
}: {
  scrollRef: MutableRefObject<LaptopScrollState>;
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
    <LaptopErrorBoundary>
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
          camera={{ position: [1.05, 0.85, 4.6], fov: 42, near: 0.02, far: 60 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.85} color="#FFFFFF" />
          <directionalLight position={[4, 6, 5]} intensity={1.9} color="#FFFFFF" />
          <pointLight
            position={[-3.5, 2.5, 2.5]}
            intensity={2.8}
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
                intensity={3.0}
                color={BRAND_HEX.red600}
                scale={4}
                position={[-5, 2, 2]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <StoneAndLaptopModels
              scrollRef={scrollRef}
              lowDetail={isMobile || isLowTier}
            />
          </Suspense>
        </Canvas>
      </div>
    </LaptopErrorBoundary>
  );
}
