import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
// Temporarily hidden:
// import { MethodologyShowcase } from "@/components/site/methodology";
import { Industries, Services } from "@/components/site/sections";

export const Route = createFileRoute("/services")({
  component: ServicesPage,
});

function ServicesPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "Services | MIVAAN Digital Solutions";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="pt-16">
      <Services headingLevel="h1" />
      {/* <MethodologyShowcase /> */}
      <Industries />
    </div>
  );
}
