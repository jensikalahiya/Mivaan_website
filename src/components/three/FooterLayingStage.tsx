import { Environment, Lightformer } from "@react-three/drei";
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

class FooterStageErrorBoundary extends Component<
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
 * Computes posed skinned vertex bounds in `obj`'s own local space and grounds `minY` at 0
 * while centering X and Z cleanly around the origin.
 */
function centerAndGroundSkinnedPose(obj: THREE.Object3D) {
  obj.updateMatrixWorld(true);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  const tmp = new THREE.Vector3();

  obj.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
      const skinned = child as THREE.SkinnedMesh;
      const pos = skinned.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 4) {
        tmp.fromBufferAttribute(pos, i);
        skinned.applyBoneTransform(i, tmp);
        tmp.applyMatrix4(skinned.matrixWorld);
        if (tmp.x < minX) minX = tmp.x;
        if (tmp.x > maxX) maxX = tmp.x;
        if (tmp.y < minY) minY = tmp.y;
        if (tmp.y > maxY) maxY = tmp.y;
        if (tmp.z < minZ) minZ = tmp.z;
        if (tmp.z > maxZ) maxZ = tmp.z;
      }
    } else if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 4) {
        tmp.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        if (tmp.x < minX) minX = tmp.x;
        if (tmp.x > maxX) maxX = tmp.x;
        if (tmp.y < minY) minY = tmp.y;
        if (tmp.y > maxY) maxY = tmp.y;
        if (tmp.z < minZ) minZ = tmp.z;
        if (tmp.z > maxZ) maxZ = tmp.z;
      }
    }
  });

  if (Number.isFinite(minX) && Number.isFinite(minY) && Number.isFinite(minZ)) {
    obj.position.set(
      -(minX + maxX) * 0.5,
      -minY,
      -(minZ + maxZ) * 0.5,
    );
    obj.updateMatrixWorld(true);
  }
}

function LayingCharacterModel({
  pointerRef,
  reducedMotion,
}: {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const fbxRaw = useLoader(FBXLoader, "/assets/models/laying.fbx");
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const snappedRef = useRef(false);

  const characterScene = useMemo(() => {
    const cloned = cloneSkinned(fbxRaw);
    cloned.scale.setScalar(1.72 / 174.44);
    cloned.position.set(0, 0, 0);
    cloned.rotation.set(0, 0, 0);
    cloned.updateMatrixWorld(true);

    const clip =
      fbxRaw.animations?.find((a) => a.duration > 0) ?? fbxRaw.animations?.[0];
    if (clip) {
      const mixer = new THREE.AnimationMixer(cloned);
      const action = mixer.clipAction(clip);
      action.play();
      mixer.setTime(0);
      mixer.update(0);
    }

    centerAndGroundSkinnedPose(cloned);
    return cloned;
  }, [fbxRaw]);

  useLayoutEffect(() => {
    const createdMaterials: THREE.Material[] = [];

    characterScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const map = (srcMat as THREE.MeshPhongMaterial | undefined)?.map ?? null;
      if (map) {
        map.colorSpace = THREE.SRGBColorSpace;
        map.needsUpdate = true;
      }
      const stdMat = new THREE.MeshStandardMaterial({
        map,
        color: "#FFFFFF",
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      mesh.material = stdMat;
      createdMaterials.push(stdMat);
    });

    return () => {
      createdMaterials.forEach((m) => m.dispose());
    };
  }, [characterScene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(1, size.height);
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(15));
    const camZ = Math.max(1.42, 1.02 / (tanHalfFov * Math.max(0.5, aspect)));
    const halfH = camZ * tanHalfFov;
    const lookY = halfH - 0.01;

    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const breathe = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.008;

    const targetX = px * 0.14;
    const targetY = lookY + 0.06 + py * 0.04;
    if (!snappedRef.current) {
      snappedRef.current = true;
      camera.position.set(targetX, targetY, camZ);
    } else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 5);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 5);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 6);
    }
    camera.lookAt(0, lookY, 0);

    if (groupRef.current) {
      groupRef.current.position.y = breathe;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.08,
        dt * 4,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={characterScene} />
    </group>
  );
}

/**
 * Compact WebGL stage rendering laying.fbx resting directly along the footer divider border.
 */
export default function FooterLayingStage({
  className = "",
}: {
  className?: string;
}) {
  const { isLowTier, prefersReducedMotion } = useDeviceProfile();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [hiddenTab, setHiddenTab] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <FooterStageErrorBoundary>
      <div
        ref={containerRef}
        aria-hidden="true"
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          pointerRef.current.x = 0;
          pointerRef.current.y = 0;
        }}
        className={`relative overflow-visible ${className}`}
      >
        {mounted && (
          <Canvas
            dpr={isLowTier ? 1 : [1, 1.5]}
            frameloop={
              hiddenTab || !inView
                ? "never"
                : prefersReducedMotion
                  ? "demand"
                  : "always"
            }
            camera={{ position: [0, 0.42, 1.5], fov: 30, near: 0.05, far: 20 }}
            gl={{
              antialias: !isLowTier,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <ambientLight intensity={1.15} color="#FFFFFF" />
            <directionalLight position={[2.2, 4, 4.5]} intensity={1.75} color="#FFFFFF" />
            <pointLight
              position={[-2, 1.2, 2]}
              intensity={1.6}
              distance={8}
              color={BRAND_HEX.red600}
            />
            <Environment resolution={64} frames={1}>
              <group rotation={[-Math.PI / 3, 0, 1]}>
                <Lightformer
                  form="rect"
                  intensity={2.1}
                  color="#FFFFFF"
                  scale={[8, 4, 1]}
                  position={[0, 4, -4]}
                />
                <Lightformer
                  form="circle"
                  intensity={1.8}
                  color={BRAND_HEX.red600}
                  scale={3}
                  position={[-3, 1.5, 2]}
                />
              </group>
            </Environment>

            <Suspense fallback={null}>
              <LayingCharacterModel
                pointerRef={pointerRef}
                reducedMotion={prefersReducedMotion}
              />
            </Suspense>
          </Canvas>
        )}
      </div>
    </FooterStageErrorBoundary>
  );
}
