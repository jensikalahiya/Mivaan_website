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
import { useCachedFBX } from "@/lib/modelCache";
import { BRAND_HEX } from "@/styles/theme";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";

class ContactStageErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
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
 * Generates an extruded rounded-rectangle BufferGeometry centered at the origin.
 */
function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = 0.001,
): THREE.ExtrudeGeometry {
  const hw = width / 2 - radius;
  const hh = height / 2 - radius;
  const shape = new THREE.Shape();

  shape.moveTo(-hw, -height / 2);
  shape.lineTo(hw, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -hh);
  shape.lineTo(width / 2, hh);
  shape.quadraticCurveTo(width / 2, height / 2, hw, height / 2);
  shape.lineTo(-hw, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, hh);
  shape.lineTo(-width / 2, -hh);
  shape.quadraticCurveTo(-width / 2, -height / 2, -hw, -height / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Generates a crisp rounded-corner CanvasTexture for the active smartphone call display.
 */
function createPhoneScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#141419");
    grad.addColorStop(0.55, "#0B0B0F");
    grad.addColorStop(1, "#1D070A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dynamic island pill
    ctx.fillStyle = "#040406";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 34, 18, 68, 18, 9);
    ctx.fill();

    // Glowing red MIVAAN avatar ring
    ctx.beginPath();
    ctx.arc(w / 2, 150, 44, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(227, 6, 19, 0.22)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#E30613";
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 34px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M", w / 2, 152);

    ctx.font = "700 22px Inter, sans-serif";
    ctx.fillText("MIVAAN", w / 2, 224);

    ctx.fillStyle = "#F9232F";
    ctx.font = "600 14px Inter, sans-serif";
    ctx.fillText("ACTIVE CALL", w / 2, 252);

    // Subtle audio waveform bars
    const bars = [14, 28, 42, 24, 48, 32, 18];
    bars.forEach((bh, idx) => {
      const bx = w / 2 - ((bars.length - 1) * 14) / 2 + idx * 14 - 3;
      ctx.fillStyle = idx % 2 === 0 ? "#E30613" : "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(bx, 315 - bh / 2, 6, bh, 3);
      ctx.fill();
    });

    // End call pill button
    ctx.fillStyle = "#E30613";
    ctx.beginPath();
    ctx.arc(w / 2, 430, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial crimson-and-shadow pedestal glow texture to anchor the character cleanly.
 */
function createFloorGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, "rgba(227, 6, 19, 0.34)");
    grad.addColorStop(0.38, "rgba(227, 6, 19, 0.14)");
    grad.addColorStop(0.7, "rgba(10, 10, 14, 0.08)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Detailed 3D smartphone prop seated directly inside the character's right hand grip.
 * Screen faces +Z (toward ear); camera island and MIVAAN emblem face -Z (outward).
 */
function HandheldMobile({
  screenTexture,
  lightsOn = true,
}: {
  screenTexture: THREE.CanvasTexture;
  lightsOn?: boolean;
}) {
  const { bodyGeo, islandGeo, screenGeo } = useMemo(() => {
    const body = createRoundedBoxGeometry(0.068, 0.144, 0.0085, 0.011, 0.0012);
    const island = createRoundedBoxGeometry(0.028, 0.032, 0.0028, 0.006, 0.0006);
    const screen = new THREE.PlaneGeometry(0.061, 0.136);
    return { bodyGeo: body, islandGeo: island, screenGeo: screen };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      islandGeo.dispose();
      screenGeo.dispose();
    };
  }, [bodyGeo, islandGeo, screenGeo]);

  return (
    <group>
      {/* Anodized dark titanium smartphone chassis */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#17171C" roughness={0.28} metalness={0.78} />
      </mesh>

      {/* Active call OLED screen (+Z facing ear) */}
      <mesh geometry={screenGeo} position={[0, 0, 0.0046]}>
        <meshStandardMaterial
          map={screenTexture}
          emissiveMap={screenTexture}
          emissive="#FFFFFF"
          emissiveIntensity={lightsOn ? 0.45 : 0.95}
          roughness={0.18}
          metalness={0.05}
        />
      </mesh>

      {/* Raised rear camera island (-Z outward side) */}
      <group position={[0.015, 0.048, -0.0052]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={islandGeo}>
          <meshStandardMaterial color="#0B0B0E" roughness={0.22} metalness={0.65} />
        </mesh>

        {/* Triple camera lenses */}
        {[
          [-0.0065, 0.0075],
          [-0.0065, -0.0075],
          [0.0065, 0],
        ].map(([lx, ly], idx) => (
          <group key={idx} position={[lx, ly, 0.0018]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0048, 0.0048, 0.0016, 16]} />
              <meshStandardMaterial color="#2E2E36" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.0005]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0031, 0.0031, 0.0014, 16]} />
              <meshStandardMaterial color="#050814" roughness={0.08} metalness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Warm flash LED */}
        <mesh position={[0.0065, 0.0095, 0.0016]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.002, 0.002, 0.001, 12]} />
          <meshStandardMaterial color="#FFE6B3" emissive="#FFD280" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Subtle MIVAAN crimson ring emblem on back glass */}
      <mesh position={[0, 0.004, -0.0046]} rotation={[0, Math.PI, 0]}>
        <ringGeometry args={[0.007, 0.0095, 24]} />
        <meshStandardMaterial
          color={BRAND_HEX.red600}
          emissive={BRAND_HEX.red600}
          emissiveIntensity={0.45}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* Metallic side volume & power buttons */}
      <mesh position={[0.0346, 0.018, 0]}>
        <boxGeometry args={[0.0018, 0.018, 0.003]} />
        <meshStandardMaterial color="#383842" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[-0.0346, 0.028, 0]}>
        <boxGeometry args={[0.0018, 0.012, 0.003]} />
        <meshStandardMaterial color="#383842" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[-0.0346, 0.008, 0]}>
        <boxGeometry args={[0.0018, 0.012, 0.003]} />
        <meshStandardMaterial color="#383842" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * Expanding acoustic signal rings pulsing gently outward from the smartphone call.
 */
