import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MOTION_CONFIG, type ScenePalette } from "@/styles/theme";
import { sceneState } from "@/utils/sceneState";
// Temporarily hidden:
// import { HeroRibbon } from "./HeroRibbon";
// import { OrganicCore } from "./OrganicCore";
// import { ParticleCloud } from "./ParticleCloud";

/**
 * Coordinates the opening Z-axis Portal Dive (object -> full screen) and continuous
 * inside-the-portal camera flight, brand Lightformers, and click-burst physics.
 */
export function SceneDirector({
  palette,
  reducedMotion,
  lowDetail,
}: {
  palette: ScenePalette;
  reducedMotion: boolean;
  lowDetail: boolean;
}) {
  const { camera } = useThree();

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

    const p = sceneState.scrollProgress;

    const targetCamX = sceneState.pointerX * 0.35 + Math.sin(p * Math.PI) * 0.38;
    const targetCamY = sceneState.pointerY * 0.24 - p * 0.25;
    const targetCamZ = 6.1 - Math.sin(p * Math.PI * 1.4) * 0.9;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 3.4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 3.4);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 3.4);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - 44) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 44, dt * 3.6);
        camera.updateProjectionMatrix();
      }
    }

    camera.lookAt(0, 0, -0.8);
  });

  return (
    <>
      <ambientLight intensity={0.48} color={palette.fillLight} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.6}
        color={palette.fillLight}
      />
      <pointLight
        position={[-4.5, -2.5, 3.2]}
        intensity={3.5}
        distance={15}
        color={palette.rimLight}
      />
      <pointLight
        position={[3.5, 3, -2]}
        intensity={2.6}
        distance={13}
        color={palette.primaryAccent}
      />

      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color={palette.fillLight}
            scale={[10, 4, 1]}
            position={[0, 5, -5]}
          />
          <Lightformer
            form="circle"
            intensity={3.4}
            color={palette.primaryAccent}
            scale={4}
            position={[-5, 2, 2]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color={palette.rimLight}
            scale={[8, 2, 1]}
            position={[5, -2, 3]}
          />
        </group>
      </Environment>

      {/* Post-intro sculptural crimson forms (revealed once Hero character intro finishes) */}
      {/* Temporarily hidden Manifesto 3D sculptural objects and sparkle particles
      <HeroRibbon
        palette={palette}
        reducedMotion={reducedMotion}
        lowDetail={lowDetail}
      />
      <OrganicCore
        palette={palette}
        reducedMotion={reducedMotion}
        lowDetail={lowDetail}
      />
      <ParticleCloud
        palette={palette}
        reducedMotion={reducedMotion}
        lowDetail={lowDetail}
      />
      */}
    </>
  );
}
