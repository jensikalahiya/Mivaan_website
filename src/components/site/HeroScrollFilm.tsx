import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteLink } from "@/components/site/chrome";
import { useFrameSequence } from "@/hooks/useFrameSequence";
import { useTheme } from "@/lib/theme-context";

const TOTAL_FRAMES = 598;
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
    start: 0.16,
    end: 0.33,
  },
  {
    code: "02 // Step 1 · Get found",
    title: "We build digital experiences that convert.",
    body: "Fast, conversion-engineered websites and landing pages crafted to show up first and turn visitors into qualified inquiries.",
    align: "right",
    start: 0.36,
    end: 0.53,
  },
  {
    code: "03 // Step 2 · Get seen",
    title: "We put your brand in front of real buyers.",
    body: "Targeted Meta & Google campaigns paired with scroll-stopping creative, delivered directly to the audiences ready to buy.",
    align: "left",
    start: 0.56,
    end: 0.73,
  },
  {
    code: "04 // Step 3 · Scale up",
    title: "Then your growth compounds on repeat.",
    body: "Sharp funnel architecture, creative testing, and transparent reporting keep leads flowing while you run your business.",
    align: "right",
    start: 0.76,
    end: 0.92,
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * LegacyLinQ-inspired Hero + 598-frame WebP scroll-scrubbed film section for MIVAAN.
 * Cross-dissolves seamlessly from the theme-aware Hero video into frames 0001..0598.
 */
export function HeroScrollFilm() {
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroVideoWrapRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const ghostParallaxRef = useRef<HTMLDivElement | null>(null);
  const solidParallaxRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const filmScrimRef = useRef<HTMLDivElement | null>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const exitVeilRef = useRef<HTMLDivElement | null>(null);

  const sizeRef = useRef({ width: 1440, height: 900 });
  const targetFilmProgressRef = useRef(0);
  const smoothFilmProgressRef = useRef(0);
  const lastDrawnProgressRef = useRef(-1);
  const activeBeatRef = useRef(-1);

  const [inView, setInView] = useState(true);
  const [heroInteractive, setHeroInteractive] = useState(true);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { ready, draw } = useFrameSequence({
    count: TOTAL_FRAMES,
    getUrl: getFrameUrl,
    enabled: true,
  });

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

  // Pause hero background video when scrolled off-screen or reduced motion is enabled
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (reducedMotion || !inView) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [inView, reducedMotion, theme]);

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
      smoothFilmProgressRef.current = Math.abs(target - next) < 0.0002 ? target : next;

      if (
        canvasRef.current &&
        Math.abs(smoothFilmProgressRef.current - lastDrawnProgressRef.current) > 0.00025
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
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: container,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.45,
              onUpdate: (self) => {
                const p = self.progress;
                // Map film frames 0001..0598 smoothly across [0.09 .. 0.94]
                targetFilmProgressRef.current = clamp01((p - 0.09) / 0.85);

                const stillInteractive = p < 0.08;
                setHeroInteractive((prev) =>
                  prev === stillInteractive ? prev : stillInteractive,
                );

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

          // 1. Hero copy & scroll cue lift and fade out cleanly (0.00 -> 0.08)
          tl.fromTo(
            heroCopyRef.current,
            { opacity: 1, y: 0, scale: 1 },
            { opacity: 0, y: -44, scale: 1.03, ease: "power2.inOut", duration: 0.08 },
            0.005,
          );
          tl.fromTo(
            scrollCueRef.current,
            { opacity: 1, y: 0 },
            { opacity: 0, y: 12, ease: "power2.out", duration: 0.05 },
            0.005,
          );

          // 2. Hero background video dissolves cleanly into Frame 0001.webp (0.05 -> 0.14)
          tl.fromTo(
            heroVideoWrapRef.current,
            { opacity: 1, scale: 1 },
            { opacity: 0, scale: 1.06, ease: "power2.inOut", duration: 0.09 },
            0.05,
          );

          // 3. Subtle dark gradient scrim beneath film captions (0.12 -> 0.94)
          tl.fromTo(
            filmScrimRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.out", duration: 0.06 },
            0.12,
          );

          // 4. Four alternating story captions synchronized to the 4 film chapters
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

          // 5. Clean exit veil into the next section (0.93 -> 1.00)
          tl.fromTo(
            exitVeilRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.inOut", duration: 0.07 },
            0.93,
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
        {/* LAYER A: Scroll-Scrubbed 598-Frame Film Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        />

        {/* Subtle Gradient Scrim for Caption Legibility */}
        <div
          ref={filmScrimRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgba(5,5,7,0.58)_0%,rgba(5,5,7,0.08)_36%,rgba(5,5,7,0.12)_64%,rgba(5,5,7,0.74)_100%)]"
        />

        {/* LAYER B: Theme-Aware Hero Video Background (dissolves cleanly into Frame 0001) */}
        <div
          ref={heroVideoWrapRef}
          aria-hidden="true"
          style={{ willChange: "transform, opacity" }}
          className="pointer-events-none absolute inset-0 z-[5] transform-gpu bg-white dark:bg-[#050507]"
        >
          <video
            key={theme}
            ref={heroVideoRef}
            src={theme === "dark" ? "/assets/hero-dark.mp4" : "/assets/hero.mp4"}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 opacity-[0.38] dark:opacity-[0.24]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
              backgroundSize: "20% 100%",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/10 to-white/45 dark:from-[#050507]/45 dark:via-transparent dark:to-[#050507]/60" />
        </div>

        {/* LAYER C: Hero Headline + Positioning Copy + CTAs */}
        <div
          ref={heroCopyRef}
          style={{ willChange: "transform, opacity" }}
          className={`page-shell absolute inset-0 z-10 flex transform-gpu flex-col justify-center pb-24 pt-20 sm:pb-28 sm:pt-24 ${
            heroInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
            <div className="relative w-full">
              <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-black/15 bg-white/75 px-3.5 py-1.5 backdrop-blur-md dark:border-white/15 dark:bg-black/55">
                <span className="h-2 w-2 rounded-full bg-[#E30613]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#0A0A0A] dark:text-white/90 sm:text-[11px]">
                  MIVAAN Digital Solutions
                </span>
              </div>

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
                        advertising.
                      </span>
                    </span>
                  </h1>
                </div>
              </div>
            </div>

            <div className="max-w-md rounded-2xl border border-black/10 bg-white/75 p-5 backdrop-blur-md dark:border-white/15 dark:bg-black/55 sm:p-6 lg:mb-3 lg:ml-auto">
              <p className="text-sm leading-relaxed text-[#18181B] dark:text-[#E4E4E7] sm:text-base">
                We build high-converting websites, run performance Meta &amp; Google
                campaigns, and engineer brand systems that turn attention into real
                pipeline.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <SiteLink
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#0A0A0A] dark:hover:bg-white dark:hover:text-black"
                >
                  Start a Project
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </SiteLink>
                <a
                  href="#portfolio"
                  className="inline-flex items-center rounded-full border border-black/20 bg-white/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition hover:border-[#E30613] hover:text-[#E30613] dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:border-[#E30613]"
                >
                  See the Work
                </a>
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

        {/* LAYER D: 4 Alternating Story Captions Over the Scrubbed Frames */}
        {!reducedMotion &&
          STORY_BEATS.map((beat, idx) => (
            <div
              key={beat.code}
              ref={(el) => {
                beatRefs.current[idx] = el;
              }}
              style={{ opacity: 0, visibility: "hidden", willChange: "transform, opacity" }}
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
                  activeBeat === idx
                    ? "h-11 bg-[#E30613]"
                    : "h-6 bg-white/35"
                }`}
              />
            ))}
          </div>
        )}

        {/* Clean Exit Veil into Pricing Section */}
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
