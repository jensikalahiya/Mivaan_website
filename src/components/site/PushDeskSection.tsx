import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { PushScrollState } from "@/components/three/PushDeskStage";
import { StageLoader } from "@/components/ui/StageLoader";

const PushDeskStage = lazy(() => import("@/components/three/PushDeskStage"));

/**
 * Scroll-driven "Push Workstation Into Place + Dust Off Hands" section using
 * /assets/models/Model.fbx, push.fbx, and Standing Greeting.fbx.
 */
export function PushDeskSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleOneRef = useRef<HTMLDivElement | null>(null);
  const titleTwoRef = useRef<HTMLDivElement | null>(null);
  const scrollStateRef = useRef<PushScrollState>({
    progress: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const [inView, setInView] = useState(false);
  const [stageMounted, setStageMounted] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const titleOne = titleOneRef.current;
    const titleTwo = titleTwoRef.current;
    if (!section || !titleOne || !titleTwo) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setStageMounted(true);
      },
      { rootMargin: "650px 0px" },
    );
    io.observe(section);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) {
      titleOne.style.opacity = "0";
      titleTwo.style.opacity = "1";
      scrollStateRef.current.progress = 1;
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
              scrub: 1.1,
              onUpdate: (self) => {
                scrollStateRef.current.progress = self.progress;
              },
            },
          });

          // Seamless entry from zoomed mobile screen depth + gradual dissolve into Stage 2
          tl.fromTo(
            titleOne,
            { opacity: 0, y: 28 },
            { opacity: 0.95, y: 0, ease: "power2.out", duration: 0.16 },
            0,
          );

          tl.to(
            titleOne,
            { opacity: 0, y: -40, ease: "power2.inOut", duration: 0.22 },
            0.22,
          );

          tl.fromTo(
            titleTwo,
            { opacity: 0, y: 36, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, ease: "power2.out", duration: 0.28 },
            0.38,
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
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    scrollStateRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    scrollStateRef.current.pointerY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    scrollStateRef.current.pointerX = 0;
    scrollStateRef.current.pointerY = 0;
  };

  return (
    <section
      id="push-desk"
      ref={sectionRef}
      className="relative h-[280svh] bg-white text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-clip"
      >
        {/* Architectural Vertical Grid Guide Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.3] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
            backgroundSize: "20% 100%",
          }}
        />

        {/* Ambient Crimson Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(227,6,19,0.08),transparent_64%)] dark:bg-[radial-gradient(ellipse_at_50%_58%,rgba(227,6,19,0.22),transparent_64%)]"
        />

        {/* Stage 1 Large Editorial Overlay ("WE PUSH YOUR GROWTH") */}
        <div
          ref={titleOneRef}
          style={{ opacity: 0 }}
          className="page-shell pointer-events-none relative z-[1] flex h-full w-full flex-col justify-start pt-24 md:pt-28"
        >
          <h2 className="font-display mt-3 text-[clamp(2.4rem,6.8vw,6.75rem)] uppercase leading-[0.94] tracking-[-0.03em] text-black/[0.08] dark:text-white/15">
            WE PUSH YOUR GROWTH
          </h2>
        </div>

        {/* Stage 2 Settled Headline ("Let's Make Growth Simple.") */}
        <div
          ref={titleTwoRef}
          style={{ opacity: 0 }}
          className="page-shell pointer-events-none absolute inset-0 z-10 flex flex-col justify-between pb-12 pt-14 sm:pt-16 md:pb-16 md:pt-20"
        >
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613] dark:text-[#F9232F]">
              ◆ Ready For Takeoff
            </span>
            <h2 className="font-display mt-2.5 text-[clamp(1.85rem,4.1vw,3.9rem)] leading-[0.98] text-[#0A0A0A] text-balance dark:text-white">
              Let&apos;s Make Growth{" "}
              <span className="italic text-[#E30613]">Simple.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-md rounded-xl border border-black/10 bg-white/80 p-4 text-sm leading-relaxed text-neutral-700 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-black/65 dark:text-[#D8D8D8] dark:shadow-none">
              Strategy, creative, campaigns, and conversion web infrastructure — all
              rolled smoothly into your corner.
            </p>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-500 dark:text-[#B3B3B3]">
              Scroll to continue ↓
            </span>
          </div>
        </div>

        {/* Lazy-loaded 3D Character + Workstation Canvas */}
        {stageMounted && (
          <Suspense
            fallback={
              <StageLoader
                label="Loading 3D studio"
                className="pointer-events-none absolute inset-0 z-[2]"
              />
            }
          >
            <PushDeskStage scrollRef={scrollStateRef} active={inView} />
          </Suspense>
        )}
      </div>
    </section>
  );
}
