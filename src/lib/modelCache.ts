import { use } from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

// Enable Three.js internal FileLoader/Texture cache across scenes
THREE.Cache.enabled = true;

const ASSET_CACHE_NAME = "mivaan-3d-assets-v1";

const bufferPromises = new Map<string, Promise<ArrayBuffer>>();
const fbxPromises = new Map<string, Promise<THREE.Group>>();
const fbxBatchPromises = new Map<string, Promise<THREE.Group[]>>();
const gltfPromises = new Map<string, Promise<GLTF>>();
const imagePromises = new Map<string, Promise<HTMLImageElement>>();

const TRANSPARENT_1PX_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

let sharedFbxLoader: FBXLoader | null = null;
let sharedGltfLoader: GLTFLoader | null = null;

function getFbxLoader(): FBXLoader {
  if (!sharedFbxLoader) {
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      // Short-circuit broken Windows absolute texture paths embedded in Mixamo FBX files
      // (materials are replaced by applyCharacterOutfitMaterials anyway)
      if (
        !url.startsWith("data:") &&
        !url.startsWith("blob:") &&
        (/[a-zA-Z]:[/\\]/.test(url) || /Random(%20|\s)Agent(%20|\s)Model/i.test(url))
      ) {
        return TRANSPARENT_1PX_PNG;
      }
      return url;
    });
    sharedFbxLoader = new FBXLoader(manager);
  }
  return sharedFbxLoader;
}

function getGltfLoader(): GLTFLoader {
  if (!sharedGltfLoader) {
    sharedGltfLoader = new GLTFLoader();
  }
  return sharedGltfLoader;
}

function getResourceDir(url: string): string {
  const idx = url.lastIndexOf("/");
  return idx >= 0 ? url.slice(0, idx + 1) : "/";
}

function isLowBandwidthConnection(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  return (
    Boolean(conn.saveData) ||
    conn.effectiveType === "slow-2g" ||
    conn.effectiveType === "2g"
  );
}

/**
 * Fetches a binary asset (FBX/GLB) with deduplicated in-flight promises and
 * persistent Browser Cache Storage backing so repeat visits hit local disk cache.
 */
export function fetchCachedArrayBuffer(url: string): Promise<ArrayBuffer> {
  const existing = bufferPromises.get(url);
  if (existing) return existing;

  const task = (async () => {
    if (typeof window !== "undefined" && "caches" in window) {
      try {
        const cache = await window.caches.open(ASSET_CACHE_NAME);
        const cached = await cache.match(url);
        if (cached && cached.ok) {
          return await cached.arrayBuffer();
        }
        const res = await fetch(url, { cache: "force-cache" });
        if (!res.ok) {
          throw new Error(`Failed to fetch model (${res.status}): ${url}`);
        }
        const clone = res.clone();
        void cache.put(url, clone).catch(() => {
          // Ignore quota or opaque cache write failures
        });
        return await res.arrayBuffer();
      } catch {
        // Fallback directly to fetch if CacheStorage is blocked or unavailable
      }
    }

    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) {
      throw new Error(`Failed to fetch model (${res.status}): ${url}`);
    }
    return await res.arrayBuffer();
  })().catch((err) => {
    bufferPromises.delete(url);
    throw err;
  });

  bufferPromises.set(url, task);
  return task;
}

/**
 * Loads and parses an FBX model once into an immutable template `THREE.Group`.
 * Always clone the returned object with `SkeletonUtils.clone` before mutating or mounting.
 */
export function loadCachedFBX(url: string): Promise<THREE.Group> {
  const existing = fbxPromises.get(url);
  if (existing) return existing;

  const task = fetchCachedArrayBuffer(url)
    .then((buffer) => getFbxLoader().parse(buffer, getResourceDir(url)))
    .catch((err) => {
      fbxPromises.delete(url);
      throw err;
    });

  fbxPromises.set(url, task);
  return task;
}

/**
 * Loads and parses a GLB/GLTF asset once into a shared template `GLTF` record.
 */
