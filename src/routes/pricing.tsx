import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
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
    <div className="pt-16">
      <Pricing headingLevel="h1" />
    </div>
  );
}
