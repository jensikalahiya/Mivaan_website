import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { sceneState, triggerSceneBurst } from "@/utils/sceneState";

const CanvasStage = lazy(() => import("@/components/three/CanvasStage"));

/**
 * Hero section with 3D Portal Monolith Dive animation.
 * Scrolling pushes the camera into the floating 3D monolith object until it
 * expands edge-to-edge into the screen and reveals the Manifesto inside.
 */
export function Hero3DPortal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const outsideRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);
  const [heroInView, setHeroInView] = useState(true);

  useEffect(() => {
    sceneState.isHomeRoute = true;
    sceneState.portalDiveProgress = 0;
    sceneState.scrollProgress = 0;

    const section = sectionRef.current;
    const outside = outsideRef.current;
    const manifesto = manifestoRef.current;
    if (!section || !outside || !manifesto) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry.isIntersecting);
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(section);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) {
      outside.style.opacity = "0";
      manifesto.style.opacity = "1";
      manifesto.style.transform = "scale(1)";
      sceneState.portalDiveProgress = 1;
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
                sceneState.portalDiveProgress = self.progress;
                sceneState.scrollProgress = self.progress;
              },
            },
          });

          // Phase 1: Outer Hero typography scales past viewport as camera enters 3D object
          tl.fromTo(
            outside,
            { opacity: 1, scale: 1 },
            { opacity: 0, scale: 1.42, ease: "power2.in", duration: 0.55 },
            0,
          );

          // Phase 2: Manifesto inside the 3D screen opens cleanly edge-to-edge
          tl.fromTo(
            manifesto,
            { opacity: 0, scale: 0.88 },
            { opacity: 1, scale: 1, ease: "power2.out", duration: 0.55 },
            0.42,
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
    sceneState.pointerX = Math.max(-1, Math.min(1, nx));
    sceneState.pointerY = Math.max(-1, Math.min(1, ny));

    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", `${px.toFixed(2)}%`);
    el.style.setProperty("--my", `${py.toFixed(2)}%`);
    el.style.setProperty("--shift-x", `${(nx * 14).toFixed(2)}px`);
    el.style.setProperty("--shift-y", `${(-ny * 10).toFixed(2)}px`);
  };

  const handlePointerLeave = () => {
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
      className="relative h-[225svh] bg-white grain transition-colors duration-300 dark:bg-[#0A0A0A]"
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
        {/* Subtle grid & brand atmospheric glow */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div
            className="absolute inset-0 opacity-[0.55] dark:opacity-[0.45]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(128,128,128,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage:
                "radial-gradient(ellipse at 50% 45%, #000 35%, transparent 88%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-500 dark:opacity-90"
            style={{
              background:
                "radial-gradient(560px circle at var(--mx) var(--my), rgba(227, 6, 19, 0.14), transparent 70%)",
            }}
          />
        </div>

        {/* Lazy 3D Portal Canvas strictly scoped to Hero viewport */}
        <Suspense fallback={null}>
          <CanvasStage active={heroInView} />
        </Suspense>

        {/* Outer Layer: Display Headline over 3D Monolith Object */}
        <div
          ref={outsideRef}
          className="page-shell pointer-events-none relative z-10 flex h-full w-full flex-col justify-center"
        >
          <div className="relative w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none transition-transform duration-300 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--shift-x) * -0.9), calc(var(--shift-y) * -0.9), 0)",
              }}
            >
              <p className="hero-stroke-ghost font-display font-black uppercase !leading-[1.05] tracking-[-0.03em] opacity-80">
                <span className="block pb-[0.04em] text-[clamp(2.25rem,min(9vw,13svh),8.5rem)]">
                  We don&apos;t do
                </span>
                <span className="block pb-[0.04em] text-[clamp(2.25rem,min(9vw,13svh),8.5rem)]">
                  Just
                </span>
                <span className="block pb-[0.16em] text-[clamp(2.8rem,min(12.5vw,17.5svh),12.5rem)]">
                  advertising.
                </span>
              </p>
            </div>

            <div
              className="absolute inset-0 flex flex-col justify-center transition-transform duration-300 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--shift-x) * 0.45), calc(var(--shift-y) * 0.45), 0)",
              }}
            >
              <p className="font-display font-black uppercase !leading-[1.05] tracking-[-0.03em]">
                <span className="block pb-[0.04em]">
                  <span className="hero-mask-rise block text-[clamp(2.25rem,min(9vw,13svh),8.5rem)] text-[#0A0A0A] dark:text-white">
                    We don&apos;t do
                  </span>
                </span>
                <span className="block pb-[0.04em]">
                  <span
                    className="hero-mask-rise block text-[clamp(2.25rem,min(9vw,13svh),8.5rem)] text-[#0A0A0A] dark:text-white"
                    style={{ animationDelay: "80ms" }}
                  >
                    Just
                  </span>
                </span>
                <span className="block">
                  <span
                    className="hero-mask-rise hero-kinetic-gradient block pb-[0.16em] bg-[linear-gradient(100deg,#3D0004_0%,#E30613_28%,#FF3B28_50%,#0A0A0A_70%,#E30613_100%)] bg-clip-text text-[clamp(2.8rem,min(12.5vw,17.5svh),12.5rem)] text-transparent dark:bg-[linear-gradient(100deg,#FFFFFF_0%,#E30613_32%,#FF4D38_55%,#FFFFFF_75%,#E30613_100%)]"
                    style={{ animationDelay: "160ms" }}
                  >
                    advertising.
                  </span>
                </span>
              </p>
            </div>
          </div>

          <div className="absolute bottom-8 left-0 right-0 px-[clamp(1rem,5vw,6rem)]">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-white/60">
              <span>Scroll into object</span>
              <span className="flex h-7 w-4 justify-center border border-black/25 p-1 dark:border-white/25">
                <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
              </span>
            </div>
          </div>
        </div>

        {/* Inner Layer: Revealed Once the 3D Object Becomes Full Screen */}
        <div
          ref={manifestoRef}
          style={{ opacity: 0 }}
          className="page-shell pointer-events-none absolute inset-0 z-20 flex flex-col justify-center py-16 sm:py-24"
        >
          <div>
            <div className="flex items-end justify-between gap-4">
              <span className="hidden items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-neutral-600 dark:text-white/65 sm:inline-flex sm:text-sm">
                <span className="h-px w-10 bg-[#E30613]" />
                Our Philosophy
              </span>
              <span className="ml-auto font-serif text-[clamp(3.25rem,8.5vw,7.5rem)] leading-none tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Manifesto
              </span>
            </div>

            <div className="mt-8 flex flex-col justify-between gap-8 sm:mt-10 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-6 rounded-2xl bg-white/60 p-5 backdrop-blur-md dark:bg-black/55 sm:p-7">
                <p className="border-l-2 border-[#E30613] pl-5 text-lg italic leading-relaxed text-[#0A0A0A] dark:text-white sm:pl-6 sm:text-xl md:text-2xl">
                  We don&apos;t do advertising. We identify a goal, sort through
                  the possibilities and find ways. With heart and mind, we see the
                  people behind the audience, form messages and pour them into
                  stories and experiences.
                </p>
              </div>

              <div className="hidden items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-white/60 lg:flex">
                <span>Scroll to explore</span>
                <span className="flex h-7 w-4 justify-center border border-black/25 p-1 dark:border-white/25">
                  <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