export function loadCachedGLTF(url: string): Promise<GLTF> {
  const existing = gltfPromises.get(url);
  if (existing) return existing;

  const task = fetchCachedArrayBuffer(url)
    .then((buffer) => getGltfLoader().parseAsync(buffer, getResourceDir(url)))
    .catch((err) => {
      gltfPromises.delete(url);
      throw err;
    });

  gltfPromises.set(url, task);
  return task;
}

/**
 * Loads an image once with async decoding so CanvasTexture creation reuses decoded pixels.
 */
export function loadCachedImage(url: string): Promise<HTMLImageElement> {
  const existing = imagePromises.get(url);
  if (existing) return existing;

  const task = new Promise<HTMLImageElement>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Image loading requires a browser environment"));
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => {
      imagePromises.delete(url);
      reject(new Error(`Failed to load image: ${url}`));
    };
    img.src = url;
  });

  imagePromises.set(url, task);
  return task;
}

/** Suspense hook for loading a single cached FBX template. */
export function useCachedFBX(url: string): THREE.Group {
  return use(loadCachedFBX(url));
}

/** Suspense hook for loading multiple cached FBX templates in parallel without waterfalls. */
export function useCachedFBXList(urls: readonly string[]): THREE.Group[] {
  const key = urls.join("|");
  let batch = fbxBatchPromises.get(key);
  if (!batch) {
    batch = Promise.all(urls.map((u) => loadCachedFBX(u))).catch((err) => {
      fbxBatchPromises.delete(key);
      throw err;
    });
    fbxBatchPromises.set(key, batch);
  }
  return use(batch);
}

/** Suspense hook for loading a single cached GLB/GLTF template. */
export function useCachedGLTF(url: string): GLTF {
  return use(loadCachedGLTF(url));
}

export function preloadFBX(url: string): void {
  if (typeof window === "undefined" || isLowBandwidthConnection()) return;
  void loadCachedFBX(url).catch(() => {});
}

export function preloadGLTF(url: string): void {
  if (typeof window === "undefined" || isLowBandwidthConnection()) return;
  void loadCachedGLTF(url).catch(() => {});
}

export function preloadModelBinary(url: string): void {
  if (typeof window === "undefined" || isLowBandwidthConnection()) return;
  void fetchCachedArrayBuffer(url).catch(() => {});
}

type IdleHandle = number;
let idleQueueStarted = false;

/**
 * Sequentially warms downstream 3D models during browser idle slices after the Hero settles,
 * keeping initial load bandwidth and main-thread parsing dedicated to above-the-fold rendering.
 */
export function scheduleHomeModelPrewarm(): () => void {
  if (typeof window === "undefined" || idleQueueStarted || isLowBandwidthConnection()) {
    return () => {};
  }
  idleQueueStarted = true;

  let cancelled = false;
  let timerId: number | null = null;
  let idleId: IdleHandle | null = null;

  const scheduleStep = (fn: () => void, delayMs = 350) => {
    timerId = window.setTimeout(() => {
      if (cancelled) return;
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) fn();
          },
          { timeout: 1500 },
        );
      } else {
        fn();
      }
    }, delayMs);
  };

  // Sequential queue ordered roughly by scroll depth on "/"
  const queue: Array<() => Promise<unknown>> = [
    () => fetchCachedArrayBuffer("/assets/models/count.fbx"),
    () => fetchCachedArrayBuffer("/assets/models/joyful.fbx"),
    () => fetchCachedArrayBuffer("/assets/models/wipe.fbx"),
    () => fetchCachedArrayBuffer("/assets/models/clap.fbx"),
    () => fetchCachedArrayBuffer("/assets/models/office_chair.glb"),
    () => fetchCachedArrayBuffer("/assets/models/contact.fbx"),
  ];

  const runNext = (idx: number) => {
    if (cancelled || idx >= queue.length) return;
    void queue[idx]()
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          scheduleStep(() => runNext(idx + 1), 220);
        }
      });
  };

  // Wait for Hero initial paint & character download to get clean priority first
  scheduleStep(() => runNext(0), 2200);

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
    const win = window as Window & {
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleId !== null && win.cancelIdleCallback) {
      win.cancelIdleCallback(idleId);
    }
  };
}
