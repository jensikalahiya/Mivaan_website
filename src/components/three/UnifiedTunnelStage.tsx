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
import { BRAND_HEX, getScenePalette, MOTION_CONFIG } from "@/styles/theme";
import { applyCharacterOutfitMaterials } from "@/utils/fbxOutfit";
import { sceneState } from "@/utils/sceneState";
// Temporarily hidden:
// import { HeroRibbon } from "./HeroRibbon";
// import { OrganicCore } from "./OrganicCore";
// import { ParticleCloud } from "./ParticleCloud";

export interface UnifiedTunnelState {
  /** Normalized scroll progress across the entire 4-layer tunnel [0..1] */
  progress: number;
  pointerX: number;
  pointerY: number;
  burst: number;
  /** Shared world position of Layer 0 laptop screen center (updated without allocations) */
  screenWorldX: number;
  screenWorldY: number;
  screenWorldZ: number;
  /** Current stand-up arc from Clap sequence for subtle camera lift */
  clapStandArc: number;
}

class TunnelWebGLErrorBoundary extends Component<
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

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.52)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.18)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createManifestoScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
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

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 24, w * 0.5, h * 0.42, 430);
    glow.addColorStop(0, "rgba(227, 6, 19, 0.52)");
    glow.addColorStop(0.55, "rgba(152, 4, 13, 0.2)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 128; x < w; x += 192) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillRect(72, 112, 52, 3);

    ctx.fillStyle = "#D8D8D8";
    ctx.font = "700 15px Inter, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("OUR PHILOSOPHY", 138, 113);

    ctx.textAlign = "right";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "italic 400 60px Georgia, serif";
    ctx.fillText("Manifesto", w - 72, 118);

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillRect(72, 216, 4, 224);

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "italic 400 27px Georgia, serif";
    [
      "We don't do advertising. We identify a goal,",
      "sort through the possibilities and find ways.",
      "With heart and mind, we see the people behind",
      "the audience, form messages and pour them",
      "into stories and experiences.",
    ].forEach((line, idx) => {
      ctx.fillText(line, 102, 244 + idx * 43);
    });

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(72, 520, w - 144, 38);
    ctx.fillStyle = BRAND_HEX.red400;
    ctx.font = "700 12px Inter, sans-serif";
    ctx.fillText(
      "MIVAAN DIGITAL SOLUTIONS  //  STRATEGY · CREATIVE · CAMPAIGNS · WEB",
      94,
      540,
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

function createDeskMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#09090B";
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.45, 315);
    glow.addColorStop(0, "rgba(227, 6, 19, 0.48)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#141418";
    ctx.fillRect(27, 27, 195, h - 54);
    ctx.strokeStyle = "rgba(227, 6, 19, 0.5)";
    ctx.strokeRect(27, 27, 195, h - 54);

    ctx.fillStyle = BRAND_HEX.red600;
    ctx.font = "700 14px Inter, sans-serif";
    ctx.fillText("MIVAAN STUDIO", 44, 58);

    ctx.fillStyle = "#B3B3B3";
    ctx.font = "500 11px Inter, sans-serif";
    ["01 · Strategy", "02 · Funnels", "03 · Creative", "04 · Web Builds"].forEach(
      (item, idx) => {
        ctx.fillText(item, 44, 98 + idx * 32);
      },
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 36px Inter, sans-serif";
    ctx.fillText("SYSTEMS THAT", 255, 158);
    ctx.fillStyle = BRAND_HEX.red600;
    ctx.fillText("CONVERT.", 255, 201);

    ctx.strokeStyle = BRAND_HEX.red600;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(255, 330);
    ctx.lineTo(360, 308);
    ctx.lineTo(465, 274);
    ctx.lineTo(570, 236);
    ctx.lineTo(690, 176);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Layer 0 Rig: holding.fbx carrying laptop.glb on Random_Agent_ModelLeftHandMiddle1,
 * lifting laptop to screen center on scroll and fading cleanly once camera enters screen.
 */
function Layer0HeroLaptop({
  tunnelRef,
  lowDetail,
  reducedMotion,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  lowDetail: boolean;
  reducedMotion: boolean;
}) {
  const holdingRaw = useLoader(FBXLoader, "/assets/models/holding.fbx");
  const laptopGltf = useGLTF("/assets/models/laptop.glb");

  const rootRef = useRef<THREE.Group | null>(null);
  const holderGroupRef = useRef<THREE.Group | null>(null);
  const laptopRef = useRef<THREE.Group | null>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const leftHandBoneRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  const tmpHandWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpCenterPos = useMemo(() => new THREE.Vector3(0, -0.72, 0), []);
  const tmpLaptopPos = useMemo(() => new THREE.Vector3(), []);
  const tmpScreenWorld = useMemo(() => new THREE.Vector3(), []);

  const characterScene = useMemo(() => cloneSkinned(holdingRaw), [holdingRaw]);
  const laptopScene = useMemo(() => laptopGltf.scene.clone(true), [laptopGltf.scene]);
  const screenTexture = useMemo(() => createManifestoScreenTexture(), []);

  useEffect(() => () => screenTexture.dispose(), [screenTexture]);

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
      if (reducedMotion) action.paused = true;
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, holdingRaw, reducedMotion]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const masterP = tunnelRef.current.progress;
    const active = masterP <= 0.235;
    root.visible = active;
    if (!active) return;

    const dt = Math.min(delta, 0.05);
    const localP = clamp01(masterP / 0.22);
    const { pointerX, pointerY } = tunnelRef.current;

    if (mixerRef.current && !reducedMotion && localP < 0.52) {
      mixerRef.current.update(dt);
    }

    const glideT = THREE.MathUtils.smoothstep(localP, 0.06, 0.5);
    const exitT = THREE.MathUtils.smoothstep(localP, 0.14, 0.46);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const compactView = aspect < 0.95;
    const tanHalfFov42 = Math.tan(THREE.MathUtils.degToRad(21));
    const camZ0 = Math.max(4.45, 1.12 / (tanHalfFov42 * Math.max(0.4, aspect)));
    const halfW = camZ0 * tanHalfFov42 * aspect;

    if (holderGroupRef.current) {
      const holderX = compactView
        ? Math.min(halfW * 0.44, Math.max(0.32, halfW - 0.58))
        : Math.min(halfW * 0.68, Math.max(1.45, halfW - 0.65));
      const baseHolderY = compactView ? -1.55 : -1.36;
      const holderY = THREE.MathUtils.lerp(baseHolderY, baseHolderY - 1.75, exitT);
      const holderRotY = -0.44 + pointerX * 0.08 * (1 - exitT);

      holderGroupRef.current.position.set(holderX, holderY, 0.05);
      holderGroupRef.current.rotation.y = holderRotY;
      holderGroupRef.current.visible = localP < 0.56;
      if (holderGroupRef.current.visible) {
        holderGroupRef.current.updateMatrixWorld(true);
      }
    }

    if (laptopRef.current) {
      if (leftHandBoneRef.current && holderGroupRef.current?.visible) {
        leftHandBoneRef.current.getWorldPosition(tmpHandWorld);
        tmpHandWorld.x += 0.04;
        tmpHandWorld.y += 0.01;
        tmpHandWorld.z += 0.14;
      } else {
        tmpHandWorld.set(compactView ? 0.55 : 1.75, -0.05, 0.45);
      }

      const handScale = compactView ? 1.05 : 1.32;
      const centerScale = compactView ? Math.min(5.6, Math.max(3.6, aspect * 8.5)) : 6.9;

      tmpLaptopPos.lerpVectors(tmpHandWorld, tmpCenterPos, glideT);
      const targetScale = THREE.MathUtils.lerp(handScale, centerScale, glideT);
      const parallaxFade = 1 - THREE.MathUtils.smoothstep(localP, 0.45, 0.78);
      const targetRotY =
        THREE.MathUtils.lerp(-0.42, 0, glideT) + pointerX * 0.1 * parallaxFade;
      const targetRotX =
        THREE.MathUtils.lerp(0.06, 0, glideT) - pointerY * 0.05 * parallaxFade;

      laptopRef.current.position.copy(tmpLaptopPos);
      laptopRef.current.scale.setScalar(targetScale);
      laptopRef.current.rotation.set(targetRotX, targetRotY, 0);
      laptopRef.current.updateMatrixWorld(true);

      if (screenMatRef.current) {
        const screenFadeOut = 1 - THREE.MathUtils.smoothstep(localP, 0.85, 1);
        screenMatRef.current.opacity = screenFadeOut;
        screenMatRef.current.emissiveIntensity =
          THREE.MathUtils.lerp(0.38, 1.38, glideT) * screenFadeOut;
      }

      tmpScreenWorld
        .set(0, 0.127, -0.1055)
        .applyMatrix4(laptopRef.current.matrixWorld);
      tunnelRef.current.screenWorldX = tmpScreenWorld.x;
      tunnelRef.current.screenWorldY = tmpScreenWorld.y;
      tunnelRef.current.screenWorldZ = tmpScreenWorld.z;
    }
  });

  return (
    <group ref={rootRef}>
      <group
        ref={holderGroupRef}
        position={[lowDetail ? 1.0 : 2.32, lowDetail ? -1.48 : -1.36, 0.05]}
        rotation={[0, -0.44, 0]}
      >
        <primitive object={characterScene} />
      </group>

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
            transparent
            opacity={1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Layer 1 Thinking Character positioned in the Manifesto bottom-right column.
 */
function Layer1ThinkingCharacter({
  tunnelRef,
  lowDetail: _lowDetail,
  reducedMotion,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  lowDetail: boolean;
  reducedMotion: boolean;
}) {
  const { size } = useThree();
  const fbxRaw = useLoader(FBXLoader, "/assets/models/thinking.fbx");
  const rootRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<THREE.Group | null>(null);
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

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const p = tunnelRef.current.progress;
    const active = p >= 0.255 && p <= 0.495;
    root.visible = active;
    if (!active) return;

    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && !reducedMotion) {
      mixerRef.current.update(dt);
    }

    if (rigRef.current) {
      const aspect = size.width / Math.max(1, size.height);
      const compactView = aspect < 1.1;
      rigRef.current.position.set(
        compactView ? Math.max(0.24, 0.45 * aspect) : Math.min(1.65, 1.45 * (aspect / 1.6)),
        compactView ? -1.35 : -1.16,
        0.55,
      );
      const targetYaw = -0.34 + tunnelRef.current.pointerX * 0.18;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetYaw,
        dt * 4,
      );
      const scaleIn = THREE.MathUtils.smoothstep(p, 0.26, 0.32);
      const scaleOut = 1 - THREE.MathUtils.smoothstep(p, 0.435, 0.495);
      rigRef.current.scale.setScalar((compactView ? 0.72 : 0.92) * scaleIn * scaleOut);
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <group
        ref={rigRef}
        position={[1.55, -1.16, 0.55]}
        rotation={[0, -0.34, 0]}
      >
        <primitive object={characterScene} />
      </group>
    </group>
  );
}

/**
 * Layer 2 Rig: push.fbx synced smoothly to workstation desk edges without shadows.
 */
function Layer2PushDesk({
  tunnelRef,
  lowDetail: _lowDetail,
  shadowTexture,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  lowDetail: boolean;
  shadowTexture: THREE.CanvasTexture;
}) {
  const { size } = useThree();
  const fbxRaw = useLoader(FBXLoader, "/assets/models/push.fbx");
  const monitorTexture = useMemo(() => createDeskMonitorTexture(), []);

  const rootRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<THREE.Group | null>(null);
  const deskRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const handBonesRef = useRef<{
    left: THREE.Object3D | null;
    right: THREE.Object3D | null;
  }>({ left: null, right: null });
  const clipDurationRef = useRef(2.6);
  const currentTimeRef = useRef(0);
  const smoothPRef = useRef(0);

  const tmpVecL = useMemo(() => new THREE.Vector3(), []);
  const tmpVecR = useMemo(() => new THREE.Vector3(), []);
  const characterScene = useMemo(() => {
    const cloned = cloneSkinned(fbxRaw);
    // Normalize in standalone local space before React mounts under rigRef/rootRef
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
  }, [fbxRaw]);

  useEffect(() => () => monitorTexture.dispose(), [monitorTexture]);

  useLayoutEffect(() => {
    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

    let leftPalm: THREE.Object3D | null = null;
    let rightPalm: THREE.Object3D | null = null;
    let leftWrist: THREE.Object3D | null = null;
    let rightWrist: THREE.Object3D | null = null;
    characterScene.traverse((obj) => {
      if (/lefthandmiddle1$/i.test(obj.name)) leftPalm = obj;
      if (/righthandmiddle1$/i.test(obj.name)) rightPalm = obj;
      if (/lefthand$/i.test(obj.name)) leftWrist = obj;
      if (/righthand$/i.test(obj.name)) rightWrist = obj;
    });
    handBonesRef.current = {
      left: leftPalm ?? leftWrist,
      right: rightPalm ?? rightWrist,
    };

    const mixer = new THREE.AnimationMixer(characterScene);
    mixerRef.current = mixer;
    const clip = fbxRaw.animations?.[0];
    if (clip) {
      clipDurationRef.current = Math.max(0.2, clip.duration);
      const action = mixer.clipAction(clip);
      action.play();
      mixer.setTime(0);
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      disposeOutfit();
    };
  }, [characterScene, fbxRaw]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const masterP = tunnelRef.current.progress;
    const active = masterP >= 0.515 && masterP <= 0.755;
    root.visible = active;
    if (!active) return;

    const enterScale = THREE.MathUtils.smoothstep(masterP, 0.515, 0.555);
    const exitScale = 1 - THREE.MathUtils.smoothstep(masterP, 0.71, 0.755);
    root.scale.setScalar(Math.max(0.02, enterScale * exitScale));

    const dt = Math.min(delta, 0.05);
    const targetP = clamp01((masterP - 0.535) / 0.175);
    smoothPRef.current = THREE.MathUtils.lerp(
      smoothPRef.current,
      targetP,
      Math.min(1, dt * 10),
    );
    const p = smoothPRef.current;

    if (mixerRef.current) {
      const desiredTime = p * clipDurationRef.current * 0.7;
      currentTimeRef.current = THREE.MathUtils.lerp(
        currentTimeRef.current,
        desiredTime,
        Math.min(1, dt * 12),
      );
      mixerRef.current.setTime(currentTimeRef.current);
    }

    const aspect = size.width / Math.max(1, size.height);
    const wideFactor = clamp01((aspect - 0.65) / 0.85);

    if (rigRef.current) {
      const startX = THREE.MathUtils.lerp(-1.25, -1.72, wideFactor);
      const endX = THREE.MathUtils.lerp(-1.12, -0.92, wideFactor);
      rigRef.current.position.x = THREE.MathUtils.lerp(startX, endX, p);
    }

    // Flush root + rig world matrices before reading palm bones so hands & desk stay locked at any scale/aspect
    root.updateMatrixWorld(true);

    if (deskRef.current) {
      const { left, right } = handBonesRef.current;
      let palmX = (rigRef.current?.position.x ?? -1.2) + 0.85;
      if (left && right) {
        left.getWorldPosition(tmpVecL);
        right.getWorldPosition(tmpVecR);
        root.worldToLocal(tmpVecL);
        root.worldToLocal(tmpVecR);
        palmX = Math.max(tmpVecL.x, tmpVecR.x);
      }
      // Desk half-width is 0.75; +0.76 seats the left edge flush against Middle1 palms while fingertips grip the rim
      deskRef.current.position.x = palmX + 0.76;
      deskRef.current.updateMatrixWorld(true);
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.92, 0]} visible={false}>
      <group ref={rigRef} position={[-1.78, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <primitive object={characterScene} />
      </group>

      <group ref={deskRef} position={[-0.35, 0, 0]}>
        {[-0.66, 0.66].map((lx) => (
          <group key={lx} position={[lx, 0.495, 0]}>
            <mesh>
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
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[1.5, 0.06, 0.86]} />
            <meshStandardMaterial color="#18181B" roughness={0.32} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.95, 0.432]}>
            <boxGeometry args={[1.48, 0.018, 0.01]} />
            <meshStandardMaterial
              color={BRAND_HEX.red600}
              emissive={BRAND_HEX.red600}
              emissiveIntensity={1.6}
            />
          </mesh>
          <group position={[0.04, 0.98, -0.18]}>
            <mesh position={[0, 0.14, -0.05]}>
              <boxGeometry args={[0.07, 0.28, 0.04]} />
              <meshStandardMaterial color="#111114" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.01, -0.01]}>
              <boxGeometry args={[0.28, 0.02, 0.18]} />
              <meshStandardMaterial color="#18181B" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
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
          <mesh position={[-0.08, 0.99, 0.17]}>
            <boxGeometry args={[0.42, 0.02, 0.15]} />
            <meshStandardMaterial color="#202024" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0.24, 0.99, 0.17]}>
            <boxGeometry args={[0.07, 0.022, 0.11]} />
            <meshStandardMaterial color="#202024" metalness={0.5} roughness={0.3} />
          </mesh>
          <group position={[0.56, 1.19, -0.08]}>
            <mesh>
              <boxGeometry args={[0.24, 0.42, 0.42]} />
              <meshStandardMaterial color="#111114" metalness={0.82} roughness={0.2} />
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

      {/* Lightweight baked contact shadow beneath desk & character */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.3, 0.004, 0]}>
        <planeGeometry args={[6.4, 2.8]} />
        <meshBasicMaterial map={shadowTexture} transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Layer 3 Rig: clap.fbx + optimized office_chair.glb auto-triggered on Layer 3 entry.
 */
