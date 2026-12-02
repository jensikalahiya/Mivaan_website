import { useState } from "react";
import { Reveal } from "./chrome";

interface ProcessStep {
  readonly num: string;
  readonly title: string;
  readonly duration: string;
  readonly description: string;
}

const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    num: "001",
    title: "Discovery",
    duration: "1–2 weeks",
    description:
      "We start by getting under the skin of your business — interviewing stakeholders, auditing your current brand, and mapping the competitive landscape. The goal is a clear, shared understanding of where you are and where you want to go.",
  },
  {
    num: "002",
    title: "Strategy",
    duration: "1 week",
    description:
      "With the research in hand, we define the strategic foundation — your positioning, messaging, and the core narrative that sets you apart. This becomes the blueprint that guides every creative and design decision that follows.",
  },
  {
    num: "003",
    title: "Design",
    duration: "2–3 weeks",
    description:
      "This is where the vision takes shape. We explore directions, refine the details, and craft a distinctive visual identity — from typography and colour to the finer moments that make the work feel unmistakably yours.",
  },
  {
    num: "004",
    title: "Development",
    duration: "2–4 weeks",
    description:
      "We bring the designs to life with clean, performant build work. Every interaction is considered and every breakpoint tested, so the final product feels as good as it looks across every device and screen.",
  },
  {
    num: "005",
    title: "Launch",
    duration: "1 week",
    description:
      "With everything polished and approved, we prepare for a smooth launch. We handle the final checks, hand over the assets and guidelines, and make sure you are set up to carry the work forward with confidence.",
  },
];

export function ProcessSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const [activeIndex, setActiveIndex] = useState<number>(4);

  return (
    <section
      id="process"
      className="relative bg-white py-20 text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white md:py-28"
    >
      <div className="page-shell">
        {/* Header aligned with the Title column on desktop */}
        <Reveal className="grid gap-4 md:grid-cols-[120px_1fr_140px] lg:grid-cols-[180px_1fr_160px]">
          <div aria-hidden="true" className="hidden md:block" />
          <Heading className="font-display max-w-xl text-[clamp(2.25rem,4.5vw,4.25rem)] leading-[0.98] text-[#0A0A0A] text-balance dark:text-white">
            A refined process{" "}
            <span className="block">
              built on <span className="text-[#E30613]">clarity.</span>
            </span>
          </Heading>
          <div aria-hidden="true" className="hidden md:block" />
        </Reveal>

        {/* Interactive Process Rows */}
        <div className="mt-12 md:mt-16">
          {PROCESS_STEPS.map((step, index) => {
            const isActive = activeIndex === index;
            return (
              <div
                key={step.num}
                className="border-b border-black/15 transition-colors duration-300 dark:border-white/15"
              >
                <button
                  type="button"
                  aria-expanded={isActive}
                  onClick={() => setActiveIndex(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  className={`w-full py-5 text-left transition-opacity duration-300 focus:outline-none sm:py-6 ${
                    isActive
                      ? "opacity-100"
                      : "opacity-45 hover:opacity-80"
                  }`}
                >
                  <div className="grid grid-cols-[64px_1fr_auto] items-baseline gap-4 md:grid-cols-[120px_1fr_140px] lg:grid-cols-[180px_1fr_160px]">
                    <span
                      className={`text-xs font-medium tracking-[0.14em] transition-colors ${
                        isActive
                          ? "text-[#E30613]"
                          : "text-[#0A0A0A]/80 dark:text-white/80"
                      }`}
                    >
                      {step.num}
                    </span>

                    <h3 className="font-display text-xl text-[#0A0A0A] dark:text-white sm:text-2xl md:text-[1.75rem]">
                      {step.title}
                    </h3>

                    <span className="text-right text-[11px] font-medium uppercase tracking-[0.14em] text-[#0A0A0A] dark:text-white sm:text-xs">
                      {step.duration}
                    </span>
                  </div>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-1 gap-4 pt-3 md:grid-cols-[120px_1fr_140px] lg:grid-cols-[180px_1fr_160px]">
                        <div aria-hidden="true" className="hidden md:block" />
                        <p className="max-w-lg text-xs leading-relaxed text-neutral-600 dark:text-white/80 sm:text-sm">
                          {step.description}
                        </p>
                        <div aria-hidden="true" className="hidden md:block" />
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
