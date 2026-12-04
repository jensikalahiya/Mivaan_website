import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { BRAND_HEX } from "@/styles/theme";

/** Plays automatically on initial site load (resets on hard refresh, skips client route-back). */
let introCompletedThisLoad = false;

interface GlyphDef {
  char: string;
  width: number;
  build: () => THREE.Shape;
}

function makeM(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0, 0.5);
  s.lineTo(0.24, 0.5);
  s.lineTo(0.48, -0.06);
  s.lineTo(0.72, 0.5);
  s.lineTo(0.96, 0.5);
  s.lineTo(0.96, -0.5);
  s.lineTo(0.75, -0.5);
  s.lineTo(0.75, 0.14);
  s.lineTo(0.54, -0.32);
  s.lineTo(0.42, -0.32);
  s.lineTo(0.21, 0.14);
  s.lineTo(0.21, -0.5);
  s.closePath();
  return s;
}

function makeI(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0.22, -0.5);
  s.lineTo(0.22, 0.5);
  s.lineTo(0, 0.5);
  s.closePath();
  return s;
}

function makeV(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0.32, -0.5);
  s.lineTo(0, 0.5);
  s.lineTo(0.22, 0.5);
  s.lineTo(0.43, -0.18);
  s.lineTo(0.64, 0.5);
  s.lineTo(0.86, 0.5);
  s.lineTo(0.54, -0.5);
  s.closePath();
  return s;
}

function makeA(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0.33, 0.5);
  s.lineTo(0.55, 0.5);
  s.lineTo(0.88, -0.5);
  s.lineTo(0.65, -0.5);
  s.lineTo(0.57, -0.22);
  s.lineTo(0.31, -0.22);
  s.lineTo(0.23, -0.5);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0.36, -0.02);
  hole.lineTo(0.44, 0.28);
  hole.lineTo(0.52, -0.02);
  hole.closePath();
  s.holes.push(hole);
  return s;
}

function makeN(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0, 0.5);
  s.lineTo(0.22, 0.5);
  s.lineTo(0.6, -0.14);
  s.lineTo(0.6, 0.5);
  s.lineTo(0.82, 0.5);
  s.lineTo(0.82, -0.5);
  s.lineTo(0.6, -0.5);
  s.lineTo(0.22, 0.14);
  s.lineTo(0.22, -0.5);
  s.closePath();
  return s;
}

const WORDMARK_GLYPHS: Array<{ glyph: GlyphDef; kerningAfter: number }> = [
  { glyph: { char: "M", width: 0.96, build: makeM }, kerningAfter: 0.11 },
  { glyph: { char: "I", width: 0.22, build: makeI }, kerningAfter: 0.1 },
  { glyph: { char: "V", width: 0.86, build: makeV }, kerningAfter: 0.05 },
  { glyph: { char: "A1", width: 0.88, build: makeA }, kerningAfter: 0.09 },
  { glyph: { char: "A2", width: 0.88, build: makeA }, kerningAfter: 0.11 },
  { glyph: { char: "N", width: 0.82, build: makeN }, kerningAfter: 0 },
];

/**
 * Generates a fine brushed titanium grain texture used as bump + roughness on letter caps.
 */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const y = (i * 73) % 256;
      const x = (i * 137) % 256;
      const len = 14 + ((i * 29) % 44);   
      const v = 96 + ((i * 53) % 64);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, len, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an additive crimson radial glow + anamorphic flare backdrop texture.
 */
function createRedBacklightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cx = 256;
    const cy = 256;
    const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, 240);
    core.addColorStop(0, "rgba(255, 110, 96, 1)");
    core.addColorStop(0.18, "rgba(227, 6, 19, 0.88)");
    core.addColorStop(0.5, "rgba(152, 4, 13, 0.36)");
    core.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle horizontal anamorphic flare streak
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(2.4, 0.14);
    const streak = ctx.createRadialGradient(0, 0, 2, 0, 0, 110);
    streak.addColorStop(0, "rgba(255, 160, 140, 0.92)");
    streak.addColorStop(0.45, "rgba(227, 6, 19, 0.45)");
    streak.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = streak;
    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp metallic embossed "DIGITAL SOLUTION" subtitle bar locked in 3D space below MIVAAN.
 */
function createSubtitleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 192);
    const grad = ctx.createLinearGradient(0, 36, 0, 152);
    grad.addColorStop(0, "#E2E2E6");
    grad.addColorStop(0.55, "#8E8E95");
    grad.addColorStop(1, "#C9323B");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 58px Inter, Futura, sans-serif";
    ctx.shadowColor = "rgba(227, 6, 19, 0.45)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = grad;
    const text = "DIGITAL  SOLUTION";
    ctx.fillText(text, 512, 96);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

function IntroWordmarkScene({
  lowDetail,
  onDone,
}: {
  lowDetail: boolean;
  onDone: () => void;
}) {
  const { camera } = useThree();
  const elapsedRef = useRef(0);
  const doneSentRef = useRef(false);
  const flareMeshRef = useRef<THREE.Mesh | null>(null);
  const flareMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const backLightRef = useRef<THREE.PointLight | null>(null);
  const wordGroupRef = useRef<THREE.Group | null>(null);
  const subtitleMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const camStart = useMemo(() => new THREE.Vector3(-1.72, 0.38, 1.38), []);
  const camMid = useMemo(() => new THREE.Vector3(-0.35, 0.08, 3.65), []);
  const camEnd = useMemo(
    () => new THREE.Vector3(0, -0.02, lowDetail ? 8.6 : 5.85),
    [lowDetail],
  );
  const lookStart = useMemo(() => new THREE.Vector3(-0.42, 0.06, -0.15), []);
  const lookEnd = useMemo(() => new THREE.Vector3(0, -0.08, 0), []);
  const tmpCam = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  const brushedTex = useMemo(() => createBrushedMetalTexture(), []);
  const flareTex = useMemo(() => createRedBacklightTexture(), []);
  const subtitleTex = useMemo(() => createSubtitleTexture(), []);

  const { letterMeshes, materials } = useMemo(() => {
    const faceMat = new THREE.MeshStandardMaterial({
      color: "#222226",
      metalness: 0.88,
      roughness: 0.36,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      roughnessMap: brushedTex,
    });
    const bevelSideMat = new THREE.MeshStandardMaterial({
      color: BRAND_HEX.red800,
      emissive: "#3F0206",
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.28,
    });

    const totalWidth = WORDMARK_GLYPHS.reduce(
      (acc, item) => acc + item.glyph.width + item.kerningAfter,
      0,
    );
    let cursorX = -totalWidth / 2;

    const meshes = WORDMARK_GLYPHS.map((item) => {
      const shape = item.glyph.build();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.44,
        bevelEnabled: true,
        bevelThickness: 0.042,
        bevelSize: 0.032,
        bevelSegments: 2,
        curveSegments: 2,
      });
      const posX = cursorX;
      cursorX += item.glyph.width + item.kerningAfter;
      return { key: item.glyph.char, geo, posX };
    });

    return { letterMeshes: meshes, materials: [faceMat, bevelSideMat] };
  }, [brushedTex]);

  useEffect(() => {
    return () => {
      brushedTex.dispose();
      flareTex.dispose();
      subtitleTex.dispose();
      letterMeshes.forEach((l) => l.geo.dispose());
      materials.forEach((m) => m.dispose());
    };
  }, [brushedTex, flareTex, subtitleTex, letterMeshes, materials]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    // 0.0s -> 2.35s: Macro oblique sweep over metallic letters -> front center lock
    const sweepT = THREE.MathUtils.smoothstep(t, 0.0, 2.35);
    const rotBlend = THREE.MathUtils.smoothstep(t, 0.0, 2.15);

    tmpCam.lerpVectors(camStart, camMid, Math.min(1, sweepT * 1.45));
    const finalBlend = THREE.MathUtils.smoothstep(t, 0.85, 2.45);
    tmpCam.lerp(camEnd, finalBlend);
    camera.position.copy(tmpCam);

    tmpLook.lerpVectors(lookStart, lookEnd, sweepT);
    camera.lookAt(tmpLook);

    if (wordGroupRef.current) {
      wordGroupRef.current.rotation.y = THREE.MathUtils.lerp(0.56, 0, rotBlend);
      wordGroupRef.current.rotation.x = THREE.MathUtils.lerp(0.28, 0, rotBlend);
    }

    // Crimson red backlight ignites behind MIVAAN right as center locks (2.05s -> 3.0s)
    const ignition = THREE.MathUtils.smoothstep(t, 1.95, 2.55);
    const pulse = 1 + Math.sin(Math.max(0, t - 2.3) * 4) * 0.06 * ignition;
    if (flareMatRef.current) {
      flareMatRef.current.opacity = ignition * 0.96;
    }
    if (flareMeshRef.current) {
      const s = THREE.MathUtils.lerp(0.65, 1.15, ignition) * pulse;
      flareMeshRef.current.scale.set(s, s * 0.88, 1);
    }
    if (backLightRef.current) {
      backLightRef.current.intensity = THREE.MathUtils.lerp(1.2, 24, ignition) * pulse;
    }
    if (subtitleMatRef.current) {
      subtitleMatRef.current.opacity = THREE.MathUtils.smoothstep(t, 1.65, 2.35);
    }

    // Trigger smooth dissolve into the Hero at 3.25s
    if (t >= 3.25 && !doneSentRef.current) {
      doneSentRef.current = true;
      onDone();
    }
  });

  return (
    <>
      <color attach="background" args={["#030304"]} />
      <ambientLight intensity={0.42} color="#FFFFFF" />
      <directionalLight position={[3, 4.5, 5]} intensity={2.1} color="#FFFFFF" />
      <directionalLight position={[-4, 1.5, 3]} intensity={1.1} color="#D8D8E0" />
      <pointLight
        ref={backLightRef}
        position={[0, 0.02, -0.55]}
        intensity={1.2}
        distance={10}
        color={BRAND_HEX.red600}
      />

      <Environment resolution={64} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#FFFFFF"
            scale={[10, 3.5, 1]}
            position={[0, 4, 4]}
          />
          <Lightformer
            form="circle"
            intensity={3.6}
            color={BRAND_HEX.red600}
            scale={5}
            position={[0, 0, -4]}
          />
        </group>
      </Environment>

      {/* Volumetric crimson backlight flare behind MIVAAN */}
      <mesh ref={flareMeshRef} position={[0, -0.02, -0.45]}>
        <planeGeometry args={[8.5, 5.2]} />
        <meshBasicMaterial
          ref={flareMatRef}
          map={flareTex}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <group ref={wordGroupRef}>
        {/* 3D Extruded Brushed Metal + Crimson Bevel MIVAAN Wordmark */}
        <group position={[0, 0.14, -0.22]}>
          {letterMeshes.map((letter) => (
            <mesh
              key={letter.key}
              geometry={letter.geo}
              material={materials}
              position={[letter.posX, 0, 0]}
            />
          ))}
        </group>

        {/* Metallic DIGITAL SOLUTION subtitle locked directly beneath */}
        <mesh position={[0, -0.74, 0.18]}>
          <planeGeometry args={[4.4, 0.82]} />
          <meshBasicMaterial
            ref={subtitleMatRef}
            map={subtitleTex}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  );
}

