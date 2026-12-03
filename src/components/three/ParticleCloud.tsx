import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION_CONFIG, type ScenePalette } from "@/styles/theme";
import { sceneState } from "@/utils/sceneState";

/**
 * Single GPU InstancedMesh drifting particle cloud reacting to scroll progress,
 * pointer tilt, and radial click scatter bursts without per-frame heap allocations.
 */
export function ParticleCloud({
  palette,
  reducedMotion,
  lowDetail,
}: {
  palette: ScenePalette;
  reducedMotion: boolean;
  lowDetail: boolean;
}) {
  const count = lowDetail ? 48 : 132;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.036, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        roughness: 0.25,
        metalness: 0.65,
        clearcoat: 0.9,
      }),
    [],
  );

  const seeds = useMemo(() => {
    const radii = new Float32Array(count);
    const angles = new Float32Array(count);
    const heights = new Float32Array(count);
    const speeds = new Float32Array(count);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const n = (i * 1.61803398875) % 1;
      radii[i] = 2.1 + n * 3.4;
      angles[i] = (i / count) * Math.PI * 2 + n * 1.5;
      heights[i] = (((i * 0.381966) % 1) - 0.5) * 4.4;
      speeds[i] = 0.22 + ((i * 0.754877) % 1) * 0.45;
      scales[i] = 0.5 + ((i * 0.56984) % 1) * 1.15;
    }

    return { radii, angles, heights, speeds, scales };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const c1 = new THREE.Color(palette.particlePrimary);
    const c2 = new THREE.Color(palette.particleSecondary);
    const c3 = new THREE.Color(palette.brightAccent);

    for (let i = 0; i < count; i++) {
      const mod = i % 3;
      mesh.setColorAt(i, mod === 0 ? c1 : mod === 1 ? c2 : c3);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, palette]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dive = sceneState.isHomeRoute ? sceneState.portalDiveProgress : 1;
    const reveal = THREE.MathUtils.smoothstep(dive, 0.48, 0.85);
    mesh.visible = !sceneState.isHomeRoute || dive > 0.46;
    if (!mesh.visible) return;

    const t = reducedMotion ? 0 : state.clock.elapsedTime * MOTION_CONFIG.particleDriftSpeed;
    const burst = sceneState.burstEnergy;
    const p = sceneState.scrollProgress;

    for (let i = 0; i < count; i++) {
      const radius = seeds.radii[i] + burst * 1.15 + Math.sin(p * Math.PI) * 0.35;
      const theta = seeds.angles[i] + t * seeds.speeds[i] + p * 1.6;
      const y =
        seeds.heights[i] + Math.sin(t * 1.2 + seeds.angles[i]) * 0.35 - p * 0.6;

      dummy.position.set(
        Math.cos(theta) * radius + sceneState.pointerX * 0.18,
        y + sceneState.pointerY * 0.14,
        Math.sin(theta) * radius * 0.65 - 0.9,
      );
      dummy.rotation.set(t * 0.8 + i, theta, t * 0.4);
      const s = seeds.scales[i] * (1 + burst * 0.55) * reveal;
      dummy.scale.set(s, s * 1.55, s * 0.7);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}
