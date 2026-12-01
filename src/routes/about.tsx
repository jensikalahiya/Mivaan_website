import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TrustedClients } from "@/components/site/clients";
import { AboutSection, WhyChooseUs } from "@/components/site/sections";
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
    <div className="pt-16">
      <AboutSection headingLevel="h1" />
      <WhyChooseUs />
      <TrustedClients />
      <TestimonialsSection />
    </div>
  );
}
