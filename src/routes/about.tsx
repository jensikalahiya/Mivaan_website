import { createFileRoute } from "@tanstack/react-router";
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
    return () => {
      document.title = previous;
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
