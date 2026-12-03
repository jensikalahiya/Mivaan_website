import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION_CONFIG, type ScenePalette } from "@/styles/theme";
import {
  createBrandRoughnessTexture,
  createLiquidRibbonGeometry,
} from "@/utils/geometry";
import {
  sceneState,
  setCursorState,
  triggerSceneBurst,
} from "@/utils/sceneState";

/**
 * Primary Hero & Manifesto centerpiece: procedural double-layered twisted
 * liquid-metal & crimson clearcoat ribbon sculpted along a harmonic 3D spline.
 * Scrubs continuously with scrollProgress and reacts with an elastic burst on click.
 */
export function HeroRibbon({
  palette,
  reducedMotion,
  lowDetail,
}: {
  palette: ScenePalette;
  reducedMotion: boolean;
  lowDetail: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const elasticRef = useRef(0);

  const primaryGeometry = useMemo(
    () => createLiquidRibbonGeometry(lowDetail ? 110 : 190, lowDetail ? 10 : 16),
    [lowDetail],
  );
  const innerGeometry = useMemo(
    () => createLiquidRibbonGeometry(lowDetail ? 90 : 150, lowDetail ? 8 : 12),
    [lowDetail],
  );
  const roughnessMap = useMemo(() => createBrandRoughnessTexture(128), []);

  useEffect(() => {
    return () => {
      primaryGeometry.dispose();
      innerGeometry.dispose();
      roughnessMap.dispose();
    };
  }, [primaryGeometry, innerGeometry, roughnessMap]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime * MOTION_CONFIG.morphSpeed;
    const p = sceneState.scrollProgress;

    // Elastic spring decay triggered on click
    const targetBurst = sceneState.burstEnergy;
    elasticRef.current += (targetBurst - elasticRef.current) * Math.min(1, dt * 8);

    // Choreography path: emerge cleanly once user dives into the Portal Monolith
    const dive = sceneState.isHomeRoute ? sceneState.portalDiveProgress : 1;
    const portalReveal = THREE.MathUtils.smoothstep(dive, 0.55, 0.92);
    group.visible = !sceneState.isHomeRoute || dive > 0.52;
    if (!group.visible) return;

    const heroFade = Math.max(0.45, 1 - p * 0.55) * portalReveal;
    const targetX =
      Math.sin(p * Math.PI * 1.4) * 1.35 + sceneState.pointerX * 0.22;
    const targetY =
      0.15 - p * 0.8 + Math.cos(p * Math.PI * 2) * 0.25 + sceneState.pointerY * 0.16;
    const targetZ = -0.65 - Math.sin(p * Math.PI) * 1.1;

    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, dt * 4.2);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, dt * 4.2);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, dt * 4.2);

    if (!reducedMotion) {
      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        0.28 + p * 2.1 + sceneState.pointerY * 0.18 + Math.sin(t * 0.35) * 0.1,
        dt * 4,
      );
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        t * 0.16 + p * 3.4 + sceneState.pointerX * 0.28,
        dt * 4,
      );
      group.rotation.z = THREE.MathUtils.lerp(
        group.rotation.z,
        Math.cos(t * 0.28) * 0.18 + p * 1.1,
        dt * 4,
      );
    }

    const pulseScale =
      (lowDetail ? 0.72 : 0.96) * heroFade + elasticRef.current * 0.16;
    group.scale.setScalar(pulseScale);
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        triggerSceneBurst(1.25);
      }}
      onPointerOver={() => setCursorState("canvas", "Morph")}
      onPointerOut={() => setCursorState("default")}
    >
      <mesh geometry={primaryGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={palette.metalBase}
          metalness={0.86}
          roughness={0.18}
          roughnessMap={roughnessMap}
          clearcoat={1}
          clearcoatRoughness={0.07}
          iridescence={0.35}
          iridescenceIOR={1.35}
          envMapIntensity={1.45}
        />
      </mesh>

      <mesh geometry={innerGeometry} scale={[0.78, 0.78, 0.78]} rotation={[0.45, 0.7, 0.2]}>
        <meshPhysicalMaterial
          color={palette.primaryAccent}
          emissive={palette.deepAccent}
          emissiveIntensity={0.35}
          metalness={0.35}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.05}
          transmission={0.28}
          thickness={0.8}
          ior={1.45}
          envMapIntensity={1.6}
        />
      </mesh>
    </group>
  );
}
