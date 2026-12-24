import { useEffect, useRef, type RefObject } from "react";

const FRAME_COUNT = 536;
const MAX_CACHE = 22;
const MAX_PENDING = 6;
// The source switches to a different phone and office camera at frame 435.
// Lock the first incoming-call shot and animate its display, not its body.
const PHONE_LOCK_FRAME = 400;
const PHONE_WAKE_FRAME = 388;
const sourceFrame = (frame: number) => frame >= PHONE_LOCK_FRAME ? PHONE_LOCK_FRAME
  : frame >= 341 && frame <= 347 ? 340
  : frame >= 106 && frame <= 111 ? 105 : frame;
// Measured against each archive image's illuminated limb, inset a few source
// pixels to omit the narrow black background fringe.
const GLOBE_RADII = [470,471,478,483,491,501,513,527,543,561,582,606,633,661,692,728,766,807,855,900,952,1011,1073];
export const openingGlobeScale = (width: number, height: number) => Math.min(width/1920, height/1080, height*.72/940);
export const openingGlobeCenterY = (height: number) => height*.54;
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
// Keep the original story timing: globe, India, city, company, doors, office,
// phone call and white handoff. Each position is reversible on scroll.
const KEYFRAMES = [
  [0, 3], [.30, 3], [.335, 6], [.37, 13], [.405, 23],
  [.435, 32], [.47, 50], [.505, 75], [.535, 90], [.545, 104], [.555, 105],
  [.562, 112], [.585, 125], [.615, 150], [.64, 185], [.662, 230], [.68, 245], [.71, 270],
  [.725, 285], [.77, 330], [.825, 385], [.872, 430], [.888, 435], [.902, 441],
  [.925, 480], [.97, 520], [.985, FRAME_COUNT], [1, FRAME_COUNT],
];

function frameAt(progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  let index = 1;
  while (index < KEYFRAMES.length - 1 && p > KEYFRAMES[index][0]) index++;
  const [a, x] = KEYFRAMES[index - 1], [b, y] = KEYFRAMES[index];
  return Math.round(x + (y - x) * (p - a) / (b - a));
}

