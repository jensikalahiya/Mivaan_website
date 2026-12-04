import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION_CONFIG, type ScenePalette } from "@/styles/theme";
import {
  createOrganicBlobGeometry,
  updateOrganicBlobVertices,
} from "@/utils/geometry";
import {
  sceneState,
  setCursorState,
  triggerSceneBurst,
} from "@/utils/sceneState";

/**
 * Morphing noise-displaced organic core that tracks active service selection
 * and transitions material finishes (glossy glass, crimson glaze, obsidian satin clay)
 * across Expertise, Methodology, and Closing sections.
 */
export function OrganicCore({
  palette,
  reducedMotion,
  lowDetail,
}: {
  palette: ScenePalette;
  reducedMotion: boolean;
  lowDetail: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const outerMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const innerMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const morphTimeRef = useRef(0);

  const outerBlob = useMemo(
    () => createOrganicBlobGeometry(lowDetail ? 2 : 3),
    [lowDetail],
  );
  const innerBlob = useMemo(
    () => createOrganicBlobGeometry(2),
    [],
  );
  const frameCounterRef = useRef(0);

  const colorTarget = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      outerBlob.geometry.dispose();
      innerBlob.geometry.dispose();
    };
  }, [outerBlob, innerBlob]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dive = sceneState.isHomeRoute ? sceneState.portalDiveProgress : 1;
    group.visible = !sceneState.isHomeRoute || dive > 0.52;
    if (!group.visible) return;

    const dt = Math.min(delta, 0.05);
    const p = sceneState.scrollProgress;

    if (!reducedMotion) {
      morphTimeRef.current +=
        dt * (0.75 + sceneState.burstEnergy * 1.1) * MOTION_CONFIG.morphSpeed;
      frameCounterRef.current = (frameCounterRef.current + 1) & 1;
      if (frameCounterRef.current === 0) {
        updateOrganicBlobVertices(
          outerBlob.geometry,
          outerBlob.basePositions,
          morphTimeRef.current,
          0.24 + Math.sin(p * Math.PI) * 0.08,
          sceneState.burstEnergy,
        );
        updateOrganicBlobVertices(
          innerBlob.geometry,
          innerBlob.basePositions,
          morphTimeRef.current * 1.25 + 1.4,
          0.22,
          sceneState.burstEnergy * 0.7,
        );
      }
    }

    const portalReveal = THREE.MathUtils.smoothstep(dive, 0.55, 0.92);

    // Smooth camera-companion choreography: subtly recedes in mid sections and swells in Expertise & Finale
    const expertiseFocus = Math.max(0, 1 - Math.abs(p - 0.38) * 4.2);
    const finaleFocus = Math.max(0, (p - 0.76) * 4.2);

    const targetScale =
      ((lowDetail ? 0.56 : 0.72) +
        expertiseFocus * 0.34 +
        finaleFocus * 0.36 +
        sceneState.burstEnergy * 0.14) *
      Math.max(0.01, portalReveal);

    const targetX =
      1.65 -
      expertiseFocus * 2.5 -
      finaleFocus * 1.6 +
      sceneState.pointerX * 0.25;
    const targetY = -0.5 + Math.sin(p * Math.PI * 3) * 0.3 + sceneState.pointerY * 0.18;
    const targetZ = -1.2 + (expertiseFocus + finaleFocus) * 0.85;

    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, dt * 3.5);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, dt * 3.5);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, dt * 3.5);

    const currentScale = THREE.MathUtils.lerp(group.scale.x, targetScale, dt * 4.2);
    group.scale.setScalar(currentScale);

    if (!reducedMotion) {
      group.rotation.y += dt * (0.22 + sceneState.burstEnergy * 0.65);
      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        p * 1.8 + sceneState.pointerY * 0.22,
        dt * 3,
      );
    }

    // Tactile material adaptation tied strictly to activeServiceIndex & MIVAAN brand colors
    if (outerMatRef.current && innerMatRef.current) {
      const idx = sceneState.activeServiceIndex % 5;
      if (idx === 0 || idx === 3) {
        colorTarget.set(palette.glassTint);
        outerMatRef.current.roughness = THREE.MathUtils.lerp(outerMatRef.current.roughness, 0.08, dt * 4);
        outerMatRef.current.metalness = THREE.MathUtils.lerp(outerMatRef.current.metalness, 0.25, dt * 4);
        outerMatRef.current.opacity = THREE.MathUtils.lerp(outerMatRef.current.opacity, 0.76, dt * 4);
      } else if (idx === 1 || idx === 4) {
        colorTarget.set(palette.primaryAccent);
        outerMatRef.current.roughness = THREE.MathUtils.lerp(outerMatRef.current.roughness, 0.22, dt * 4);
        outerMatRef.current.metalness = THREE.MathUtils.lerp(outerMatRef.current.metalness, 0.45, dt * 4);
        outerMatRef.current.opacity = THREE.MathUtils.lerp(outerMatRef.current.opacity, 0.88, dt * 4);
      } else {
        colorTarget.set(palette.clayBase);
        outerMatRef.current.roughness = THREE.MathUtils.lerp(outerMatRef.current.roughness, 0.36, dt * 4);
        outerMatRef.current.metalness = THREE.MathUtils.lerp(outerMatRef.current.metalness, 0.78, dt * 4);
        outerMatRef.current.opacity = THREE.MathUtils.lerp(outerMatRef.current.opacity, 0.96, dt * 4);
      }
      outerMatRef.current.color.lerp(colorTarget, dt * 4);
    }
  });

  return (
    <group
      ref={groupRef}
      scale={0.72}
      onClick={(e) => {
        e.stopPropagation();
        triggerSceneBurst(1.3);
      }}
      onPointerOver={() => setCursorState("canvas", "React")}
      onPointerOut={() => setCursorState("default")}
    >
      <mesh geometry={outerBlob.geometry}>
        <meshPhysicalMaterial
          ref={outerMatRef}
          color={palette.glassTint}
          roughness={0.08}
          metalness={0.25}
          transparent
          opacity={0.76}
          clearcoat={0.95}
          clearcoatRoughness={0.05}
          envMapIntensity={1.5}
        />
      </mesh>

      <mesh geometry={innerBlob.geometry} scale={0.58}>
        <meshPhysicalMaterial
          ref={innerMatRef}
          color={palette.primaryAccent}
          emissive={palette.deepAccent}
          emissiveIntensity={0.45}
          roughness={0.18}
          metalness={0.4}
          clearcoat={0.9}
        />
      </mesh>
    </group>
  );
}
