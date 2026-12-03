import { MeshPortalMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentRef, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { type ScenePalette } from "@/styles/theme";
import { sceneState, triggerSceneBurst } from "@/utils/sceneState";

function createRoundedFrameGeometry(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number,
  radius: number,
  depth: number,
) {
  const shape = new THREE.Shape();
  const ow = outerW / 2;
  const oh = outerH / 2;
  const r = Math.min(radius, ow * 0.4, oh * 0.4);

  shape.moveTo(-ow + r, -oh);
  shape.lineTo(ow - r, -oh);
  shape.quadraticCurveTo(ow, -oh, ow, -oh + r);
  shape.lineTo(ow, oh - r);
  shape.quadraticCurveTo(ow, oh, ow - r, oh);
  shape.lineTo(-ow + r, oh);
  shape.quadraticCurveTo(-ow, oh, -ow, oh - r);
  shape.lineTo(-ow, -oh + r);
  shape.quadraticCurveTo(-ow, -oh, -ow + r, -oh);

  const hole = new THREE.Path();
  const iw = innerW / 2;
  const ih = innerH / 2;
  const ir = Math.max(0.05, r * 0.65);

  hole.moveTo(-iw + ir, -ih);
  hole.lineTo(iw - ir, -ih);
  hole.quadraticCurveTo(iw, -ih, iw, -ih + ir);
  hole.lineTo(iw, ih - ir);
  hole.quadraticCurveTo(iw, ih, iw - ir, ih);
  hole.lineTo(-iw + ir, ih);
  hole.quadraticCurveTo(-iw, ih, -iw, ih - ir);
  hole.lineTo(-iw, -ih + ir);
  hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);

  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geo.center();
  return geo;
}

function createPortalInnerPlane(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w * 0.4, h * 0.4);

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  return new THREE.ShapeGeometry(shape, 24);
}

/**
 * Floating MIVAAN Portal Monolith Display.
 * On "/", early scroll tilts and flies the camera straight into its glass window
 * while blending the portal aperture to 1.0 until the object becomes the full screen.
 */
export function PortalMonolith({
  palette,
  reducedMotion,
  lowDetail,
}: {
  palette: ScenePalette;
  reducedMotion: boolean;
  lowDetail: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const innerCoreRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);
  const portalMatRef = useRef<ComponentRef<typeof MeshPortalMaterial> | null>(null);

  const { frameGeometry, innerPlaneGeometry, rimGeometry } = useMemo(() => {
    const outerW = lowDetail ? 2.6 : 3.55;
    const outerH = lowDetail ? 1.85 : 2.15;
    const innerW = lowDetail ? 2.3 : 3.22;
    const innerH = lowDetail ? 1.55 : 1.84;

    return {
      frameGeometry: createRoundedFrameGeometry(outerW, outerH, innerW, innerH, 0.16, 0.14),
      innerPlaneGeometry: createPortalInnerPlane(innerW, innerH, 0.12),
      rimGeometry: createRoundedFrameGeometry(
        innerW + 0.04,
        innerH + 0.04,
        innerW - 0.01,
        innerH - 0.01,
        0.11,
        0.02,
      ),
    };
  }, [lowDetail]);

  useEffect(() => {
    return () => {
      frameGeometry.dispose();
      innerPlaneGeometry.dispose();
      rimGeometry.dispose();
    };
  }, [frameGeometry, innerPlaneGeometry, rimGeometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dive = sceneState.isHomeRoute ? sceneState.portalDiveProgress : 1;
    group.visible = sceneState.isHomeRoute && dive < 0.94;
    if (!group.visible) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Outside -> Straight-on portal entry as scroll deepens
    const flatten = THREE.MathUtils.smoothstep(dive, 0.02, 0.55);
    const hoverTiltX = (1 - flatten) * (0.08 + sceneState.pointerY * 0.11);
    const hoverTiltY = (1 - flatten) * (-0.12 + sceneState.pointerX * 0.14);
    const floatY = (1 - flatten) * Math.sin(t * 1.1) * 0.07;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, hoverTiltX, dt * 5);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, hoverTiltY, dt * 5);
    group.position.y = THREE.MathUtils.lerp(group.position.y, floatY, dt * 5);

    // Smooth exponential expansion near peak dive so edges clear every corner of the screen
    const zoomExpand = 1 + Math.pow(Math.max(0, dive), 1.65) * 4.2 + sceneState.burstEnergy * 0.08;
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, zoomExpand, dt * 6));

    // Blend interior portal world 0.18 -> 1.0 as camera enters
    if (portalMatRef.current) {
      portalMatRef.current.blend = THREE.MathUtils.clamp(
        0.18 + dive * 1.15,
        0.18,
        1,
      );
    }

    if (!reducedMotion && innerCoreRef.current && innerRingRef.current) {
      innerCoreRef.current.rotation.y += dt * 0.45;
      innerCoreRef.current.rotation.x = Math.sin(t * 0.5) * 0.35;
      innerRingRef.current.rotation.z -= dt * 0.32;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0.4]}
      onClick={(e) => {
        e.stopPropagation();
        triggerSceneBurst(1.1);
      }}
    >
      {/* Brushed Obsidian Metallic Bezel Frame */}
      <mesh geometry={frameGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={palette.metalBase}
          metalness={0.86}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.14}
        />
      </mesh>

      {/* Signature Crimson Glowing Aperture Trim */}
      <mesh geometry={rimGeometry} position={[0, 0, 0.065]}>
        <meshStandardMaterial
          color={palette.primaryAccent}
          emissive={palette.primaryAccent}
          emissiveIntensity={1.6}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>

      {/* Portal Aperture Screen (MeshPortalMaterial on desktop, glass lens fallback on lowDetail) */}
      <mesh geometry={innerPlaneGeometry} position={[0, 0, 0.02]}>
        {lowDetail ? (
          <meshPhysicalMaterial
            color={palette.glassTint}
            emissive={palette.deepAccent}
            emissiveIntensity={0.22}
            transmission={0.62}
            transparent
            opacity={0.78}
            roughness={0.12}
            ior={1.45}
          />
        ) : (
          <MeshPortalMaterial
            ref={portalMatRef}
            resolution={256}
            blur={0.15}
            blend={0.2}
          >
            <color attach="background" args={[palette.canvasTint]} />
            <ambientLight intensity={0.75} color={palette.fillLight} />
            <pointLight
              position={[2.5, 2.5, 2.5]}
              intensity={4}
              color={palette.primaryAccent}
            />
            <pointLight
              position={[-2.5, -2, 1.5]}
              intensity={2.5}
              color={palette.fillLight}
            />

            {/* Interior Sculptural Growth Reactor inside the Portal Screen */}
            <mesh ref={innerCoreRef} position={[0, 0, -2.2]}>
              <icosahedronGeometry args={[0.92, 4]} />
              <meshPhysicalMaterial
                color={palette.primaryAccent}
                emissive={palette.deepAccent}
                emissiveIntensity={0.45}
                roughness={0.16}
                metalness={0.65}
                clearcoat={1}
              />
            </mesh>
            <mesh ref={innerRingRef} position={[0, 0, -2.2]} rotation={[0.5, 0.2, 0]}>
              <torusGeometry args={[1.55, 0.045, 24, 96]} />
              <meshStandardMaterial
                color={palette.brightAccent}
                emissive={palette.primaryAccent}
                emissiveIntensity={1.4}
                roughness={0.2}
              />
            </mesh>
          </MeshPortalMaterial>
        )}
      </mesh>
    </group>
  );
}
