import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TrustedClients } from "@/components/site/clients";
import { ExpertiseSection } from "@/components/site/expertise";
import { MethodologyShowcase } from "@/components/site/methodology";
import { ProcessSection } from "@/components/site/process";
import { Pricing } from "@/components/site/pricing";
import { FlowerBloomFeature, Marquee } from "@/components/site/sections";
import { HeroLaptopSection } from "@/components/site/HeroLaptopSection";
import { PushDeskSection } from "@/components/site/PushDeskSection";
import { ClapShowcaseSection } from "@/components/site/ClapShowcaseSection";
import { TestimonialsSection } from "@/components/site/testimonials";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  useEffect(() => {
    document.title = "MIVAAN — Digital Marketing Agency in Surat";
  }, []);

  return (
    <>
      <HeroLaptopSection />
      <PushDeskSection />
      <ClapShowcaseSection />
      <Pricing />
      <Marquee />
      <MethodologyShowcase />
      {/* <ExpertiseSection /> */}
      <ProcessSection />
      <TrustedClients />
      <TestimonialsSection />
      <FlowerBloomFeature />
    </>
  );
}
