import { createFileRoute } from "@tanstack/react-router";
import Lenis from "lenis";
import { useEffect } from "react";
import { TrustedClients } from "@/components/site/clients";
import { ExpertiseSection } from "@/components/site/expertise";
// Temporarily hidden:
// import { MethodologyShowcase } from "@/components/site/methodology";
import { PortfolioSwipeSection } from "@/components/site/PortfolioSwipeSection";
import { AboutShowcase3D } from "@/components/site/AboutShowcase3D";
import { ProcessSection } from "@/components/site/process";
import { Pricing } from "@/components/site/pricing";
import { FlowerBloomFeature, Marquee } from "@/components/site/sections";
import { HeroScrollFilm } from "@/components/site/HeroScrollFilm";
import { TestimonialsSection } from "@/components/site/testimonials";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  useEffect(() => {
    document.title = "MIVAAN — Digital Marketing Agency in Surat";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let destroyed = false;
    let lenisInstance: Lenis | null = null;
    let removeTicker: (() => void) | null = null;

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
      },
    );

    return () => {
      destroyed = true;
      removeTicker?.();
      lenisInstance?.destroy();
    };
  }, []);

  return (
    <>
      <HeroScrollFilm />
      <Pricing />
      <Marquee />
      {/* <MethodologyShowcase /> */}
      <PortfolioSwipeSection />
      <AboutShowcase3D headingLevel="h2" />
      {/* <ExpertiseSection /> */}
      <ProcessSection />
      <TrustedClients />
      <TestimonialsSection />
      <FlowerBloomFeature />
    </>
  );
}