function SignalPulseRings({
  reducedMotion,
  boostRef,
}: {
  reducedMotion: boolean;
  boostRef: React.MutableRefObject<number>;
}) {
  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);
  const matRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (boostRef.current > 0) {
      boostRef.current = Math.max(0, boostRef.current - dt * 1.4);
    }

    const t = state.clock.elapsedTime;
    const speed = 0.52 + boostRef.current * 0.65;

    for (let i = 0; i < 3; i++) {
      const mesh = ringRefs.current[i];
      const mat = matRefs.current[i];
      if (!mesh || !mat) continue;

      if (reducedMotion) {
        mesh.scale.setScalar(1 + i * 0.45);
        mat.opacity = 0.28 - i * 0.08;
        continue;
      }

      const phase = (t * speed + i / 3) % 1;
      const scale = 0.55 + phase * (1.85 + boostRef.current * 0.55);
      mesh.scale.setScalar(scale);
      mat.opacity = Math.sin(phase * Math.PI) * (0.48 + boostRef.current * 0.25);
    }
  });

  return (
    <group position={[0.01, 0.035, -0.024]} rotation={[0, -0.35, 0]}>
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ringRefs.current[idx] = el;
          }}
        >
          <ringGeometry args={[0.042, 0.0465, 36]} />
          <meshBasicMaterial
            ref={(el) => {
              matRefs.current[idx] = el;
            }}
            color={BRAND_HEX.red600}
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Floating atmospheric studio motes surrounding the character for hero depth.
 */
