import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TrustedClients } from "@/components/site/clients";
import { FlowerBloomFeature, Hero, Marquee } from "@/components/site/sections";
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
      <Hero />
      <Marquee />
      <TrustedClients />
      <TestimonialsSection />
      <FlowerBloomFeature />
    </>
  );
}
