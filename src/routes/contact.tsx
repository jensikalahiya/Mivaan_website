import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Contact } from "@/components/site/chrome";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "Contact | MIVAAN Digital Solutions";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="pt-16">
      <Contact headingLevel="h1" />
    </div>
  );
}
