import { useCallback, useEffect, useRef, useState } from "react";

type DecodedFrame =
  | { kind: "bitmap"; img: ImageBitmap }
  | { kind: "element"; img: HTMLImageElement; url: string };

const FRAME_CACHE_NAME = "mivaan-frames-v1";
const MAX_IN_MEMORY_BLOBS = 600;
const frameBlobCache = new Map<string, Blob>();
const inflightBlobFetches = new Map<string, Promise<Blob | null>>();

function storeMemoryBlob(url: string, blob: Blob) {
  if (frameBlobCache.size >= MAX_IN_MEMORY_BLOBS && !frameBlobCache.has(url)) {
    const oldestKey = frameBlobCache.keys().next().value;
    if (oldestKey !== undefined) {
      frameBlobCache.delete(oldestKey);
    }
  }
  frameBlobCache.set(url, blob);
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

async function fetchFrameBlobCached(url: string): Promise<Blob | null> {
  const mem = frameBlobCache.get(url);
  if (mem) return mem;

  const inflight = inflightBlobFetches.get(url);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      if (typeof window !== "undefined" && "caches" in window) {
        try {
          const cache = await window.caches.open(FRAME_CACHE_NAME);
          const cached = await cache.match(url);
          if (cached && cached.ok) {
            const blob = await cached.blob();
            storeMemoryBlob(url, blob);
            return blob;
          }
          const res = await fetch(url, { cache: "force-cache" });
          if (!res.ok) return null;
          const clone = res.clone();
          void cache.put(url, clone).catch(() => {
            // Ignore quota errors
          });
          const blob = await res.blob();
          storeMemoryBlob(url, blob);
          return blob;
        } catch {
          // Fallback to standard fetch if CacheStorage is restricted
        }
      }

      const res = await fetch(url, { cache: "force-cache" });
      if (!res.ok) return null;
      const blob = await res.blob();
      storeMemoryBlob(url, blob);
      return blob;
    } catch {
      return null;
    } finally {
      inflightBlobFetches.delete(url);
    }
  })();

  inflightBlobFetches.set(url, task);
  return task;
}

async function decodeBlob(blob: Blob): Promise<DecodedFrame> {
  if (typeof createImageBitmap === "function") {
    try {
      return { kind: "bitmap", img: await createImageBitmap(blob) };
    } catch {
      // Fallback to HTMLImageElement in restricted/background contexts
    }
  }
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.decoding = "async";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Image decode failed"));
    img.src = url;
  });
  return { kind: "element", img, url };
}

function releaseFrame(frame: DecodedFrame) {
  if (frame.kind === "bitmap") {
    frame.img.close();
  } else {
    URL.revokeObjectURL(frame.url);
  }
}