// Coordinates measured on the 1280x720 original incoming-call image.
function drawCallScreen(ctx: CanvasRenderingContext2D, frame: number) {
  // The last few approach images still move naturally before the camera locks.
  // Track the same control on those early screen-wake frames, too.
  const approach = Math.min(1, Math.max(0, (frame - 390) / 10));
  const buttonX = 695 + 4*approach, buttonY = 515 + 5*approach;
  const buttonSize = 17 + approach;
  const show = smooth((frame - 409) / 9);
  {
    ctx.save();
    // Replace the source's video-camera symbol from the very first call frame.
    // Keep exactly the same handset icon, center and button diameter in both
    // states: the answer button changes color, rather than changing identity.
    ctx.globalAlpha = smooth((frame - PHONE_WAKE_FRAME + 1) / 3);
    ctx.fillStyle = "#49545b";
    ctx.beginPath(); ctx.arc(buttonX, buttonY, buttonSize, 0, Math.PI * 2); ctx.fill();
    const pulse = (1 + Math.sin((frame - 418) * Math.PI / 7)) / 2;
    if (show > 0) {
      ctx.globalAlpha = show;
      ctx.fillStyle = `rgba(54, 179, 106, ${.16 + pulse * .24})`;
      ctx.beginPath(); ctx.arc(buttonX, buttonY, 21 + pulse * 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3bba76";
      ctx.beginPath(); ctx.arc(buttonX, buttonY, 18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = smooth((frame - PHONE_WAKE_FRAME + 1) / 3);
    ctx.translate(buttonX - 8, buttonY - 8);
    ctx.scale(.68, .68);
    ctx.fillStyle = "#f0fff4";
    ctx.fill(new Path2D("M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.25 1.02z"));
    ctx.restore();
  }
  if (frame < 449) return;
  // The glass brightens while the camera moves into it. Never linger on a
  // flat blank phone screen, and retain the original notch while it is visible.
  const reveal = smooth((frame - 449) / 43);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(537, 175, 208, 421, 28);
  ctx.roundRect(599, 175, 82, 18, [0, 0, 8, 8]);
  ctx.clip("evenodd");
  const radius = 28 + reveal * 420;
  const glow = ctx.createRadialGradient(buttonX, buttonY, 0, buttonX, buttonY, radius);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(.64, "rgba(248,255,251,.97)");
  glow.addColorStop(1, "rgba(224,255,237,0)");
  ctx.globalAlpha = smooth((frame - 449) / 6);
  ctx.fillStyle = glow;
  ctx.fillRect(537, 175, 208, 421);
  ctx.restore();
}

// Use the existing archive directly, including its two JPEG opening frames.
// Do not crop or mask the credited satellite imagery.
const frameUrl = (frame: number) => `/frames/${String(frame).padStart(4, "0")}.${frame <= 2 ? "jpg" : "webp"}${frame >= 111 ? "?v=company-clean-3" : ""}`;
const LAST_CREDITED_FRAME = 105;

export function LegacyFrameJourney({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const cache = new Map<number, HTMLImageElement>();
    const pending = new Map<number, HTMLImageElement>();
    let disposed = false, raf = 0, target = 1, lastTarget = 1, displayed = 0;
    let direction = 1, resized = true, width = 0, height = 0;

    const draw = (index: number, image: HTMLImageElement) => {
      if (!width || !height) return;
      const w = image.naturalWidth, h = image.naturalHeight;
      // Fit the opening globe, then smoothly fill the viewport for the
      // aerial and 3D company approach from the original image sequence.
      const cover = Math.max(width / w, height / h);
      const opening = openingGlobeScale(width, height) * 1920 / w;
      // The original circular limb reaches the source image's top/bottom
      // by frame 9. Fill that dimension before the limb reaches the edge.
      const verticalZoom = smooth((index - 1) / 8);
      const zoom = smooth((index - 8) / 16);
      const verticalCover = Math.max(opening, height/h);
      // Hold the phone still during the call. Push into the glow at the same
      // time the screen brightens so a blank white handset never sits on screen.
      const phonePush = smooth((index - 453) / 42);
      const fillZoom = Math.max(width / (174 * cover), height / (350 * cover), 1);
      const phoneZoom = 1 + (fillZoom - 1) * phonePush;
      // The earlier desk approach has another source dissolve with two blank
      // phones. Move the clean shot toward the next camera position instead.
      const deskPush = index >= 341 && index <= 347 ? smooth((index - 340) / 8) : 0;
      // Let the genuine oblique aerial footage breathe on scroll. Add a small,
      // smooth forward drift through the clean drone shot, without blending the
      // satellite and office images into a double exposure.
      const droneProgress = Math.max(0, Math.min(1, (index - 112) / 45));
      const droneDrift = .055 * Math.sin(Math.PI * droneProgress);
      const scale = (opening + (verticalCover-opening)*verticalZoom + (cover-verticalCover)*zoom) * phoneZoom * (1 + .35 * deskPush + droneDrift);
      const dw = w * scale, dh = h * scale;
      const dx = (width - dw) / 2 + (1-zoom)*dw/1920;
      const baseY = (height - dh) / 2 + (1-verticalZoom)*(openingGlobeCenterY(height)-height/2+dh/1080) - 25*scale*phonePush;
      const dy = deskPush > 0 ? Math.max(height-dh, baseY-128*cover*deskPush) : baseY;
      const globe = index <= GLOBE_RADII.length;
      ctx.clearRect(0, 0, width, height);
      canvas.style.filter = globe ? "brightness(1.08) contrast(.92) saturate(1.04)" : "none";
      if (!globe) {
        ctx.fillStyle = "#fafafa";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.save();
      if (globe) {
        ctx.beginPath();
        ctx.arc(dx + dw * 959 / 1920, dy + dh * 539 / 1080, GLOBE_RADII[index-1] * dh / 1080, 0, 2*Math.PI);
        ctx.clip();
      }
      ctx.drawImage(image, dx, dy, dw, dh);
      if (index >= PHONE_WAKE_FRAME) {
        ctx.translate(dx, dy);
        ctx.scale(scale, scale);
        drawCallScreen(ctx, index);
      }
      ctx.restore();
      if (index >= 476) {
        ctx.save();
        ctx.globalAlpha = smooth((index - 476) / 20);
        ctx.fillStyle = "#fafafa";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      // Keep attribution readable if the globe mask or responsive viewport
      // cannot contain the embedded mark. The underlying archive is unchanged.
      const logoX = dx + dw * 1510 / 1920, logoY = dy + dh * 890 / 1080;
      const logoW = dw * 240 / 1920, logoH = dh * 60 / 1080;
      const logoClipped = logoX < 0 || logoY < 0 || logoX + logoW > width || logoY + logoH > height;
      const radius = globe ? GLOBE_RADII[index-1]*dh/1080 : 0;
      const centerX = dx+dw*959/1920, centerY = dy+dh*539/1080;
      const logoInsideGlobe = !globe || [[logoX,logoY],[logoX+logoW,logoY],[logoX,logoY+logoH],[logoX+logoW,logoY+logoH]].every(([x,y])=>Math.hypot(x-centerX,y-centerY)<=radius);
      const creditedFrame = sourceFrame(index);
      const separateCredit = creditedFrame >= 3 && creditedFrame <= LAST_CREDITED_FRAME && (!logoInsideGlobe || logoClipped || creditedFrame >= 104);
      // When the globe is isolated on the light backdrop, use a readable
      // text attribution rather than transplanting a large black rectangle.
      // Preserve the embedded source mark wherever it is in the actual view.
      if (separateCredit) {
        ctx.save();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const fontSize = Math.round(12 * dpr);
        ctx.font = `500 ${fontSize}px Arial`;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        const credit = "Google Earth";
        const overGlobe = globe && Math.hypot(width-70*dpr-centerX,height-26*dpr-centerY)<=radius;
        ctx.fillStyle = globe && !overGlobe ? "#49434a" : "#fff";
        if (!globe || overGlobe) { ctx.shadowColor="#000"; ctx.shadowBlur=3*dpr; }
        ctx.fillText(credit, width - 20*dpr, height - 20*dpr);
        ctx.restore();
      }
      displayed = index;
      canvas.dataset.frame = String(index);
      resized = false;
    };

    const request = (index: number, urgent = false) => {
      if (index < 1 || index > FRAME_COUNT) return;
      index = sourceFrame(index);
      if (cache.has(index) || pending.has(index)) return;
      if (pending.size >= MAX_PENDING + (urgent ? 2 : 0)) return;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = urgent ? "high" : "low";
      pending.set(index, image);
      image.onload = () => {
        pending.delete(index);
        if (disposed) return;
        cache.set(index, image);
        // Evict far-away decoded images, retaining only a nearby scroll buffer.
        while (cache.size > MAX_CACHE) {
          let farthest = -1, distance = -1;
          for (const key of cache.keys()) {
            if (key === sourceFrame(displayed) || key === sourceFrame(target)) continue;
            const d = Math.abs(key - sourceFrame(target));
            if (d > distance) { distance = d; farthest = key; }
          }
          if (farthest < 0) break;
          cache.delete(farthest);
        }
      };
      image.onerror = () => pending.delete(index);
      image.src = frameUrl(index);
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(bounds.width * dpr));
      const h = Math.max(1, Math.round(bounds.height * dpr));
      if (w !== width || h !== height) {
        canvas.width = width = w;
        canvas.height = height = h;
        resized = true;
      }
    };

    const tick = () => {
      if (disposed) return;
      // GSAP already smooths the scroll playhead. Follow it directly rather
      // than creating a second delayed playhead that can miss whole scenes.
      target = frameAt(progress.current);
      if (target !== lastTarget) direction = target > lastTarget ? 1 : -1;
      lastTarget = target;
      canvas.dataset.targetFrame = String(target);
      if (activeRef.current || displayed !== target || resized) {
        request(target, true);
        const source = sourceFrame(target);
        if (cache.has(source)) {
          if (displayed !== target || resized) draw(target, cache.get(source)!);
        } else {
          // Keep the last good image visible while its replacement loads. A
          // closer already-loaded image can bridge fast swipes without flashes.
          // Don't display a future shot and then jump back when the intended
          // frame finally decodes. Retain the displayed frame unless a cached
          // candidate lies between it and the scroll target.
          let nearest = 0;
          for (const key of cache.keys()) {
            const candidate = key === source ? target : key;
            if (candidate < Math.min(displayed || target, target) || candidate > Math.max(displayed || target, target)) continue;
            if (!nearest || Math.abs(candidate - target) < Math.abs(nearest - target)) nearest = candidate;
          }
          if (nearest && (nearest !== displayed || resized)) draw(nearest, cache.get(nearest)!);
          else if (resized && displayed && cache.has(sourceFrame(displayed))) draw(displayed, cache.get(sourceFrame(displayed))!);
        }
        if (activeRef.current) {
          // Small, directional preload window. Never decode all 536 frames.
          for (const offset of [1, 2, -1, 3, 4, -2, 5, 6, -3, 8, 10, 12]) {
            request(target + direction * offset);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    request(1, true);
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      pending.forEach(image => { image.onload = null; image.onerror = null; });
      pending.clear();
      cache.clear();
    };
  }, [progress]);

  return <div className="absolute inset-0 overflow-hidden" data-journey-renderer="image-sequence" data-frame-count={FRAME_COUNT} aria-hidden="true">
    <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
  </div>;
}



