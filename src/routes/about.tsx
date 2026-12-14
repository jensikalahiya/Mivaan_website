import { createFileRoute } from "@tanstack/react-router";
import Lenis from "lenis";
import { useEffect } from "react";
import { AboutShowcase3D } from "@/components/site/AboutShowcase3D";
import { TeamScrollCarousel } from "@/components/site/TeamScrollCarousel";
import { TrustedClients } from "@/components/site/clients";
import { WhyChooseUs } from "@/components/site/sections";
import { TestimonialsSection } from "@/components/site/testimonials";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "About | MIVAAN Digital Solutions";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        document.title = previous;
      };
    }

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
      document.title = previous;
      destroyed = true;
      removeTicker?.();
      lenisInstance?.destroy();
    };
  }, []);

  return (
    <div className="pt-4 sm:pt-6">
      <AboutShowcase3D headingLevel="h1" />
      <TeamScrollCarousel />
      <WhyChooseUs />
      <TrustedClients />
      <TestimonialsSection />
    </div>
  );
}
