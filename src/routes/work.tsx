import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TrustedClients } from "@/components/site/clients";
import { ProjectsShowcase } from "@/components/site/projects";

export const Route = createFileRoute("/work")({
  component: WorkPage,
});

function WorkPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "Work | MIVAAN Digital Solutions";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="pt-16">
      <ProjectsShowcase headingLevel="h1" />
      <TrustedClients />
    </div>
  );
}
