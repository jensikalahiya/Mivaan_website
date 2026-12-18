import { ArrowRight } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { HeroCharacterScrollState } from "@/components/three/HeroCharacterStage";
import { SiteLink } from "@/components/site/chrome";
import { StageLoader } from "@/components/ui/StageLoader";
import { useFrameSequence } from "@/hooks/useFrameSequence";
import { scheduleHomeModelPrewarm } from "@/lib/modelCache";

const HeroCharacterStage = lazy(
  () => import("@/components/three/HeroCharacterStage"),
);

const TOTAL_FRAMES = 536;
const getFrameUrl = (index: number) =>
  `/frames/${String(index + 1).padStart(4, "0")}.webp`;

interface StoryBeat {
  code: string;
  title: string;
  body: string;
  align: "left" | "right";
  start: number;
  end: number;
}

const STORY_BEATS: StoryBeat[] = [
  {
    code: "01 // The problem",
    title: "Customers can't choose you if they can't find you.",
    body: "Most ambitious businesses do great work, yet stay invisible behind slow sites, weak positioning, and scattered ads.",
    align: "left",
    start: 0.34,
    end: 0.47,
  },
  {
    code: "02 // Step 1 · Get found",
    title: "We build digital experiences that convert.",
    body: "Fast, conversion-engineered websites and landing pages crafted to show up first and turn visitors into qualified inquiries.",
    align: "right",
    start: 0.49,
    end: 0.62,
  },
  {
    code: "03 // Step 2 · Get seen",
    title: "We put your brand in front of real buyers.",
    body: "Targeted Meta & Google campaigns paired with scroll-stopping creative, delivered directly to the audiences ready to buy.",
    align: "left",
    start: 0.64,
    end: 0.77,
  },
  {
    code: "04 // Step 3 · Scale up",
    title: "Then your growth compounds on repeat.",
    body: "Sharp funnel architecture, creative testing, and transparent reporting keep leads flowing while you run your business.",
    align: "right",
    start: 0.79,
    end: 0.92,
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Unified Hero + Story Film section for MIVAAN across both light & dark themes:
 *  1. Landing (`0.00`): Theme-aware backdrop (`bg-white dark:bg-[#050507]`) with
 *     the Earth cutout from `0001.webp` positioned at right-side center at 50% scale,
 *     plus 3D `Model.fbx` greeting beside "We don't do Just advertising."
 *  2. Push (`0.004..0.116`): Character turns & places hands on "g" (`0.004..0.036`),
 *     then pushes the headline off left in 1:1 sync (`0.036..0.116`) to reveal Manifesto.
 *  3. Earth Merge (`0.02..0.295`): The 50% Earth smoothly glides from right-center to
 *     dead-center at 100% scale, merging pixel-for-pixel into `0001.webp` as the
 *     theme backdrop dissolves into the 536-frame Earth zoom film (`0001..0536.webp`).
 *  4. Exit (`0.945..1.00`): Transitions cleanly into the Push Desk section below.
 */
export function HeroScrollFilm() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroBackdropRef = useRef<HTMLDivElement | null>(null);
  const earthGlobeWrapRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const gLetterRef = useRef<HTMLSpanElement | null>(null);
  const manifestoWrapRef = useRef<HTMLDivElement | null>(null);
  const ghostParallaxRef = useRef<HTMLDivElement | null>(null);
  const solidParallaxRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const filmScrimRef = useRef<HTMLDivElement | null>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const exitVeilRef = useRef<HTMLDivElement | null>(null);

  const heroCharScrollRef = useRef<HeroCharacterScrollState>({
    overallProgress: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const sizeRef = useRef({ width: 1440, height: 900 });
  const targetFilmProgressRef = useRef(0);
  const smoothFilmProgressRef = useRef(0);
  const lastDrawnProgressRef = useRef(-1);
  const activeBeatRef = useRef(-1);

  const [inView, setInView] = useState(true);
  const [heroCharActive, setHeroCharActive] = useState(true);
  const [heroCharMounted, setHeroCharMounted] = useState(true);
  const [heroInteractive, setHeroInteractive] = useState(true);
  const [streamFullFilm, setStreamFullFilm] = useState(false);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { ready, draw } = useFrameSequence({
    count: TOTAL_FRAMES,
    getUrl: getFrameUrl,
    enabled: true,
    streamAll: streamFullFilm,
  });

  // Keep 3D character synced to the exact "g" element in "advertising."
  useEffect(() => {
    heroCharScrollRef.current.targetEl = gLetterRef.current;
  }, []);

  // Start background film streaming & downstream 3D cache warming gently after initial paint
  useEffect(() => {
    const cancelPrewarm = scheduleHomeModelPrewarm();
    const timer = window.setTimeout(() => setStreamFullFilm(true), 2400);
    return () => {
      cancelPrewarm();
      window.clearTimeout(timer);
    };
  }, []);

  // Draw initial / resized frame cleanly whenever canvas size changes or first frame decodes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;
    draw(canvas, smoothFilmProgressRef.current);

    const onResize = () => {
      if (canvasRef.current) {
        draw(canvasRef.current, smoothFilmProgressRef.current);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [draw, ready]);

  useEffect(() => {
    const container = sectionRef.current;
    const stage = stageRef.current;
    if (!container) return;

    const updateSize = () => {
      if (!stage) return;
      sizeRef.current.width = Math.max(1, stage.clientWidth);
      sizeRef.current.height = Math.max(1, stage.clientHeight);
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "250px 0px" },
    );
    io.observe(container);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionMq.matches);
    if (motionMq.matches) {
      return () => {
        window.removeEventListener("resize", updateSize);
        io.disconnect();
      };
    }

    let cancelled = false;
    let rafId = 0;
    let cleanupGsap: (() => void) | null = null;

    // Smooth 60fps canvas frame interpolation so rapid or stepped wheel events glide cleanly
    const renderLoop = () => {
      if (cancelled) return;
      const target = targetFilmProgressRef.current;
      const prev = smoothFilmProgressRef.current;
      const next = prev + (target - prev) * 0.16;
      smoothFilmProgressRef.current =
        Math.abs(target - next) < 0.0002 ? target : next;

      if (
        canvasRef.current &&
        Math.abs(smoothFilmProgressRef.current - lastDrawnProgressRef.current) >
          0.00025
      ) {
        lastDrawnProgressRef.current = smoothFilmProgressRef.current;
        draw(canvasRef.current, smoothFilmProgressRef.current);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };
    rafId = window.requestAnimationFrame(renderLoop);

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const isDesktop = window.matchMedia("(min-width: 768px)").matches;
          const initialEarthX = isDesktop ? 24 : 15;

          const tl = gsap.timeline({
            onUpdate: () => {
              heroCharScrollRef.current.overallProgress = tl.progress();
            },
            scrollTrigger: {
              trigger: container,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.45,
              onUpdate: (self) => {
                const p = self.progress;

                // Map 536 film frames cleanly across [0.295 .. 0.94] after Earth merges to center
                targetFilmProgressRef.current = clamp01((p - 0.295) / 0.645);

                if (p > 0.005) {
                  setStreamFullFilm((prev) => (prev ? prev : true));
                }

                const charVisible = p <= 0.14;
                setHeroCharActive((prev) =>
                  prev === charVisible ? prev : charVisible,
                );

                // Unmount Hero WebGL context once far past character exit to stay well under GPU context limits
                setHeroCharMounted((prev) => {
                  if (p > 0.28) return false;
                  if (p <= 0.22) return true;
                  return prev;
                });

                const stillInteractive = p < 0.015;
                setHeroInteractive((prev) => {
                  if (prev && !stillInteractive) {
                    const activeEl = document.activeElement as HTMLElement | null;
                    if (activeEl && heroCopyRef.current?.contains(activeEl)) {
                      activeEl.blur();
                    }
                  }
                  return prev === stillInteractive ? prev : stillInteractive;
                });

                let beatIdx = -1;
                for (let i = 0; i < STORY_BEATS.length; i++) {
                  if (p >= STORY_BEATS[i].start && p <= STORY_BEATS[i].end) {
                    beatIdx = i;
                    break;
                  }
                }
                if (beatIdx !== activeBeatRef.current) {
                  activeBeatRef.current = beatIdx;
                  setActiveBeat(beatIdx);
                }
              },
            },
          });

          // 1. Scroll cue fades early once user begins scrolling (0.005 -> 0.035)
          tl.fromTo(
            scrollCueRef.current,
            { opacity: 1, y: 0 },
            { opacity: 0, y: 12, ease: "power2.out", duration: 0.03 },
            0.005,
          );

          // 2. Model places hands on "g" (0.004 -> 0.036), then pushes "We don't do Just advertising." off left in 1:1 sync (0.036 -> 0.116)
          tl.fromTo(
            heroCopyRef.current,
            { xPercent: 0, skewX: 0 },
            { xPercent: -125, skewX: -3, ease: "power1.inOut", duration: 0.08 },
            0.036,
          );
          tl.fromTo(
            heroCopyRef.current,
            { opacity: 1 },
            { opacity: 0, ease: "power1.in", duration: 0.026 },
            0.09,
          );

          // 3. Earth globe glides smoothly from right-side center (50% scale) to dead-center (100% scale) (0.02 -> 0.24)
          tl.fromTo(
            earthGlobeWrapRef.current,
            { xPercent: initialEarthX, yPercent: 0, scale: 0.5 },
            {
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              ease: "power2.inOut",
              duration: 0.22,
            },
            0.02,
          );

          // 4. Manifesto glides cleanly into place AFTER headline and character exit (0.122 -> 0.177)
          tl.fromTo(
            manifestoWrapRef.current,
            { opacity: 0, x: 56, scale: 0.95 },
            { opacity: 1, x: 0, scale: 1, ease: "power2.out", duration: 0.055 },
            0.122,
          );

          // 5. Manifesto exits & theme backdrop dissolves cleanly into the centered Frame 0001 Earth (0.225 -> 0.295)
          tl.to(
            manifestoWrapRef.current,
            { opacity: 0, scale: 0.42, ease: "power2.inOut", duration: 0.065 },
            0.225,
          );
          tl.fromTo(
            heroBackdropRef.current,
            { opacity: 1 },
            { opacity: 0, ease: "power2.inOut", duration: 0.065 },
            0.225,
          );
          tl.fromTo(
            earthGlobeWrapRef.current,
            { opacity: 1 },
            { opacity: 0, ease: "power1.inOut", duration: 0.03 },
            0.27,
          );

          // 6. Subtle gradient scrim beneath film captions during frames (0.31 -> 0.94)
          tl.fromTo(
            filmScrimRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.out", duration: 0.05 },
            0.31,
          );

          // 7. Four alternating story captions synchronized to the 4 film chapters
          STORY_BEATS.forEach((beat, idx) => {
            const el = beatRefs.current[idx];
            if (!el) return;
            const fadeInDur = 0.035;
            const fadeOutDur = 0.035;
            tl.fromTo(
              el,
              { autoAlpha: 0, y: 26 },
              { autoAlpha: 1, y: 0, ease: "power2.out", duration: fadeInDur },
              beat.start,
            );
            tl.to(
              el,
              { autoAlpha: 0, y: -20, ease: "power2.in", duration: fadeOutDur },
              beat.end - fadeOutDur,
            );
          });

          // 8. Smooth exit handoff into PushDeskSection (0.945 -> 1.00)
          tl.fromTo(
            exitVeilRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.inOut", duration: 0.055 },
            0.945,
          );
        }, container);

        cleanupGsap = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateSize);
      io.disconnect();
      cleanupGsap?.();
    };
  }, [draw]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const { width, height } = sizeRef.current;
    const cx = Math.max(-1, Math.min(1, (e.clientX / width) * 2 - 1));
    const cy = Math.max(-1, Math.min(1, -((e.clientY / height) * 2 - 1)));
    heroCharScrollRef.current.pointerX = cx;
    heroCharScrollRef.current.pointerY = cy;
    const sx = cx * 12;
    const sy = -cy * 8;
    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = `translate3d(${(-sx * 0.9).toFixed(1)}px, ${(-sy * 0.9).toFixed(1)}px, 0)`;
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = `translate3d(${(sx * 0.45).toFixed(1)}px, ${(sy * 0.45).toFixed(1)}px, 0)`;
    }
  };

  const handlePointerLeave = () => {
    heroCharScrollRef.current.pointerX = 0;
    heroCharScrollRef.current.pointerY = 0;
    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="MIVAAN Digital Solutions Hero & Story Film"
      className={`relative bg-white transition-colors duration-300 dark:bg-[#050507] ${
        reducedMotion ? "h-auto" : "h-[600svh] lg:h-[740svh]"
      }`}
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={
          reducedMotion
            ? "relative min-h-[100svh] w-full overflow-hidden"
            : "sticky top-0 h-[100svh] w-full overflow-hidden"
        }
      >
        {/* LAYER A: Scroll-Scrubbed 536-Frame Film Canvas (0001..0536.webp) */}
        <div
          ref={canvasWrapRef}
          style={{ willChange: "transform" }}
          className="pointer-events-none absolute inset-0 z-[1] transform-gpu"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="h-full w-full"
          />
        </div>

        {/* Subtle Gradient Scrim for Film Beat Legibility */}
        <div
          ref={filmScrimRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgba(5,5,7,0.58)_0%,rgba(5,5,7,0.08)_36%,rgba(5,5,7,0.12)_64%,rgba(5,5,7,0.74)_100%)]"
        />

        {/* LAYER B1: Theme-Aware Hero Backdrop (dissolves cleanly as Earth reaches center) */}
        <div
          ref={heroBackdropRef}
          aria-hidden="true"
          style={{ willChange: "opacity" }}
          className="pointer-events-none absolute inset-0 z-[3] bg-white transition-colors duration-300 dark:bg-[#050507]"
        >
          <div
            className="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
              backgroundSize: "20% 100%",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_50%,rgba(227,6,19,0.08),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_72%_50%,rgba(227,6,19,0.18),transparent_58%)]" />
        </div>

        {/* LAYER B2: Masked Earth Globe from Frame 0001 (starts right-center at 50% scale, glides to center & merges into Film) */}
        <div
          ref={earthGlobeWrapRef}
          aria-hidden="true"
          style={{ willChange: "transform, opacity" }}
          className="pointer-events-none absolute inset-0 z-[4] flex transform-gpu items-center justify-center overflow-visible"
        >
          <div
            className="relative aspect-video min-h-full min-w-full shrink-0"
            style={{
              maskImage:
                "radial-gradient(circle closest-side at 50% 50%, #000 81%, rgba(0,0,0,0.6) 84%, transparent 87%)",
              WebkitMaskImage:
                "radial-gradient(circle closest-side at 50% 50%, #000 81%, rgba(0,0,0,0.6) 84%, transparent 87%)",
            }}
          >
            <img
              src="/frames/0001.webp"
              alt=""
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* LAYER C: Interactive 3D Character (Model.fbx greets, places hands on "g", then pushes headline left) */}
        {heroCharMounted && (
          <Suspense
            fallback={
              <div className="pointer-events-none absolute inset-0 z-[8] flex items-end justify-end p-6 sm:p-10">
                <StageLoader label="Loading 3D host" className="min-h-0 w-auto" />
              </div>
            }
          >
            <HeroCharacterStage
              scrollRef={heroCharScrollRef}
              active={inView && heroCharActive}
            />
          </Suspense>
        )}

        {/* LAYER D: "We don't do Just advertising." Headline (pushed off left by Model.fbx) */}
        <div
          ref={heroCopyRef}
          style={{ willChange: "transform, opacity" }}
          className={`page-shell absolute inset-0 z-10 flex transform-gpu flex-col justify-center pb-24 pt-20 sm:pb-28 sm:pt-24 ${
            heroInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div className="relative w-full">
              <div className="relative">
                <div
                  ref={ghostParallaxRef}
                  aria-hidden="true"
                  className="pointer-events-none select-none will-change-transform"
                >
                  <p className="hero-stroke-ghost font-display font-black uppercase !leading-[1.0] tracking-[-0.03em] opacity-80">
                    <span className="block pb-[0.04em] text-[clamp(2.25rem,min(7.4vw,10.5svh),6.8rem)]">
                      We don&apos;t do
                    </span>
                    <span className="block pb-[0.04em] text-[clamp(2.25rem,min(7.4vw,10.5svh),6.8rem)]">
                      Just
                    </span>
                    <span className="block pb-[0.12em] text-[clamp(2.65rem,min(9.2vw,13svh),8.6rem)]">
                      advertising.
                    </span>
                  </p>
                </div>

                <div
                  ref={solidParallaxRef}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-center will-change-transform"
                >
                  <h1 className="font-display font-black uppercase !leading-[1.0] tracking-[-0.03em]">
                    <span className="block pb-[0.04em]">
                      <span
                        className="jungle-title-zoom hero-ember-text block text-[clamp(2.25rem,min(7.4vw,10.5svh),6.8rem)]"
                        style={{ animationDelay: "80ms" }}
                      >
                        We don&apos;t do
                      </span>
                    </span>
                    <span className="block pb-[0.04em]">
                      <span
                        className="jungle-title-zoom hero-ember-text block text-[clamp(2.25rem,min(7.4vw,10.5svh),6.8rem)]"
                        style={{ animationDelay: "180ms" }}
                      >
                        Just
                      </span>
                    </span>
                    <span className="block">
                      <span
                        className="jungle-title-zoom hero-ember-text block pb-[0.12em] text-[clamp(2.65rem,min(9.2vw,13svh),8.6rem)]"
                        style={{ animationDelay: "300ms" }}
                      >
                        advertisin<span ref={gLetterRef}>g</span>.
                      </span>
                    </span>
                  </h1>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
                <SiteLink
                  href="/contact"
                  className="group inline-flex items-center gap-2.5 bg-[#E30613] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_14px_40px_-10px_rgba(227,6,19,0.55)] transition-all duration-300 hover:bg-[#B1050F] sm:px-6 sm:py-3.5"
                >
                  Start a Project
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </SiteLink>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER E: Manifesto Revealed as Headline Is Pushed Off, Then Fades as Earth Merges */}
        <div
          ref={manifestoWrapRef}
          style={{ opacity: 0, willChange: "transform, opacity" }}
          className="page-shell pointer-events-none absolute inset-0 z-10 flex transform-gpu flex-col justify-center py-16 sm:py-24"
        >
          <div className="w-full">
            <div className="flex items-end justify-between gap-4">
              <span className="hidden items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#0A0A0A]/75 dark:text-white/75 sm:inline-flex sm:text-sm">
                <span className="h-px w-10 bg-[#E30613]" />
                Our Philosophy
              </span>
              <span className="ml-auto font-serif text-[clamp(3.25rem,8.5vw,7.5rem)] leading-none tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Manifesto
              </span>
            </div>

            <div className="mt-8 flex flex-col justify-between gap-8 sm:mt-10 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-6 rounded-2xl border border-black/10 bg-white/80 p-6 backdrop-blur-sm dark:border-white/10 dark:bg-black/50 sm:p-8">
                <p className="border-l-2 border-[#E30613] pl-5 text-lg italic leading-relaxed text-[#0A0A0A] dark:text-white sm:pl-6 sm:text-xl md:text-2xl">
                  We don&apos;t do advertising. We identify a goal, sort through
                  the possibilities and find ways. With heart and mind, we see the
                  people behind the audience, form messages and pour them into
                  stories and experiences.
                </p>
                <p className="pl-5 text-base italic leading-relaxed text-neutral-600 dark:text-white/60 sm:pl-6 sm:text-lg md:text-xl">
                  Strategy, creative direction, performance media, and web systems —
                  engineered under one roof to compound trust.
                </p>
              </div>

              <div className="hidden items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#0A0A0A]/70 dark:text-white/70 lg:flex">
                <span>Keep scrolling to zoom in</span>
                <span className="flex h-7 w-4 justify-center border border-black/25 p-1 dark:border-white/25">
                  <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        {!reducedMotion && (
          <div
            ref={scrollCueRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-24"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#0A0A0A]/75 dark:text-white/75">
              Scroll
            </span>
            <span className="h-5 w-px bg-gradient-to-b from-[#E30613] to-transparent" />
          </div>
        )}

        {/* LAYER F: 4 Alternating Story Captions Over the Scrubbed Frames */}
        {!reducedMotion &&
          STORY_BEATS.map((beat, idx) => (
            <div
              key={beat.code}
              ref={(el) => {
                beatRefs.current[idx] = el;
              }}
              style={{
                opacity: 0,
                visibility: "hidden",
                willChange: "transform, opacity",
              }}
              className={`pointer-events-none absolute z-20 max-w-[520px] transform-gpu text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.65)] ${
                beat.align === "right"
                  ? "inset-x-5 top-20 text-left lg:inset-x-auto lg:bottom-24 lg:right-[clamp(48px,6vw,96px)] lg:top-auto lg:text-right"
                  : "inset-x-5 top-20 text-left lg:bottom-24 lg:left-[clamp(24px,5vw,72px)] lg:right-auto lg:top-auto"
              }`}
            >
              <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-[#F9232F]">
                {beat.code}
              </span>
              <h2 className="font-display mt-2.5 text-[clamp(1.75rem,3.8vw,3.75rem)] leading-[1.03] text-white text-balance">
                {beat.title}
              </h2>
              <p
                className={`mt-3 max-w-[420px] text-sm leading-relaxed text-white/90 sm:text-base ${
                  beat.align === "right" ? "lg:ml-auto" : ""
                }`}
              >
                {beat.body}
              </p>
            </div>
          ))}

        {/* Right-Side 4-Chapter Progress Bars */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-[clamp(16px,2.4vw,34px)] top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2.5 transition-opacity duration-300 lg:flex ${
              activeBeat >= 0 ? "opacity-100" : "opacity-0"
            }`}
          >
            {STORY_BEATS.map((beat, idx) => (
              <span
                key={beat.code}
                className={`w-[3px] rounded-full transition-all duration-300 ${
                  activeBeat === idx ? "h-11 bg-[#E30613]" : "h-6 bg-white/35"
                }`}
              />
            ))}
          </div>
        )}

        {/* Seamless Exit Veil into PushDeskSection */}
        <div
          ref={exitVeilRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-white transition-colors duration-300 dark:bg-black"
        />
      </div>
    </section>
  );
}