/**
 * Full-screen cinematic 3D brand intro shown automatically once when the site loads:
 * macro oblique flyby over dark brushed-metal + red-bevel extruded MIVAAN letters ->
 * pull-back lock on MIVAAN DIGITAL SOLUTION with a red radial backlight flare ->
 * clean dissolve into the landing page Hero.
 */
export function BrandIntroOverlay() {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [visible, setVisible] = useState(() => !introCompletedThisLoad);
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);

  const dismiss = () => {
    if (exiting || !visible) return;
    introCompletedThisLoad = true;
    setExiting(true);
  };

  useEffect(() => {
    setMounted(true);
    if (!visible) return;
    if (prefersReducedMotion) {
      introCompletedThisLoad = true;
      setVisible(false);
      return;
    }

    const safetyTimer = window.setTimeout(() => dismiss(), 4200);
    return () => window.clearTimeout(safetyTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, prefersReducedMotion]);

  useEffect(() => {
    if (!exiting) return;
    const unmountTimer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(unmountTimer);
  }, [exiting]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="MIVAAN Digital Solutions intro"
      onClick={dismiss}
      onWheel={dismiss}
      className={`fixed inset-0 z-[100] cursor-pointer overflow-hidden bg-[#030304] transition-opacity duration-[600ms] ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {mounted && (
        <Canvas
          dpr={isLowTier ? 1 : [1, 1.35]}
          camera={{ position: [-1.72, 0.38, 1.38], fov: 40, near: 0.05, far: 40 }}
          gl={{
            antialias: !isLowTier,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <IntroWordmarkScene lowDetail={isMobile || isLowTier} onDone={dismiss} />
          </Suspense>
        </Canvas>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="absolute bottom-7 right-7 z-10 rounded-full border border-white/20 bg-black/65 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/75 transition hover:border-[#E30613] hover:text-white"
      >
        Skip Intro
      </button>
    </div>
  );
}
