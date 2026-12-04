import { RotateCcw } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { UnifiedTunnelState } from "@/components/three/UnifiedTunnelStage";
import { useTheme } from "@/lib/theme-context";
import { sceneState, triggerSceneBurst } from "@/utils/sceneState";

const UnifiedTunnelStage = lazy(
  () => import("@/components/three/UnifiedTunnelStage"),
);

const CLAP_BEATS = [
  {
    code: "01 // AUDIT & BRIEF",
    title: "Standing ovation starts with sharp strategy.",
    text: "We diagnose your funnel leaks and clarify your positioning before shipping a single creative.",
  },
  {
    code: "02 // CLAP-WORTHY LAUNCH",
    title: "Built to convert, applauded by revenue.",
    text: "High-intent Meta & Google campaigns paired with responsive web builds engineered for real pipeline.",
  },
  {
    code: "03 // COMPOUNDING MOMENTUM",
    title: "Sit back while systems scale seamlessly.",
    text: "Continuous creative testing, optimization, and transparent reporting keep performance rising.",
  },
] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Unified single-viewport Nested Depth Tunnel running inside ONE WebGL Canvas.
 * Smooth compositor-only transforms eliminate layer repaints and scroll lag.
 */
export function NestedExperienceTunnel() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const sizeRef = useRef({ width: 1440, height: 900 });

  // Layer 0 refs (Outside: Ember Title + Holding/Laptop)
  const titleLayerRef = useRef<HTMLDivElement | null>(null);
  const ghostParallaxRef = useRef<HTMLDivElement | null>(null);
  const solidParallaxRef = useRef<HTMLDivElement | null>(null);

  // Layer 1 refs (Inside Laptop: #050507 Screen Backdrop + Manifesto)
  const screenBackdropRef = useRef<HTMLDivElement | null>(null);
  const layer1Ref = useRef<HTMLDivElement | null>(null);

  // Layer 2 refs (Deeper Inside: Push Desk Copy)
  const layer2Ref = useRef<HTMLDivElement | null>(null);
  const pushTitleOneRef = useRef<HTMLDivElement | null>(null);
  const pushTitleTwoRef = useRef<HTMLDivElement | null>(null);

  // Layer 3 refs (Inside Studio: Clap & Chair Copy + Exit Mist)
  const layer3Ref = useRef<HTMLDivElement | null>(null);
  const exitVeilRef = useRef<HTMLDivElement | null>(null);

  // Single 60fps mutable state read directly by the unified WebGL Canvas (zero React re-renders)
  const tunnelRef = useRef<UnifiedTunnelState>({
    progress: 0,
    pointerX: 0,
    pointerY: 0,
    burst: 0,
    screenWorldX: 0,
    screenWorldY: 0,
    screenWorldZ: 0,
    clapStandArc: 0,
  });

  const clapTriggeredRef = useRef(false);
  const [inView, setInView] = useState(true);
  const [clapTriggered, setClapTriggered] = useState(false);
  const [clapPlayCount, setClapPlayCount] = useState(0);
  const [clapBeat, setClapBeat] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    sceneState.isHomeRoute = true;
    const container = containerRef.current;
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
    if (motionMq.matches) {
      clapTriggeredRef.current = true;
      setClapTriggered(true);
      return () => {
        window.removeEventListener("resize", updateSize);
        io.disconnect();
      };
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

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
              scrub: 0.65,
              onUpdate: (self) => {
                const p = self.progress;
                tunnelRef.current.progress = p;
                // Keep HeroRibbon strictly inside Layer 1 (0.25 -> 0.495) with smooth ramp in & out
                const l1In = clamp01((p - 0.25) / 0.065);
                const l1Out = clamp01((0.495 - p) / 0.06);
                sceneState.portalDiveProgress =
                  p >= 0.25 && p <= 0.495 ? Math.min(l1In, l1Out) : 0;
                sceneState.scrollProgress = clamp01((p - 0.26) / 0.23);

                if (p >= 0.785 && !clapTriggeredRef.current) {
                  clapTriggeredRef.current = true;
                  setClapTriggered(true);
                }
              },
            },
          });

          // --- LAYER 0 (0.00 -> 0.24): Hero ember title exits, camera dives into laptop ---
          tl.fromTo(
            titleLayerRef.current,
            { opacity: 1, y: 0, scale: 1 },
            { opacity: 0, y: -40, scale: 1.06, ease: "power2.inOut", duration: 0.08 },
            0.02,
          );

          // --- INSIDE-SCREEN BACKDROP (0.13 -> 0.22): Full dark backdrop before Layer 1 enters ---
          tl.fromTo(
            screenBackdropRef.current,
            { opacity: 0, scale: 0.78 },
            {
              opacity: 1,
              scale: 1,
              ease: "power2.inOut",
              duration: 0.09,
            },
            0.13,
          );

          // --- LAYER 1 (0.265 -> 0.485): Inside Laptop Manifesto (starts after Layer 0 completes) ---
          tl.fromTo(
            layer1Ref.current,
            { opacity: 0, scale: 0.94, y: 18 },
            { opacity: 1, scale: 1, y: 0, ease: "power2.out", duration: 0.06 },
            0.265,
          );
          tl.to(
            layer1Ref.current,
            { opacity: 0, scale: 1.06, y: -18, ease: "power2.inOut", duration: 0.055 },
            0.43,
          );

          // --- LAYER 2 (0.525 -> 0.75): Deeper Inside Studio (starts after Layer 1 completes) ---
          tl.fromTo(
            layer2Ref.current,
            { opacity: 0, scale: 0.95 },
            { opacity: 1, scale: 1, ease: "power2.out", duration: 0.04 },
            0.525,
          );
          tl.fromTo(
            pushTitleOneRef.current,
            { opacity: 1, y: 0 },
            { opacity: 0, y: -24, ease: "power2.inOut", duration: 0.04 },
            0.585,
          );
          tl.fromTo(
            pushTitleTwoRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, ease: "power2.out", duration: 0.04 },
            0.625,
          );
          tl.to(
            layer2Ref.current,
            { opacity: 0, scale: 1.06, ease: "power2.inOut", duration: 0.04 },
            0.71,
          );

          // --- LAYER 3 (0.785 -> 1.00): Inside Execution — Clap & Chair (starts after Layer 2 completes) ---
          tl.fromTo(
            layer3Ref.current,
            { autoAlpha: 0, scale: 0.95 },
            { autoAlpha: 1, scale: 1, ease: "power2.out", duration: 0.05 },
            0.785,
          );
          tl.fromTo(
            exitVeilRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.inOut", duration: 0.07 },
            0.93,
          );
        }, container);

        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      window.removeEventListener("resize", updateSize);
      io.disconnect();
      cleanup?.();
    };
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !inView) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [inView, theme]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const { width, height } = sizeRef.current;
    const nx = (e.clientX / width) * 2 - 1;
    const ny = -((e.clientY / height) * 2 - 1);
    const cx = Math.max(-1, Math.min(1, nx));
    const cy = Math.max(-1, Math.min(1, ny));

    tunnelRef.current.pointerX = cx;
    tunnelRef.current.pointerY = cy;
    sceneState.pointerX = cx;
    sceneState.pointerY = cy;

    // Direct transform update on parallax layers avoids global CSS var cascade & repaint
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
    tunnelRef.current.pointerX = 0;
    tunnelRef.current.pointerY = 0;
    sceneState.pointerX = 0;
    sceneState.pointerY = 0;
    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  const currentBeat = CLAP_BEATS[clapBeat] ?? CLAP_BEATS[0];

  return (
    <section
      id="home"
      ref={containerRef}
      onClick={() => {
        triggerSceneBurst(0.95);
        tunnelRef.current.burst = 1;
      }}
      className="relative h-[680svh] bg-white transition-colors duration-300 dark:bg-[#0A0A0A]"
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
      >
        {/* Theme-aware Hero Video Background (Light: hero.mp4, Dark: hero-dark.mp4) */}
        <video
          key={theme}
          ref={heroVideoRef}
          src={theme === "dark" ? "/assets/hero-dark.mp4" : "/assets/hero.mp4"}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover"
        />

        {/* Architectural Base Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] opacity-[0.4] dark:opacity-[0.26]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
            backgroundSize: "20% 100%",
          }}
        />

        {/* Inside-Screen Dark World Backdrop (#050507 + Radial Aura) */}
        <div
          ref={screenBackdropRef}
          style={{ opacity: 0, willChange: "transform, opacity" }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] transform-gpu bg-[#050507]"
        >
          <div
            className="absolute inset-0 opacity-[0.2]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "20% 100%",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(227,6,19,0.28),transparent_65%)]" />
        </div>

        {/* Single Unified WebGL Canvas powering all 4 layers with zero context switching */}
        <Suspense fallback={null}>
          <UnifiedTunnelStage
            tunnelRef={tunnelRef}
            active={inView}
            clapTriggered={clapTriggered}
            clapPlayCount={clapPlayCount}
            onBeatChange={setClapBeat}
          />
        </Suspense>

        {/* LAYER 0 HTML: Ember Display Headline */}
        <div
          ref={titleLayerRef}
          style={{ willChange: "transform, opacity" }}
          className="page-shell pointer-events-none absolute inset-0 z-10 flex transform-gpu flex-col justify-center pb-10 pt-24 sm:pt-28"
        >
          <div className="relative my-auto w-full lg:max-w-[74%]">
            <div
              ref={ghostParallaxRef}
              aria-hidden="true"
              className="pointer-events-none select-none will-change-transform"
            >
              <p className="hero-stroke-ghost font-display font-black uppercase !leading-[1.02] tracking-[-0.03em] opacity-80">
                <span className="block pb-[0.04em] text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]">
                  We don&apos;t do
                </span>
                <span className="block pb-[0.04em] text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]">
                  Just
                </span>
                <span className="block pb-[0.14em] text-[clamp(2.6rem,min(10.2vw,14.5svh),10rem)]">
                  advertising.
                </span>
              </p>
            </div>

            <div
              ref={solidParallaxRef}
              className="absolute inset-0 flex flex-col justify-center will-change-transform"
            >
              <h1 className="font-display font-black uppercase !leading-[1.02] tracking-[-0.03em]">
                <span className="block pb-[0.04em]">
                  <span
                    className="jungle-title-zoom hero-ember-text block text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]"
                    style={{ animationDelay: "80ms" }}
                  >
                    We don&apos;t do
                  </span>
                </span>
                <span className="block pb-[0.04em]">
                  <span
                    className="jungle-title-zoom hero-ember-text block text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]"
                    style={{ animationDelay: "200ms" }}
                  >
                    Just
                  </span>
                </span>
                <span className="block">
                  <span
                    className="jungle-title-zoom hero-ember-text block pb-[0.14em] text-[clamp(2.6rem,min(10.2vw,14.5svh),10rem)]"
                    style={{ animationDelay: "340ms" }}
                  >
                    advertising.
                  </span>
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* LAYER 1 HTML: Manifesto Copy Overlay */}
        <div
          ref={layer1Ref}
          style={{ opacity: 0, willChange: "transform, opacity" }}
          className="page-shell pointer-events-none absolute inset-0 z-20 flex transform-gpu flex-col justify-center py-16 sm:py-24"
        >
          <div className="w-full">
            <div className="flex items-end justify-between gap-4">
              <span className="hidden items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-white/70 sm:inline-flex sm:text-sm">
                <span className="h-px w-10 bg-[#E30613]" />
                Our Philosophy
              </span>
              <span className="ml-auto font-serif text-[clamp(3.25rem,8.5vw,7.5rem)] leading-none tracking-[-0.025em] text-white">
                Manifesto
              </span>
            </div>

            <div className="mt-8 grid items-end gap-8 sm:mt-10 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="max-w-3xl space-y-6">
                <p className="border-l-2 border-[#E30613] pl-5 text-lg italic leading-relaxed text-white sm:pl-6 sm:text-xl md:text-2xl">
                  We don&apos;t do advertising. We identify a goal, sort through
                  the possibilities and find ways. With heart and mind, we see the
                  people behind the audience, form messages and pour them into
                  stories and experiences.
                </p>
                <p className="pl-5 text-lg italic leading-relaxed text-white/50 sm:pl-6 sm:text-xl md:text-2xl">
                  We don&apos;t do advertising. We identify a goal, sort through
                  the possibilities and find ways. With heart and mind, we see the
                  people behind the audience, form messages and pour them into
                  stories and experiences.
                </p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="h-[260px] w-full sm:h-[320px] lg:h-[360px]" />
                <div className="hidden items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/60 lg:flex">
                  <span>Keep scrolling inside</span>
                  <span className="flex h-7 w-4 justify-center border border-white/25 p-1">
                    <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 2 HTML: Push Studio Headlines */}
        <div
          ref={layer2Ref}
          style={{ opacity: 0, willChange: "transform, opacity" }}
          className="pointer-events-none absolute inset-0 z-30 transform-gpu"
        >
          <div
            ref={pushTitleOneRef}
            className="page-shell relative z-[1] flex h-full w-full flex-col justify-start pt-24 md:pt-28"
          >
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#E30613]">
              ◆ Execution In Motion
            </span>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,6.8vw,6.75rem)] uppercase leading-[0.94] tracking-[-0.03em] text-white/15">
              MIVAAN STUDIO
            </h2>
          </div>

          <div
            ref={pushTitleTwoRef}
            style={{ opacity: 0 }}
            className="page-shell absolute inset-0 z-10 flex flex-col justify-between pb-12 pt-24 md:pb-16 md:pt-28"
          >
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
                ◆ Ready For Takeoff
              </span>
              <h2 className="font-display mt-3 text-[clamp(2rem,4.8vw,4.6rem)] leading-[0.98] text-white text-balance">
                Let&apos;s Make Growth{" "}
                <span className="italic text-[#E30613]">Simple.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <p className="max-w-md rounded-xl border border-white/15 bg-black/82 p-4 text-sm leading-relaxed text-[#D8D8D8]">
                Strategy, creative, campaigns, and conversion web infrastructure — all
                rolled smoothly into your corner.
              </p>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B3B3B3]">
                Scroll deeper ↓
              </span>
            </div>
          </div>
        </div>

        {/* LAYER 3 HTML: Clap & Chair Execution Beats */}
        <div
          ref={layer3Ref}
          style={{ opacity: 0, visibility: "hidden", willChange: "transform, opacity" }}
          className="pointer-events-none absolute inset-0 z-40 transform-gpu"
        >
          <div className="page-shell flex h-full w-full flex-col justify-between pb-12 pt-24 md:py-24">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
                ◆ Clap-Worthy Execution
              </span>
              <h2 className="font-display mt-3 text-[clamp(2rem,4.6vw,4.6rem)] leading-[0.98] text-white text-balance">
                Results Worth{" "}
                <span className="italic text-[#E30613]">Standing Up For.</span>
              </h2>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="pointer-events-auto max-w-md rounded-2xl border border-white/15 bg-[#111111]/92 p-5 sm:p-6">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-[#E30613]">
                  <span>{currentBeat.code}</span>
                  <span>0{clapBeat + 1} / 03</span>
                </div>
                <h3 className="font-display mt-3 text-xl text-white sm:text-2xl">
                  {currentBeat.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D8D8D8]">
                  {currentBeat.text}
                </p>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    {CLAP_BEATS.map((beat, idx) => (
                      <span
                        key={beat.code}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === clapBeat ? "w-8 bg-[#E30613]" : "w-2.5 bg-white/20"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      tunnelRef.current.burst = 1;
                      clapTriggeredRef.current = true;
                      setClapTriggered(true);
                      setClapPlayCount((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E30613]/40 bg-[#E30613]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F9232F] transition hover:bg-[#E30613] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden />
                    Replay
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={exitVeilRef}
            style={{ opacity: 0 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-b from-transparent to-white dark:to-black"
          />
        </div>
      </div>
    </section>
  );
}