function buildPriorityOrder(count: number, sparseOnly = false): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (idx: number) => {
    if (idx >= 0 && idx < count && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  push(0);
  for (let i = 0; i < count; i += 16) push(i);
  push(count - 1);
  if (sparseOnly) return order;

  for (let i = 0; i < count; i += 6) push(i);
  for (let i = 0; i < count; i += 2) push(i);
  for (let i = 0; i < count; i++) push(i);
  return order;
}

export interface UseFrameSequenceOptions {
  count: number;
  getUrl: (index: number) => string;
  enabled?: boolean;
  /** When false, defers full 536-frame background streaming until user scrolls or hero settles. */
  streamAll?: boolean;
}

/**
 * Progressively loads a numbered WebP frame sequence into memory + CacheStorage
 * and decodes a sliding window around the active scroll playhead for smooth 60fps canvas scrubbing.
 */
export function useFrameSequence({
  count,
  getUrl,
  enabled = true,
  streamAll = true,
}: UseFrameSequenceOptions) {
  const blobsRef = useRef<(Blob | null)[]>([]);
  const fetchStartedRef = useRef<Set<number>>(new Set());
  const priorityQueueRef = useRef<number[]>([]);
  const framesRef = useRef<Map<number, DecodedFrame>>(new Map());
  const decodingRef = useRef<Set<number>>(new Set());
  const generationRef = useRef(0);
  const lastIndexRef = useRef(0);
  const activeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastProgressRef = useRef(0);
  const wakeWorkersRef = useRef<(() => void) | null>(null);
  const streamAllRef = useRef(streamAll);
  streamAllRef.current = streamAll;

  const [ready, setReady] = useState(false);

  const drawIndexToCanvas = useCallback(
    (canvas: HTMLCanvasElement, targetIdx: number) => {
      let frame: DecodedFrame | null = framesRef.current.get(targetIdx) ?? null;
      if (!frame) {
        for (let d = 1; d < count; d++) {
          const prev = framesRef.current.get(targetIdx - d);
          if (prev) {
            frame = prev;
            break;
          }
          const next = framesRef.current.get(targetIdx + d);
          if (next) {
            frame = next;
            break;
          }
        }
      }
      if (!frame) return;

      const source = frame.img;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const scale = Math.max(width / source.width, height / source.height);
      const dw = source.width * scale;
      const dh = source.height * scale;
      const dx = (width - dw) * 0.5;
      const dy = (height - dh) * 0.5;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(source, dx, dy, dw, dh);
    },
    [count],
  );

  const decodeIndex = useCallback(
    (idx: number) => {
      if (
        idx < 0 ||
        idx >= count ||
        framesRef.current.has(idx) ||
        decodingRef.current.has(idx)
      ) {
        return;
      }
      const blob = blobsRef.current[idx] ?? frameBlobCache.get(getUrl(idx)) ?? null;
      if (!blob) return;
      blobsRef.current[idx] = blob;

      const generation = generationRef.current;
      decodingRef.current.add(idx);
      void decodeBlob(blob)
        .then((frame) => {
          if (generationRef.current !== generation) {
            releaseFrame(frame);
            return;
          }
          framesRef.current.set(idx, frame);
          if (
            activeCanvasRef.current &&
            Math.abs(idx - lastIndexRef.current) <= 2
          ) {
            drawIndexToCanvas(activeCanvasRef.current, lastIndexRef.current);
          }
        })
        .catch(() => {
          // Skip transient decode errors; nearest neighbor remains rendered
        })
        .finally(() => {
          decodingRef.current.delete(idx);
        });
    },
    [count, drawIndexToCanvas, getUrl],
  );

  const manageWindow = useCallback(
    (center: number) => {
      const ahead = 18;
      const behind = 10;
      const keepRadius = 32;
      let queuedAny = false;

      // Prioritize fetching nearby unfetched frames first when user scrubs
      for (let d = 0; d <= 12; d++) {
        const f = center + d;
        const b = center - Math.min(d, 4);
        if (f < count && !blobsRef.current[f] && !fetchStartedRef.current.has(f)) {
          priorityQueueRef.current.unshift(f);
          queuedAny = true;
        }
        if (b >= 0 && !blobsRef.current[b] && !fetchStartedRef.current.has(b)) {
          priorityQueueRef.current.unshift(b);
          queuedAny = true;
        }
      }
      if (queuedAny) {
        wakeWorkersRef.current?.();
      }

      for (let d = 0; d <= ahead; d++) {
        if (center + d < count) decodeIndex(center + d);
        if (d <= behind && center - d >= 0) decodeIndex(center - d);
      }

      if (framesRef.current.size > keepRadius * 2) {
        for (const [idx, frame] of framesRef.current) {
          if (Math.abs(idx - center) > keepRadius) {
            releaseFrame(frame);
            framesRef.current.delete(idx);
          }
        }
      }
    },
    [count, decodeIndex],
  );

  useEffect(() => {
    if (!enabled || count <= 0) return;

    const generation = ++generationRef.current;
    let alive = true;
    const lowBandwidth = isLowBandwidthConnection();
    const framesMap = framesRef.current;
    const decodingSet = decodingRef.current;
    const fetchStartedSet = fetchStartedRef.current;

    blobsRef.current = new Array(count).fill(null);
    fetchStartedSet.clear();

    // Hydrate synchronously from L1 in-memory blob cache if revisiting "/"
    for (let i = 0; i < count; i++) {
      const memBlob = frameBlobCache.get(getUrl(i));
      if (memBlob) {
        blobsRef.current[i] = memBlob;
        fetchStartedRef.current.add(i);
      }
    }

    priorityQueueRef.current = buildPriorityOrder(
      count,
      lowBandwidth || !streamAllRef.current,
    );

    const fetchFrame = async (idx: number) => {
      if (blobsRef.current[idx]) {
        if (idx === 0 && !framesRef.current.has(0)) {
          const first = await decodeBlob(blobsRef.current[idx]!);
          if (!alive || generationRef.current !== generation) {
            releaseFrame(first);
            return;
          }
          framesRef.current.set(0, first);
          setReady(true);
        }
        return;
      }
      if (fetchStartedRef.current.has(idx)) return;
      fetchStartedRef.current.add(idx);

      const blob = await fetchFrameBlobCached(getUrl(idx));
      if (!blob || !alive || generationRef.current !== generation) {
        if (!blob) fetchStartedRef.current.delete(idx);
        return;
      }
      blobsRef.current[idx] = blob;

      if (idx === 0 && !framesRef.current.has(0)) {
        const first = await decodeBlob(blob);
        if (!alive || generationRef.current !== generation) {
          releaseFrame(first);
          return;
        }
        framesRef.current.set(0, first);
        setReady(true);
        if (activeCanvasRef.current) {
          drawIndexToCanvas(activeCanvasRef.current, lastIndexRef.current);
        }
      } else if (Math.abs(idx - lastIndexRef.current) <= 18) {
        decodeIndex(idx);
      }
    };

    let workersRunning = false;
    let initialGraceTimer: number | null = null;

    const drainQueue = async () => {
      if (workersRunning || !alive || generationRef.current !== generation) return;
      workersRunning = true;
      const concurrency = lowBandwidth ? 2 : streamAllRef.current ? 5 : 2;
      try {
        const workers = Array.from({ length: Math.min(concurrency, count) }, async () => {
          while (alive && generationRef.current === generation) {
            let nextIdx: number | undefined;
            while (priorityQueueRef.current.length > 0) {
              const candidate = priorityQueueRef.current.shift()!;
              if (!fetchStartedRef.current.has(candidate) && !blobsRef.current[candidate]) {
                nextIdx = candidate;
                break;
              }
            }
            if (nextIdx === undefined) break;
            await fetchFrame(nextIdx);
          }
        });
        await Promise.all(workers);
      } finally {
        workersRunning = false;
      }
    };

    wakeWorkersRef.current = () => {
      if (streamAllRef.current && !lowBandwidth && priorityQueueRef.current.length === 0) {
        priorityQueueRef.current = buildPriorityOrder(count, false);
      }
      void drainQueue();
    };

    void (async () => {
      await fetchFrame(0);
      if (!alive || generationRef.current !== generation) return;

      // Give Hero 3D models & initial video clean bandwidth before streaming keyframe skeleton
      initialGraceTimer = window.setTimeout(() => {
        if (alive && generationRef.current === generation) {
          void drainQueue();
        }
      }, streamAllRef.current ? 150 : 900);
    })();

    return () => {
      alive = false;
      if (initialGraceTimer !== null) window.clearTimeout(initialGraceTimer);
      wakeWorkersRef.current = null;
      if (generationRef.current === generation) generationRef.current += 1;
      framesMap.forEach(releaseFrame);
      framesMap.clear();
      decodingSet.clear();
      blobsRef.current = [];
      fetchStartedSet.clear();
      priorityQueueRef.current = [];
    };
  }, [count, decodeIndex, drawIndexToCanvas, enabled, getUrl]);

  // Promote deferred queue to full 536-frame streaming once streamAll turns true
  useEffect(() => {
    if (!enabled || !streamAll || isLowBandwidthConnection()) return;
    const fullOrder = buildPriorityOrder(count, false);
    const queuedSet = new Set(priorityQueueRef.current);
    for (const idx of fullOrder) {
      if (!blobsRef.current[idx] && !fetchStartedRef.current.has(idx) && !queuedSet.has(idx)) {
        priorityQueueRef.current.push(idx);
        queuedSet.add(idx);
      }
    }
    wakeWorkersRef.current?.();
  }, [count, enabled, streamAll]);

  const draw = useCallback(
    (canvas: HTMLCanvasElement | null, progress: number) => {
      if (!canvas || count <= 0) return;
      activeCanvasRef.current = canvas;
      const clamped = Math.min(1, Math.max(0, progress));
      lastProgressRef.current = clamped;
      const targetIdx = Math.round(clamped * (count - 1));
      lastIndexRef.current = targetIdx;
      manageWindow(targetIdx);
      drawIndexToCanvas(canvas, targetIdx);
    },
    [count, drawIndexToCanvas, manageWindow],
  );

  return { ready, draw, lastProgressRef };
}
