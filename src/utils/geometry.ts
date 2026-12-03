import * as THREE from "three";

/**
 * Generates a sculpted twisted silk-ribbon BufferGeometry along a harmonic 3D spline.
 * Uses an elliptical flattened cross-section that pinches and twists smoothly so
 * it reads as poured liquid metal or silk rather than a cylindrical tube.
 */
export function createLiquidRibbonGeometry(
  radialSegments = 180,
  crossSegments = 16,
): THREE.BufferGeometry {
  const curvePoints: THREE.Vector3[] = [];
  const sampleCount = 72;

  for (let i = 0; i < sampleCount; i++) {
    const t = (i / sampleCount) * Math.PI * 2;
    const x = Math.sin(t) * 1.65 + 0.42 * Math.sin(3 * t + 0.4);
    const y = Math.cos(t * 1.0) * 1.1 + 0.48 * Math.sin(2 * t - 0.5);
    const z = Math.sin(2 * t) * 0.72 + 0.28 * Math.cos(3 * t);
    curvePoints.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(curvePoints, true, "catmullrom", 0.5);
  const frames = curve.computeFrenetFrames(radialSegments, true);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const v3 = new THREE.Vector3();
  const normalVec = new THREE.Vector3();
  const binormalVec = new THREE.Vector3();

  for (let i = 0; i <= radialSegments; i++) {
    const u = i / radialSegments;
    const point = curve.getPointAt(u % 1);
    const frameIdx = i % radialSegments;
    const N = frames.normals[frameIdx];
    const B = frames.binormals[frameIdx];

    // Smooth twist + rhythmic width breathing along the closed ribbon
    const twist = u * Math.PI * 4;
    const ribbonWidth = 0.24 + 0.1 * Math.sin(u * Math.PI * 6);
    const ribbonThickness = 0.045 + 0.015 * Math.cos(u * Math.PI * 4);

    for (let j = 0; j <= crossSegments; j++) {
      const v = j / crossSegments;
      const theta = v * Math.PI * 2;

      // Pinched lens profile instead of a circular tube
      const localX = Math.cos(theta) * ribbonWidth;
      const localY = Math.sin(theta) * Math.pow(Math.abs(Math.sin(theta)), 0.35) * ribbonThickness;

      const cosTw = Math.cos(twist);
      const sinTw = Math.sin(twist);
      const rotX = localX * cosTw - localY * sinTw;
      const rotY = localX * sinTw + localY * cosTw;

      normalVec.copy(N).multiplyScalar(rotX);
      binormalVec.copy(B).multiplyScalar(rotY);
      v3.copy(point).add(normalVec).add(binormalVec);

      positions.push(v3.x, v3.y, v3.z);
      uvs.push(u * 4, v);
    }
  }

  const rowStride = crossSegments + 1;
  for (let i = 0; i < radialSegments; i++) {
    for (let j = 0; j < crossSegments; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates an organic multi-harmonic sculpted blob/petal geometry with stored base
 * positions for jitter-free real-time 60fps vertex morphing without GC allocations.
 */
export function createOrganicBlobGeometry(detail = 4): {
  geometry: THREE.BufferGeometry;
  basePositions: Float32Array;
} {
  const geo = new THREE.IcosahedronGeometry(1.18, detail);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const basePositions = new Float32Array(posAttr.array.length);
  basePositions.set(posAttr.array);

  updateOrganicBlobVertices(geo, basePositions, 0, 0.28, 0);
  return { geometry: geo, basePositions };
}

/**
 * Updates vertex coordinates in-place using smooth multi-frequency trigonometric interference
 * so base mesh always reads as fluid clay/liquid sculpture rather than a sphere.
 */
export function updateOrganicBlobVertices(
  geometry: THREE.BufferGeometry,
  basePositions: Float32Array,
  time: number,
  amplitude: number,
  burst: number,
): void {
  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;

  for (let i = 0; i < arr.length; i += 3) {
    const bx = basePositions[i];
    const by = basePositions[i + 1];
    const bz = basePositions[i + 2];

    const wave1 = Math.sin(bx * 2.1 + time * 1.15) * Math.cos(by * 1.9 - time * 0.9);
    const wave2 = Math.sin((by + bz) * 2.7 + time * 1.4) * 0.5;
    const wave3 = Math.cos((bx - bz) * 3.2 - time * 0.75) * 0.35;

    const displacement = 1 + (wave1 + wave2 + wave3) * (amplitude + burst * 0.16);
    arr[i] = bx * displacement;
    arr[i + 1] = by * displacement;
    arr[i + 2] = bz * displacement;
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}

/**
 * Procedurally builds a micro-grain roughness CanvasTexture strictly using neutral tones
 * so glossy glass and brushed metal catch realistic tactile highlights.
 */
export function createBrandRoughnessTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const idx = i / 4;
      const x = idx % size;
      const y = Math.floor(idx / size);
      const streak = Math.sin(x * 0.35 + y * 0.08) * 18 + Math.cos(y * 0.55) * 14;
      const val = Math.min(255, Math.max(40, Math.round(145 + streak)));
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.needsUpdate = true;
  return texture;
}
