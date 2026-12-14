import * as THREE from "three";
import { BRAND_HEX } from "@/styles/theme";

const bodyColorCache = new WeakMap<THREE.BufferGeometry, Float32Array>();

function getBodyVertexColors(sourceGeo: THREE.BufferGeometry): Float32Array {
  const cached = bodyColorCache.get(sourceGeo);
  if (cached) return cached;

  const posAttr = sourceGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const pantsCol = new THREE.Color("#18181D");
  const teeCol = new THREE.Color("#25252B");
  const skinCol = new THREE.Color("#E2B49A");

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    let c = skinCol;
    if (vy < 88 && Math.abs(vx) < 28) {
      c = pantsCol;
    } else if (vy >= 88 && vy < 146 && Math.abs(vx) < 22) {
      c = teeCol;
    }
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  bodyColorCache.set(sourceGeo, colors);
  return colors;
}

/**
 * Applies stylized brand-aligned PBR materials and bind-pose vertex trouser
 * coloring to Random_Agent Mixamo FBX characters whose external diffuse PNGs
 * are not embedded. Returns a cleanup callback to dispose GPU assets.
 */
export function applyCharacterOutfitMaterials(
  characterScene: THREE.Object3D,
  jacketColor: string = BRAND_HEX.red800,
): () => void {
  const createdMaterials: THREE.Material[] = [];
  const clonedGeometries: THREE.BufferGeometry[] = [];

  characterScene.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    mesh.visible = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (mesh.name.includes("Tops")) {
      const mat = new THREE.MeshStandardMaterial({
        color: jacketColor,
        roughness: 0.72,
        metalness: 0.06,
        side: THREE.DoubleSide,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    } else if (mesh.name.includes("Shoes")) {
      const mat = new THREE.MeshStandardMaterial({
        color: "#F2F2F5",
        roughness: 0.48,
        metalness: 0.08,
        side: THREE.DoubleSide,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    } else if (mesh.name.includes("Hair") || mesh.name.includes("Eyelashes")) {
      const mat = new THREE.MeshStandardMaterial({
        color: "#151519",
        roughness: 0.85,
        side: THREE.DoubleSide,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    } else if (mesh.name.includes("Eyewear")) {
      const mat = new THREE.MeshStandardMaterial({
        color: "#0F0F12",
        roughness: 0.25,
        metalness: 0.7,
        side: THREE.DoubleSide,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    } else if (mesh.name.includes("Eyes")) {
      const mat = new THREE.MeshStandardMaterial({
        color: "#18181D",
        roughness: 0.2,
        metalness: 0.1,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    } else if (mesh.name.includes("Body")) {
      // Paint tailored trousers below Y=88cm, inner tee on upper torso, skin on face/neck/hands
      const colors = getBodyVertexColors(mesh.geometry);
      const geo = mesh.geometry.clone();
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      mesh.geometry = geo;
      clonedGeometries.push(geo);

      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.68,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      mesh.material = mat;
      createdMaterials.push(mat);
    }
  });

  return () => {
    createdMaterials.forEach((m) => m.dispose());
    clonedGeometries.forEach((g) => g.dispose());
  };
}
