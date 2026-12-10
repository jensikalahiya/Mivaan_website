import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { ContactExperience } from "@/components/site/ContactExperience";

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

  return <ContactExperience />;
}
