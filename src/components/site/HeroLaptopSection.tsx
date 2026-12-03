import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { HeroLaptopScrollState } from "@/components/three/HeroLaptopStage";
import { sceneState, triggerSceneBurst } from "@/utils/sceneState";

const CanvasStage = lazy(() => import("@/components/three/CanvasStage"));
const HeroLaptopStage = lazy(
  () => import("@/components/three/HeroLaptopStage"),
);
const ThinkingStage = lazy(() => import("@/components/three/ThinkingStage"));

/**
 * Award-caliber Hero section:
 * - Initial Load: Movie-title embossed/stroke drop intro for "We don't do Just advertising."
 *   with laptop.glb poised quietly at the bottom-right corner (no hovering red shape).
 * - Scroll 0% -> 46%: Headline lifts away while laptop glides smoothly into center & wakes up.
 * - Scroll 46% -> 100%: Camera zooms directly inside laptop screen to reveal the Manifesto.
 */
export function HeroLaptopSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const titleLayerRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);

  const scrollStateRef = useRef<HeroLaptopScrollState>({
    progress: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const [inView, setInView] = useState(true);
  const [manifestoVisible, setManifestoVisible] = useState(false);

  useEffect(() => {
    sceneState.isHomeRoute = true;
    sceneState.portalDiveProgress = 0;
    sceneState.scrollProgress = 0;

    const section = sectionRef.current;
    const titleLayer = titleLayerRef.current;
    const backdrop = backdropRef.current;
    const manifesto = manifestoRef.current;
    if (!section || !titleLayer || !backdrop || !manifesto) return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" },
    );
    io.observe(section);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) {
      titleLayer.style.opacity = "0";
      backdrop.style.opacity = "1";
      manifesto.style.opacity = "1";
      scrollStateRef.current.progress = 1;
      sceneState.portalDiveProgress = 1;
      sceneState.scrollProgress = 1;
      setManifestoVisible(true);
      return () => io.disconnect();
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
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              onUpdate: (self) => {
                scrollStateRef.current.progress = self.progress;
                sceneState.portalDiveProgress = self.progress;
                sceneState.scrollProgress = self.progress;
                const shouldShow = self.progress >= 0.48;
                setManifestoVisible((prev) =>
                  prev === shouldShow ? prev : shouldShow,
                );
              },
            },
          });

          // 1. Movie-title intro sweeps cleanly upward as laptop rises to center
          tl.fromTo(
            titleLayer,
            { opacity: 1, y: 0, scale: 1 },
            { opacity: 0, y: -56, scale: 1.04, ease: "power2.in", duration: 0.34 },
            0.03,
          );

          // 2. Dark Manifesto screen aura fills viewport cleanly at peak zoom
          tl.fromTo(
            backdrop,
            { opacity: 0 },
            { opacity: 1, ease: "power1.inOut", duration: 0.24 },
            0.62,
          );

          // 3. Verbatim Manifesto opens edge-to-edge inside the zoomed laptop display
          tl.fromTo(
            manifesto,
            { opacity: 0, scale: 0.94, y: 24 },
            { opacity: 1, scale: 1, y: 0, ease: "power2.out", duration: 0.28 },
            0.7,
          );
        }, section);

        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      io.disconnect();
      cleanup?.();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));
    scrollStateRef.current.pointerX = clampedX;
    scrollStateRef.current.pointerY = clampedY;
    sceneState.pointerX = clampedX;
    sceneState.pointerY = clampedY;

    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", `${px.toFixed(2)}%`);
    el.style.setProperty("--my", `${py.toFixed(2)}%`);
    el.style.setProperty("--shift-x", `${(nx * 14).toFixed(2)}px`);
    el.style.setProperty("--shift-y", `${(-ny * 10).toFixed(2)}px`);
  };

  const handlePointerLeave = () => {
    scrollStateRef.current.pointerX = 0;
    scrollStateRef.current.pointerY = 0;
    sceneState.pointerX = 0;
    sceneState.pointerY = 0;
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
    el.style.setProperty("--shift-x", "0px");
    el.style.setProperty("--shift-y", "0px");
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onClick={() => triggerSceneBurst(0.95)}
      className="relative h-[270svh] bg-white grain transition-colors duration-300 dark:bg-[#0A0A0A]"
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          {
            "--mx": "50%",
            "--my": "50%",
            "--shift-x": "0px",
            "--shift-y": "0px",
          } as React.CSSProperties
        }
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden"
      >
        {/* Clean Architectural Vertical Columns & Pointer Spotlight (No red floating shape) */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.42] dark:opacity-[0.28]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
              backgroundSize: "20% 100%",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-65 transition-opacity duration-500 dark:opacity-80"
            style={{
              background:
                "radial-gradient(560px circle at var(--mx) var(--my), rgba(227, 6, 19, 0.08), transparent 72%)",
            }}
          />
        </div>

        {/* Lazy 3D Laptop Stage (tucked bottom-right at 0% -> center -> zoom into screen) */}
        <Suspense fallback={null}>
          <HeroLaptopStage scrollRef={scrollStateRef} active={inView} />
        </Suspense>

        {/* LAYER 1: Cinema Movie-Title Intro ("We don't do Just advertising.") */}
        <div
          ref={titleLayerRef}
          className="page-shell pointer-events-none absolute inset-0 z-10 flex flex-col justify-between pb-10 pt-24 sm:pt-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="hero-drop-reveal inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#E30613]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
              MIVAAN DIGITAL SOLUTIONS
            </span>
            <span
              className="hero-drop-reveal hidden text-[10px] font-bold uppercase tracking-[0.26em] text-neutral-500 dark:text-[#B3B3B3] sm:inline"
              style={{ animationDelay: "120ms" }}
            >
              STRATEGY · CREATIVE · CAMPAIGNS · WEB
            </span>
          </div>

          <div className="relative my-auto w-full lg:max-w-[74%]">
            {/* Ghost Embossed Stroke Layer behind title */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none transition-transform duration-300 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--shift-x) * -0.9), calc(var(--shift-y) * -0.9), 0)",
              }}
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

            {/* Molten Crimson Ember Punch-In Title (matching reference cinema intro) */}
            <div
              className="absolute inset-0 flex flex-col justify-center transition-transform duration-300 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--shift-x) * 0.45), calc(var(--shift-y) * 0.45), 0)",
              }}
            >
              <h1 className="font-display font-black uppercase !leading-[1.02] tracking-[-0.03em]">
                <span className="block pb-[0.04em]">
                  <span
                    className="jungle-title-zoom hero-ember-text block text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]"
                    style={{ animationDelay: "120ms, 0ms" }}
                  >
                    We don&apos;t do
                  </span>
                </span>
                <span className="block pb-[0.04em]">
                  <span
                    className="jungle-title-zoom hero-ember-text block text-[clamp(2.2rem,min(8vw,11.5svh),7.5rem)]"
                    style={{ animationDelay: "280ms, 180ms" }}
                  >
                    Just
                  </span>
                </span>
                <span className="block">
                  <span
                    className="jungle-title-zoom hero-ember-text block pb-[0.14em] text-[clamp(2.6rem,min(10.2vw,14.5svh),10rem)]"
                    style={{ animationDelay: "460ms, 340ms" }}
                  >
                    advertising.
                  </span>
                </span>
              </h1>
            </div>
          </div>

          {/* Left-anchored Scroll Cue (keeps bottom-right open for resting laptop) */}
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-white/60">
            <span className="flex h-7 w-4 justify-center border border-black/25 p-1 dark:border-white/25">
              <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
            </span>
            <span>Scroll to open MIVAAN</span>
          </div>
        </div>

        {/* Full-Bleed Dark Crimson Screen Backdrop as Camera Enters Laptop Display */}
        <div
          ref={backdropRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[#050507]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(227,6,19,0.28),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_82%,rgba(124,0,0,0.35),transparent_55%)]" />
        </div>

        {/* Restored Sculptural 3D Objects (HeroRibbon, OrganicCore, ParticleCloud) revealed post-intro inside Manifesto */}
        <Suspense fallback={null}>
          <CanvasStage active={inView && manifestoVisible} />
        </Suspense>

        {/* LAYER 2: Verbatim Manifesto Inside the Zoomed Laptop Screen */}
        <div
          ref={manifestoRef}
          style={{ opacity: 0 }}
          className="page-shell pointer-events-none absolute inset-0 z-20 flex flex-col justify-center py-16 sm:py-24"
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

              {/* Right column below Manifesto: animated thinking.fbx + scroll prompt */}
              <div className="flex flex-col items-end gap-3">
                <div className="pointer-events-auto w-full max-w-[300px] sm:max-w-[340px]">
                  <Suspense fallback={null}>
                    <ThinkingStage active={inView && manifestoVisible} />
                  </Suspense>
                </div>

                <div className="hidden items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/60 lg:flex">
                  <span>Scroll to explore</span>
                  <span className="flex h-7 w-4 justify-center border border-white/25 p-1">
                    <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