function Layer3ClapChair({
  tunnelRef,
  triggered,
  playCount,
  lowDetail: _lowDetail,
  onBeatChange,
  shadowTexture,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  triggered: boolean;
  playCount: number;
  lowDetail: boolean;
  onBeatChange: (beat: 0 | 1 | 2) => void;
  shadowTexture: THREE.CanvasTexture;
}) {
  const { size } = useThree();
  const fbxRaw = useLoader(FBXLoader, "/assets/models/clap.fbx");
  const chairGltf = useGLTF("/assets/models/office_chair.glb");

  const rootRef = useRef<THREE.Group | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const clipDurationRef = useRef(4.63);
  const lastBeatRef = useRef<0 | 1 | 2>(0);

  const characterScene = useMemo(() => {
    const cloned = cloneSkinned(fbxRaw);
    // Normalize in standalone local space before React mounts under rootRef
    cloned.scale.setScalar(1.72 / 174.44);
    cloned.position.set(0, 0, 0);
    cloned.rotation.set(0, 0, 0);
    cloned.updateMatrixWorld(true);

    const charBox = new THREE.Box3().setFromObject(cloned);
    cloned.position.set(0, -charBox.min.y, 0);
    cloned.updateMatrixWorld(true);
    return cloned;
  }, [fbxRaw]);

  const chairScene = useMemo(() => {
    const cloned = chairGltf.scene.clone(true);
    // Normalize & center in standalone local space before React mounts under rootRef
    cloned.scale.setScalar(1);
    cloned.position.set(0, 0, 0);
    cloned.rotation.set(0, 0, 0);
    cloned.updateMatrixWorld(true);

    const rawChairBox = new THREE.Box3().setFromObject(cloned);
    const chairHeight = Math.max(rawChairBox.getSize(new THREE.Vector3()).y, 0.001);
    cloned.scale.setScalar(1.24 / chairHeight);
    cloned.updateMatrixWorld(true);

    const scaledChairBox = new THREE.Box3().setFromObject(cloned);
    const chairCenter = scaledChairBox.getCenter(new THREE.Vector3());
    // Center the seat/back symmetrically between armrests (-0.026m) and snug backrest behind seated spine (+0.02m)
    cloned.position.set(-chairCenter.x - 0.026, -scaledChairBox.min.y, 0.02);
    cloned.updateMatrixWorld(true);
    return cloned;
  }, [chairGltf.scene]);

  useLayoutEffect(() => {
    const disposeOutfit = applyCharacterOutfitMaterials(
      characterScene,
      BRAND_HEX.red800,
    );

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
    const root = rootRef.current;
    if (!root) return;

    const masterP = tunnelRef.current.progress;
    const active = masterP >= 0.77;
    root.visible = active;
    if (!active) return;

    const enterScale = THREE.MathUtils.smoothstep(masterP, 0.77, 0.81);
    root.scale.setScalar(Math.max(0.02, enterScale));

    const dt = Math.min(delta, 0.05);
    if (mixerRef.current && triggered) {
      mixerRef.current.update(dt);
    }

    const duration = clipDurationRef.current;
    const elapsed = actionRef.current ? actionRef.current.time : 0;
    const p = clamp01(elapsed / duration);

    const nextBeat: 0 | 1 | 2 = p < 0.16 ? 0 : p < 0.72 ? 1 : 2;
    if (nextBeat !== lastBeatRef.current) {
      lastBeatRef.current = nextBeat;
      onBeatChange(nextBeat);
    }

    const { pointerX, burst } = tunnelRef.current;
    const aspect = size.width / Math.max(1, size.height);
    const desktopSplit = clamp01((aspect - 0.9) / 0.5);
    root.position.set(
      THREE.MathUtils.lerp(0, 0.45, desktopSplit),
      THREE.MathUtils.lerp(-0.82, -0.9, desktopSplit),
      0,
    );
    const baseYaw = THREE.MathUtils.lerp(-0.22, -0.34, desktopSplit);
    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      baseYaw + pointerX * 0.18,
      dt * 4,
    );

    if (haloRef.current) {
      const clapEnergy = Math.sin(clamp01((p - 0.15) / 0.65) * Math.PI);
      const scale =
        1 +
        clapEnergy * 0.16 +
        burst * 0.18 +
        Math.sin(state.clock.elapsedTime * 3) * 0.02;
      haloRef.current.scale.setScalar(scale);
    }

    tunnelRef.current.clapStandArc = Math.sin(clamp01((p - 0.12) / 0.72) * Math.PI);
  });

  return (
    <group ref={rootRef} position={[0.45, -0.9, 0]} visible={false}>
      <primitive object={chairScene} />
      <primitive object={characterScene} />

      <mesh
        ref={haloRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.008, 0.12]}
      >
        <ringGeometry args={[0.92, 1.05, 48]} />
        <meshStandardMaterial
          color={BRAND_HEX.red600}
          emissive={BRAND_HEX.red600}
          emissiveIntensity={1.4}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial map={shadowTexture} transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Single Unified Camera & Lighting Rig driving one continuous spatial trajectory
 * from Layer 0 -> Layer 1 -> Layer 2 -> Layer 3 with zero heap allocations.
 */
