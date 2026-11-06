import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Contact, Footer, Nav } from "@/components/site/chrome";
import { Pricing } from "@/components/site/pricing";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
});

function PricingPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "Pricing | MIVAAN Digital Solutions";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className="bg-black text-white antialiased">
      <Nav />
      <div className="pt-16">
        <Pricing headingLevel="h1" />
      </div>
      <Contact />
      <Footer />
    </main>
  );
}
