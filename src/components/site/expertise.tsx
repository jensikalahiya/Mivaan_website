import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { Reveal, SiteLink } from "./chrome";

interface ExpertiseItem {
  readonly num: string;
  readonly title: string;
  readonly tag: string;
  readonly summary: string;
  readonly deliverables: readonly string[];
  readonly image: string;
}

const EXPERTISE_ITEMS: readonly ExpertiseItem[] = [
  {
    num: "01",
    title: "Digital Marketing",
    tag: "Strategy & Funnels",
    summary:
      "We study your market, positioning, and customer journey in depth to build full-funnel acquisition systems that turn cold attention into qualified sales enquiries.",
    deliverables: [
      "Audience & Offer Strategy",
      "Conversion Funnels",
      "Lead Qualification",
      "Attribution & Reporting",
    ],
    image: "/Digital-marketing-3D.png",
  },
  {
    num: "02",
    title: "UI/UX Design",
    tag: "Interfaces & Systems",
    summary:
      "Every touchpoint is designed around clarity, trust, and speed—combining sharp visual hierarchy, modular design systems, and frictionless user journeys.",
    deliverables: [
      "UX Architecture",
      "Interactive Prototyping",
      "Design Systems",
      "Brand Visuals",
    ],
    image: "/graphic-design-3D.png",
  },
  {
    num: "03",
    title: "Website Design",
    tag: "Web & Landing Pages",
    summary:
      "Custom, fast-loading websites and campaign landing pages engineered to communicate authority immediately and convert visitors across desktop and mobile.",
    deliverables: [
      "Custom Web Builds",
      "High-Converting LPs",
      "Responsive Motion",
      "Technical SEO",
    ],
    image: "/website-design-3D.png",
  },
  {
    num: "04",
    title: "Meta Ads",
    tag: "Paid Social",
    summary:
      "Creative-led Facebook and Instagram campaigns structured around rapid hook testing, retargeting loops, and predictable cost-per-lead scaling.",
    deliverables: [
      "Creative Testing Sprints",
      "Reels & Static Ads",
      "Retargeting Funnels",
      "ROAS Optimization",
    ],
    image: "/social-media-management-3D.png",
  },
  {
    num: "05",
    title: "Google Ads",
    tag: "Search Intent",
    summary:
      "High-intent search and display campaigns built to capture buyers actively looking for your service, paired with tight keyword control and landing alignment.",
    deliverables: [
      "Search Campaigns",
      "Keyword Architecture",
      "Landing Page Sync",
      "Conversion Tracking",
    ],
    image: "/landing-page-design-3D.png",
  },
];

const EXPERTISE_KEYWORDS: readonly string[] = [
  "Analysis & Strategy",
  "UX/UI Design",
  "Web Development",
  "Testing & Optimization",
  "Funnel Architecture",
  "Meta & Google Ads",
  "Data & Analytics",
  "Conversion Growth",
];

export function ExpertiseSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="expertise"
      className="relative overflow-hidden bg-white py-20 text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0A0A0A] dark:text-white md:py-28"
    >
      <div className="page-shell relative z-10">
        {/* Section Intro */}
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613] dark:text-[#F9232F]">
              ◆ Our Expertise
            </span>
            <Heading className="font-display mt-4 max-w-4xl text-[clamp(2rem,4.5vw,4.25rem)] leading-[1.02] text-[#0A0A0A] text-balance dark:text-white">
              Our expertise{" "}
              <span className="italic text-[#E30613]">at the service of your project.</span>
            </Heading>
          </Reveal>

          <Reveal delay={120} className="max-w-lg lg:justify-self-end">
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3] sm:text-base">
              We guide you toward the solution that best fits your needs: from
              custom growth funnels and conversion websites to targeted paid
              acquisition systems.
            </p>
          </Reveal>
        </div>

        {/* 5 Expandable Expertise Blocks */}
        <div className="mt-12 space-y-3 md:mt-16 md:space-y-4">
          {EXPERTISE_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.num}
                className={`overflow-hidden rounded-2xl border transition-all duration-500 ${
                  isOpen
                    ? "border-[#E30613]/45 bg-[#FAFAFA] shadow-[0_24px_70px_-38px_rgba(227,6,19,0.28)] dark:border-[#E30613]/55 dark:bg-[#111111]"
                    : "border-black/10 bg-white hover:border-black/25 dark:border-white/10 dark:bg-[#0D0D0D] dark:hover:border-white/25"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6"
                >
                  <div className="flex min-w-0 items-center gap-4 sm:gap-7">
                    <span
                      className={`font-display text-lg sm:text-2xl transition-colors ${
                        isOpen
                          ? "text-[#E30613]"
                          : "text-black/35 dark:text-white/35"
                      }`}
                    >
                      {item.num}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-xl text-[#0A0A0A] dark:text-white sm:text-3xl">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                    <span
                      className={`hidden rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] sm:inline-flex ${
                        isOpen
                          ? "border-[#E30613]/35 bg-[#E30613]/10 text-[#E30613] dark:text-[#F9232F]"
                          : "border-black/10 bg-black/[0.03] text-neutral-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#B3B3B3]"
                      }`}
                    >
                      {item.tag}
                    </span>
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 sm:h-10 sm:w-10 ${
                        isOpen
                          ? "rotate-45 border-[#E30613] bg-[#E30613] text-white"
                          : "border-black/15 text-[#0A0A0A] dark:border-white/15 dark:text-white"
                      }`}
                      aria-hidden
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid items-center gap-6 border-t border-black/10 px-5 pb-6 pt-5 dark:border-white/10 sm:px-7 sm:pb-8 sm:pt-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
                      <div>
                        <p className="max-w-2xl text-sm leading-relaxed text-neutral-700 dark:text-[#D8D8D8] sm:text-base">
                          {item.summary}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {item.deliverables.map((d) => (
                            <span
                              key={d}
                              className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0A0A0A] dark:border-white/15 dark:bg-black/45 dark:text-white/85"
                            >
                              {d}
                            </span>
                          ))}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-4">
                          <SiteLink
                            href="/services"
                            className="group inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#0A0A0A] dark:hover:bg-white dark:hover:text-[#0A0A0A]"
                          >
                            Explore {item.title}
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden
                            />
                          </SiteLink>
                          <SiteLink
                            href="/contact"
                            className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600 underline-offset-4 transition-colors hover:text-[#E30613] hover:underline dark:text-[#B3B3B3]"
                          >
                            Discuss your project
                          </SiteLink>
                        </div>
                      </div>

                      <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-[#0A0A0A] p-4 dark:border-white/10 sm:h-64">
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(227,6,19,0.24),transparent_65%)]" />
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="relative z-10 h-full w-full object-contain transition-transform duration-500 hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Keyword Marquee (#mots-expertise) */}
      <div
        className="relative z-10 mt-14 overflow-hidden border-y border-black/10 bg-[#FAFAFA] py-5 transition-colors duration-300 dark:border-white/10 dark:bg-black md:mt-20"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 98%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 98%)",
        }}
      >
        <div className="flex w-max animate-marquee gap-4">
          {[...EXPERTISE_KEYWORDS, ...EXPERTISE_KEYWORDS, ...EXPERTISE_KEYWORDS].map(
            (kw, idx) => (
              <div
                key={`${kw}-${idx}`}
                className="inline-flex items-center gap-3 rounded-full border border-black/10 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] dark:border-white/15 dark:bg-[#111111] dark:text-white/90"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
                {kw}
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