function UnifiedCameraController({
  tunnelRef,
  lowDetail: _lowDetail,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  lowDetail: boolean;
}) {
  const { camera, size } = useThree();
  const smoothP = useRef(0);

  const camStart = useMemo(() => new THREE.Vector3(), []);
  const camFront = useMemo(() => new THREE.Vector3(), []);
  const camInside = useMemo(() => new THREE.Vector3(), []);
  const camL0 = useMemo(() => new THREE.Vector3(), []);
  const camL1 = useMemo(() => new THREE.Vector3(), []);
  const camL2 = useMemo(() => new THREE.Vector3(), []);
  const camL3 = useMemo(() => new THREE.Vector3(), []);
  const camTarget = useMemo(() => new THREE.Vector3(), []);

  const lookStart = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const lookScreen = useMemo(() => new THREE.Vector3(), []);
  const lookL0 = useMemo(() => new THREE.Vector3(), []);
  const lookL1 = useMemo(() => new THREE.Vector3(0, 0, -0.8), []);
  const lookL2 = useMemo(() => new THREE.Vector3(0.05, 0.15, 0), []);
  const lookL3 = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (sceneState.burstEnergy > 0.001) {
      sceneState.burstEnergy = Math.max(
        0,
        sceneState.burstEnergy - dt * MOTION_CONFIG.burstDecayRate,
      );
    } else {
      sceneState.burstEnergy = 0;
    }

    if (tunnelRef.current.burst > 0.001) {
      tunnelRef.current.burst = Math.max(0, tunnelRef.current.burst - dt * 1.8);
    }

    const rawP = clamp01(tunnelRef.current.progress);
    smoothP.current = THREE.MathUtils.lerp(
      smoothP.current,
      rawP,
      Math.min(1, dt * 20),
    );
    const p = smoothP.current;
    const { pointerX, pointerY, screenWorldX, screenWorldY, screenWorldZ, clapStandArc } =
      tunnelRef.current;

    const aspect = size.width / Math.max(1, size.height);
    const tanHalfFov42 = Math.tan(THREE.MathUtils.degToRad(21));

    // Layer 0 camera curve (pull back on portrait/narrow screens so character + laptop never clip)
    const camZ0 = Math.max(4.45, 1.12 / (tanHalfFov42 * Math.max(0.4, aspect)));
    const localP0 = clamp01(p / 0.22);
    const alignBlend = THREE.MathUtils.smoothstep(localP0, 0.26, 0.58);
    const diveT = THREE.MathUtils.smoothstep(localP0, 0.5, 0.92);
    camStart.set(pointerX * 0.14, 0.04 + pointerY * 0.08, camZ0);
    camFront.set(screenWorldX, screenWorldY + 0.01, screenWorldZ + 2.2);
    camInside.set(screenWorldX, screenWorldY, screenWorldZ + 0.16);
    camL0.lerpVectors(camStart, camFront, alignBlend).lerp(camInside, diveT);
    lookScreen.set(screenWorldX, screenWorldY, screenWorldZ);
    lookL0.lerpVectors(lookStart, lookScreen, alignBlend);

    // Layer 1 Manifesto camera
    const sp = sceneState.scrollProgress;
    camL1.set(
      pointerX * 0.32 + Math.sin(sp * Math.PI) * 0.34,
      pointerY * 0.22 - sp * 0.2,
      6.0 - Math.sin(sp * Math.PI * 1.3) * 0.8,
    );

    // Layer 2 Push Desk camera: pull Z back smoothly on narrow/portrait displays so full character + desk fit cleanly
    const wideFactor2 = clamp01((aspect - 0.65) / 0.85);
    const requiredHalfW2 = THREE.MathUtils.lerp(1.98, 2.2, wideFactor2);
    const camZ2 = Math.max(4.45, requiredHalfW2 / (tanHalfFov42 * Math.max(0.35, aspect)));
    camL2.set(0.06 + pointerX * 0.2, 0.56 + pointerY * 0.12, camZ2);

    // Layer 3 Clap & Chair camera: center cleanly between top headline and bottom card on portrait screens
    const desktopSplit3 = clamp01((aspect - 0.9) / 0.5);
    const requiredHalfW3 = THREE.MathUtils.lerp(1.32, 1.65, desktopSplit3);
    const camZ3 = Math.max(
      THREE.MathUtils.lerp(5.2, 3.8, desktopSplit3),
      requiredHalfW3 / (tanHalfFov42 * Math.max(0.35, aspect)),
    );
    camL3.set(
      THREE.MathUtils.lerp(0, -0.55, desktopSplit3) + pointerX * 0.22,
      THREE.MathUtils.lerp(0.25, 0.28, desktopSplit3) + clapStandArc * 0.24 + pointerY * 0.14,
      camZ3,
    );
    lookL3.set(
      THREE.MathUtils.lerp(0, -0.35, desktopSplit3),
      THREE.MathUtils.lerp(-0.05, -0.05, desktopSplit3) + clapStandArc * 0.18,
      0.1,
    );

    // Continuous unified spatial camera blending across all 4 nested depths (strictly in inter-chapter gaps)
    const w01 = THREE.MathUtils.smoothstep(p, 0.21, 0.26);
    const w12 = THREE.MathUtils.smoothstep(p, 0.485, 0.525);
    const w23 = THREE.MathUtils.smoothstep(p, 0.745, 0.785);

    camTarget.lerpVectors(camL0, camL1, w01).lerp(camL2, w12).lerp(camL3, w23);
    lookTarget.lerpVectors(lookL0, lookL1, w01).lerp(lookL2, w12).lerp(lookL3, w23);

    camera.position.lerp(camTarget, Math.min(1, dt * 10));
    currentLook.lerp(lookTarget, Math.min(1, dt * 10));
    camera.lookAt(currentLook);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov =
        THREE.MathUtils.lerp(42, 34, diveT) * (1 - w01) +
        44 * w01 * (1 - w12) +
        42 * w12;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 8));
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