function AmbientSignalMotes({
  lowDetail,
  reducedMotion,
}: {
  lowDetail: boolean;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const count = lowDetail ? 16 : 30;

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.46 + (i % 5) * 0.14;
      const x = Math.cos(angle) * radius;
      const y = -0.75 + ((i * 0.37) % 1.68);
      const z = Math.sin(angle) * 0.35 - 0.15;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, basePositions: base };
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const bz = basePositions[i * 3 + 2];
      attr.setXYZ(
        i,
        bx + Math.sin(t * 0.7 + i) * 0.04,
        by + Math.cos(t * 0.55 + i * 1.3) * 0.06,
        bz + Math.sin(t * 0.45 + i * 0.8) * 0.03,
      );
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = Math.sin(t * 0.18) * 0.12;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={BRAND_HEX.red600}
        size={0.022}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Loads /assets/models/contact.fbx, styles her with MIVAAN outfit materials,
 * and attaches the 3D smartphone + signal rings seamlessly to Random_Agent_ModelRightHand.
 */
function ContactPhoneCharacter({
  reducedMotion,
  lowDetail,
  pointerRef,
  pulseSeq,
  lightsOn,
  onReady,
}: {
  reducedMotion: boolean;
  lowDetail: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  pulseSeq: number;
  lightsOn: boolean;
  onReady?: () => void;
}) {
  const fbxRaw = useCachedFBX("/assets/models/contact.fbx");
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const phoneAnchorRef = useRef<THREE.Group | null>(null);
  const rightHandBoneRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const boostRef = useRef(0);

  const characterScene = useMemo(() => cloneSkinned(fbxRaw), [fbxRaw]);
  const screenTexture = useMemo(() => createPhoneScreenTexture(), []);
  const floorGlowTexture = useMemo(() => createFloorGlowTexture(), []);

  useEffect(() => {
    if (pulseSeq > 0) {
      boostRef.current = 1;
    }
  }, [pulseSeq]);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
      floorGlowTexture.dispose();
    };
  }, [screenTexture, floorGlowTexture]);

  useLayoutEffect(() => {
    characterScene.scale.setScalar(1.72 / 174.44);
    characterScene.position.set(0, 0, 0);
    characterScene.rotation.set(0, 0, 0);
    characterScene.updateMatrixWorld(true);

    const disposeOutfit = applyCharacterOutfitMaterials(characterScene, BRAND_HEX.red800);

    characterScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.frustumCulled = false;
      }
      if (obj.name === "Random_Agent_ModelRightHand") {
        rightHandBoneRef.current = obj;
      }
    });

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const clip = fbxRaw.animations?.find((a) => a.duration > 0.1) ?? fbxRaw.animations?.[0];

    if (clip) {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
      // Start at 2.8s so she immediately raises the phone to her ear on arrival
      mixer.setTime(reducedMotion ? 9.0 : 2.8);
      mixer.update(0);
      if (reducedMotion) {
        action.paused = true;
      }
    }
    onReadyRef.current?.();

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      rightHandBoneRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, fbxRaw, reducedMotion]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const invRootQuat = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    if (rootGroupRef.current) {
      const targetYaw = 0.24 + pointerRef.current.x * 0.24;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetYaw,
        dt * 4,
      );
      rootGroupRef.current.updateMatrixWorld(true);
      rootGroupRef.current.getWorldQuaternion(invRootQuat).invert();
    }

    const rightHand = rightHandBoneRef.current;
    if (rightHand && phoneAnchorRef.current && rootGroupRef.current) {
      rightHand.getWorldPosition(tmpPos);
      rootGroupRef.current.worldToLocal(tmpPos);
      rightHand.getWorldQuaternion(tmpQuat);
      phoneAnchorRef.current.position.copy(tmpPos);
      phoneAnchorRef.current.quaternion.copy(invRootQuat).multiply(tmpQuat);
    }

    const camY = 0.1 + pointerRef.current.y * 0.05;
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, dt * 4);
    state.camera.lookAt(0.02, 0.03, 0);
  });

  return (
    <group>
      {/* Grounded radial studio glow & shadow ring under her feet */}
      <mesh position={[0, -0.885, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.78, 48]} />
        <meshBasicMaterial map={floorGlowTexture} transparent opacity={0.9} depthWrite={false} />
      </mesh>

      <AmbientSignalMotes lowDetail={lowDetail} reducedMotion={reducedMotion} />

      <group ref={rootGroupRef} position={[0, -0.88, 0]} rotation={[0, 0.24, 0]}>
        <primitive object={characterScene} />

        <group ref={phoneAnchorRef}>
          <group position={[0.012, 0.102, 0.04]} rotation={[-0.06, 0.16, 0]}>
            <HandheldMobile screenTexture={screenTexture} lightsOn={lightsOn} />
            <SignalPulseRings reducedMotion={reducedMotion} boostRef={boostRef} />
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Transparent, frameless 3D canvas rendering contact.fbx on a live call with
 * a custom smartphone seated in her right hand and pulsing signal aura.
 */
export default function ContactPhoneStage({
  active = true,
  pulseSignal = 0,
  lightsOn = true,
  onCharacterClick,
  className = "relative h-[420px] w-full sm:h-[500px] lg:h-[620px]",
}: {
  active?: boolean;
  pulseSignal?: number;
  lightsOn?: boolean;
  onCharacterClick?: () => void;
  className?: string;
}) {
  const { isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);
  const [ready, setReady] = useState(false);
  const [clickPulse, setClickPulse] = useState(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <ContactStageErrorBoundary>
      <div
        onClick={() => {
          setClickPulse((n) => n + 1);
          onCharacterClick?.();
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "touch") return;
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          pointerRef.current.x = 0;
          pointerRef.current.y = 0;
        }}
        title="Click to start brief or ping signal"
        className={`cursor-pointer ${className}`}
      >
        {!ready && (
          <StageLoader
            label="Loading 3D studio"
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}
        <Canvas
          dpr={isLowTier ? 1 : [1, 1.35]}
          frameloop={hiddenTab || !active ? "never" : prefersReducedMotion ? "demand" : "always"}
          camera={{ position: [0.02, 0.1, 3.48], fov: 40, near: 0.1, far: 30 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight
            intensity={lightsOn ? 0.95 : 0.44}
            color={lightsOn ? "#FFFFFF" : "#DCD4E4"}
          />
          <directionalLight
            position={[2.5, 5, 4]}
            intensity={lightsOn ? 2.05 : 1.15}
            color={lightsOn ? "#FFF9F2" : "#FFDFC8"}
          />
          <pointLight
            position={[-2, 2, 2]}
            intensity={lightsOn ? 2.0 : 3.4}
            distance={10}
            color={BRAND_HEX.red600}
          />
          <Environment resolution={64} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={lightsOn ? 2.2 : 1.1}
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
            <ContactPhoneCharacter
              reducedMotion={prefersReducedMotion}
              lowDetail={isLowTier}
              pointerRef={pointerRef}
              pulseSeq={pulseSignal + clickPulse}
              lightsOn={lightsOn}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </ContactStageErrorBoundary>
  );
}
