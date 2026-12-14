import { createFileRoute } from "@tanstack/react-router";
import Lenis from "lenis";
import { Suspense, lazy, useEffect, useRef } from "react";
import { HeroScrollFilm } from "@/components/site/HeroScrollFilm";
import { SectionSkeleton } from "@/components/ui/StageLoader";

const PushDeskSection = lazy(() =>
  import("@/components/site/PushDeskSection").then((m) => ({
    default: m.PushDeskSection,
  })),
);
const Pricing = lazy(() =>
  import("@/components/site/pricing").then((m) => ({ default: m.Pricing })),
);
const Marquee = lazy(() =>
  import("@/components/site/sections").then((m) => ({ default: m.Marquee })),
);
const MethodologyShowcase = lazy(() =>
  import("@/components/site/methodology").then((m) => ({
    default: m.MethodologyShowcase,
  })),
);
const PortfolioSwipeSection = lazy(() =>
  import("@/components/site/PortfolioSwipeSection").then((m) => ({
    default: m.PortfolioSwipeSection,
  })),
);
const ClapShowcaseSection = lazy(() =>
  import("@/components/site/ClapShowcaseSection").then((m) => ({
    default: m.ClapShowcaseSection,
  })),
);
const AboutShowcase3D = lazy(() =>
  import("@/components/site/AboutShowcase3D").then((m) => ({
    default: m.AboutShowcase3D,
  })),
);
const ExpertiseSection = lazy(() =>
  import("@/components/site/expertise").then((m) => ({
    default: m.ExpertiseSection,
  })),
);
const ProcessSection = lazy(() =>
  import("@/components/site/process").then((m) => ({
    default: m.ProcessSection,
  })),
);
const TrustedClients = lazy(() =>
  import("@/components/site/clients").then((m) => ({
    default: m.TrustedClients,
  })),
);
const TestimonialsSection = lazy(() =>
  import("@/components/site/testimonials").then((m) => ({
    default: m.TestimonialsSection,
  })),
);
const FlowerBloomFeature = lazy(() =>
  import("@/components/site/sections").then((m) => ({
    default: m.FlowerBloomFeature,
  })),
);

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = "MIVAAN — Digital Marketing Agency in Surat";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let destroyed = false;
    let lenisInstance: Lenis | null = null;
    let removeTicker: (() => void) | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let refreshTimer: number | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (destroyed) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 0.85,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisInstance = lenis;
        lenis.on("scroll", ScrollTrigger.update);

        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        removeTicker = () => gsap.ticker.remove(tick);

        // Keep ScrollTrigger offsets accurate as lazy sections resolve from Suspense
        if (containerRef.current && typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (refreshTimer !== null) window.clearTimeout(refreshTimer);
            refreshTimer = window.setTimeout(() => {
              if (!destroyed) ScrollTrigger.refresh();
            }, 150);
          });
          resizeObserver.observe(containerRef.current);
        }
      },
    );

    return () => {
      destroyed = true;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      resizeObserver?.disconnect();
      removeTicker?.();
      lenisInstance?.destroy();
    };
  }, []);

  return (
    <div ref={containerRef}>
      <HeroScrollFilm />
      <Suspense fallback={<SectionSkeleton minHeight="h-[280svh]" />}>
        <PushDeskSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-[90svh]" />}>
        <Pricing />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="h-24" />}>
        <Marquee />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-screen" />}>
        <MethodologyShowcase />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-[86svh]" />}>
        <PortfolioSwipeSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-[100svh]" />}>
        <ClapShowcaseSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-screen" />}>
        <AboutShowcase3D headingLevel="h2" />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-[60svh]" />}>
        <ProcessSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-[50svh]" />}>
        <TrustedClients />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-screen" />}>
        <TestimonialsSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeight="min-h-screen" />}>
        <FlowerBloomFeature />
      </Suspense>
    </div>
  );
}