/**
 * Single Unified WebGL Canvas powering the entire Nested Experience Tunnel.
 * Eliminates multiple WebGL contexts, dynamic shadow passes, and mid-scroll mount hitches.
 */
export default function UnifiedTunnelStage({
  tunnelRef,
  active,
  clapTriggered,
  clapPlayCount,
  onBeatChange,
}: {
  tunnelRef: MutableRefObject<UnifiedTunnelState>;
  active: boolean;
  clapTriggered: boolean;
  clapPlayCount: number;
  onBeatChange: (beat: 0 | 1 | 2) => void;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);

  // Stagger secondary layer mounting gently after first paint so Layer 0 appears instantaneously
  // and later layers are pre-warmed cleanly on the single GPU context before scroll reaches them.
  const [mountLayer1, setMountLayer1] = useState(false);
  const [mountLayer2, setMountLayer2] = useState(false);
  const [mountLayer3, setMountLayer3] = useState(false);

  const palette = useMemo(() => getScenePalette("dark"), []);
  const shadowTexture = useMemo(() => createContactShadowTexture(), []);

  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const t1 = window.setTimeout(() => setMountLayer1(true), 120);
    const t2 = window.setTimeout(() => setMountLayer2(true), 360);
    const t3 = window.setTimeout(() => setMountLayer3(true), 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const lowDetail = isMobile || isLowTier;

  return (
    <TunnelWebGLErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
      >
        <Canvas
          dpr={lowDetail ? 1 : [1, 1.25]}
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
          <ambientLight intensity={0.82} color="#FFFFFF" />
          <directionalLight position={[4, 6, 5]} intensity={1.85} color="#FFFFFF" />
          <pointLight
            position={[-3.5, 2.2, 2.8]}
            intensity={2.6}
            distance={14}
            color={BRAND_HEX.red600}
          />
          <pointLight
            position={[3.5, 3, -2]}
            intensity={2.2}
            distance={13}
            color={palette.primaryAccent}
          />

          <Environment resolution={64} frames={1}>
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

          <UnifiedCameraController tunnelRef={tunnelRef} lowDetail={lowDetail} />

          {/* Layer 0 loads immediately for instant first paint */}
          <Suspense fallback={null}>
            <Layer0HeroLaptop
              tunnelRef={tunnelRef}
              lowDetail={lowDetail}
              reducedMotion={prefersReducedMotion}
            />
          </Suspense>

          {/* Layer 1: Manifesto 3D crimson sculptures + Thinking character */}
          {mountLayer1 && (
            <>
              {/* Temporarily hidden Manifesto 3D sculptural objects and sparkle particles
              <HeroRibbon
                palette={palette}
                reducedMotion={prefersReducedMotion}
                lowDetail={lowDetail}
              />
              <OrganicCore
                palette={palette}
                reducedMotion={prefersReducedMotion}
                lowDetail={lowDetail}
              />
              <ParticleCloud
                palette={palette}
                reducedMotion={prefersReducedMotion}
                lowDetail={lowDetail}
              />
              */}
              <Suspense fallback={null}>
                <Layer1ThinkingCharacter
                  tunnelRef={tunnelRef}
                  lowDetail={lowDetail}
                  reducedMotion={prefersReducedMotion}
                />
              </Suspense>
            </>
          )}

          {/* Layer 2: Studio Push Desk */}
          {mountLayer2 && (
            <Suspense fallback={null}>
              <Layer2PushDesk
                tunnelRef={tunnelRef}
                lowDetail={lowDetail}
                shadowTexture={shadowTexture}
              />
            </Suspense>
          )}

          {/* Layer 3: Clap & Office Chair */}
          {mountLayer3 && (
            <Suspense fallback={null}>
              <Layer3ClapChair
                tunnelRef={tunnelRef}
                triggered={clapTriggered}
                playCount={clapPlayCount}
                lowDetail={lowDetail}
                onBeatChange={onBeatChange}
                shadowTexture={shadowTexture}
              />
            </Suspense>
          )}
        </Canvas>
      </div>
    </TunnelWebGLErrorBoundary>
  );
}
