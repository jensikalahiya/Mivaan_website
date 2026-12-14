import { ArrowRight, Check, Star } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { StageLoader } from "@/components/ui/StageLoader";
import { Reveal, SiteLink } from "./chrome";

const PricingCardsStage = lazy(
  () => import("@/components/three/PricingCardsStage"),
);

type Billing = "monthly" | "quarterly" | "annual";

type Plan = {
  label: string;
  name: string;
  monthly: number;
  bestFor: string;
  stats: Array<[value: string, label: string]>;
  features: string[];
  popular?: boolean;
};

/** Annual billing: client pays 12 months and receives 13 months of service. */
const ANNUAL_PAID_MONTHS = 12;
const ANNUAL_FREE_MONTHS = 1;

const PLANS: Plan[] = [
  {
    label: "Plan 01",
    name: "Starter Package",
    monthly: 15000,
    bestFor: "Best for new and local businesses building their online presence.",
    stats: [
      ["10", "Posts/mo"],
      ["₹1K", "Ad spend"],
    ],
    features: [
      "10 social media posts",
      "Full social media handling (Instagram & Facebook)",
      "Google Ads + Meta Ads (Facebook & Instagram)",
      "₹1,000 ad spend included",
      "Basic SEO optimization",
      "Monthly performance report",
      "Free Google & social media account setup (worth ₹2,000)",
    ],
  },
  {
    label: "Plan 02",
    name: "Growth Package",
    monthly: 30000,
    bestFor: "Best for growing brands ready to scale content, ads and leads.",
    stats: [
      ["20+4", "Posts + reels"],
      ["₹2K", "Ad spend"],
    ],
    features: [
      "20 social media posts + 4 professional reels",
      "Full social media handling + Google Accounts",
      "Google & Meta Ads",
      "₹2,000 ad spend included",
      "Technical SEO optimization",
      "Monthly performance report",
      "Quarterly marketing strategy consultation",
    ],
    popular: true,
  },
  {
    label: "Plan 03",
    name: "Premium Package",
    monthly: 55000,
    bestFor: "Best for brands that want a complete, strategy-led marketing team.",
    stats: [
      ["30+8", "Posts + reels"],
      ["₹3K", "Ad spend"],
    ],
    features: [
      "30 social media posts + 8 professional reels",
      "Full social media handling",
      "Google & Meta Ads",
      "₹3,000 ad spend included",
      "Complete Advance + Technical SEO",
      "Advanced analytics & reporting",
      "Monthly marketing strategy consultation",
    ],
  },
];

const BILLING_OPTIONS: Array<[Billing, string]> = [
  ["monthly", "Monthly"],
  ["quarterly", "Quarterly"],
  ["annual", "Annual"],
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function priceFor(plan: Plan, billing: Billing) {
  switch (billing) {
    case "monthly":
      return { amount: plan.monthly, unit: "/month", months: "1", note: null as string | null };
    case "quarterly":
      return {
        amount: plan.monthly * 3,
        unit: "/quarter",
        months: "3",
        note: "Billed every 3 months",
      };
    case "annual":
      return {
        amount: plan.monthly * ANNUAL_PAID_MONTHS,
        unit: "/year",
        months: `${ANNUAL_PAID_MONTHS}+${ANNUAL_FREE_MONTHS}`,
        note: `Pay for ${ANNUAL_PAID_MONTHS} Months + ${ANNUAL_FREE_MONTHS} Month Free`,
      };
  }
}

function PlanCard({ plan, index }: { plan: Plan; index: number }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  const price = priceFor(plan, billing);
  const popular = plan.popular;
  const tiltClass =
    index === 0
      ? "lg:-rotate-[2deg] lg:translate-y-4"
      : index === 1
        ? "lg:rotate-[2deg] lg:-translate-y-4 lg:pb-8"
        : "lg:rotate-[2.5deg] lg:translate-y-4";

  return (
    <Reveal
      delay={index * 90}
      className={`relative flex h-full flex-col rounded-[28px] border p-5 transition-all duration-500 sm:p-6 ${tiltClass} lg:hover:rotate-0 lg:hover:z-10 ${
        popular
          ? "border-[#E30613] bg-[#0A0A0A] text-white shadow-[0_28px_80px_-30px_rgba(227,6,19,0.45)] dark:bg-[#111111]"
          : "border-black/10 bg-[#FAFAFA] text-[#0A0A0A] hover:border-[#E30613]/45 dark:border-white/10 dark:bg-[#0B0B0B] dark:text-white"
      }`}
    >
      {/* Top header row with plan name and top-right status notch */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
              popular ? "text-[#F9232F]" : "text-[#E30613] dark:text-[#F9232F]"
            }`}
          >
            {plan.label}
          </span>
          <h3
            className={`font-display mt-1 text-xl sm:text-2xl ${
              popular ? "text-white" : "text-[#0A0A0A] dark:text-white"
            }`}
          >
            {plan.name}
          </h3>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
            popular
              ? "bg-[#E30613] text-white shadow-[0_0_24px_-6px_#E30613]"
              : "border border-black/10 bg-white text-neutral-700 dark:border-white/15 dark:bg-white/[0.05] dark:text-white/80"
          }`}
        >
          {popular ? (
            <>
              <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
              Popular
            </>
          ) : (
            <>
              Active
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
            </>
          )}
        </span>
      </div>

      {/* Price + stacked billing unit/note beside it */}
      <div className="mt-4 flex items-center gap-3">
        <span
          className={`font-display text-[clamp(1.95rem,2.7vw,2.6rem)] leading-none ${
            popular ? "text-white" : "text-[#0A0A0A] dark:text-white"
          }`}
        >
          {inr(price.amount)}
        </span>
        <div className="flex flex-col text-left leading-tight">
          <span
            className={`text-xs font-medium ${
              popular ? "text-white/75" : "text-neutral-600 dark:text-[#B3B3B3]"
            }`}
          >
            {price.unit}
          </span>
          <span className="mt-0.5 text-[11px] font-semibold text-[#E30613] dark:text-[#F9232F]">
            {price.note ?? "Billed monthly"}
          </span>
        </div>
      </div>

      <p
        className={`mt-3 text-xs leading-relaxed sm:text-[13px] ${
          popular ? "text-white/75" : "text-neutral-600 dark:text-[#B3B3B3]"
        }`}
      >
        {plan.bestFor}
      </p>

      {/* Compact billing period selector */}
      <div
        role="radiogroup"
        aria-label={`${plan.name} billing period`}
        className={`mt-4 grid grid-cols-3 gap-1 rounded-full border p-1 ${
          popular
            ? "border-white/15 bg-white/[0.06]"
            : "border-black/10 bg-black/[0.04] dark:border-white/10 dark:bg-black/60"
        }`}
      >
        {BILLING_OPTIONS.map(([value, label]) => {
          const active = billing === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setBilling(value)}
              className={`rounded-full px-2 py-1.5 text-[11px] font-semibold transition-colors duration-300 ${
                active
                  ? "bg-[#E30613] text-white shadow-[0_0_20px_-6px_#E30613]"
                  : popular
                    ? "text-white/70 hover:text-white"
                    : "text-neutral-600 hover:text-[#0A0A0A] dark:text-[#B3B3B3] dark:hover:text-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Compact 3-stat strip */}
      <div
        className={`mt-3.5 grid grid-cols-3 divide-x rounded-xl border py-2.5 text-center ${
          popular
            ? "divide-white/15 border-white/15 bg-white/[0.04]"
            : "divide-black/10 border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-black/40"
        }`}
      >
        {[
          ...plan.stats,
          [price.months, price.months === "1" ? "Month" : "Months"] as [string, string],
        ].map(([value, label]) => (
          <div key={label} className="px-1.5">
            <div
              className={`font-display text-base sm:text-lg ${
                popular ? "text-white" : "text-[#0A0A0A] dark:text-white"
              }`}
            >
              {value}
            </div>
            <div
              className={`mt-0.5 text-[9px] uppercase tracking-[0.14em] ${
                popular ? "text-white/65" : "text-neutral-500 dark:text-[#8E8E8E]"
              }`}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Dashed divider matching reference scaffold */}
      <div
        className={`my-4 border-t border-dashed ${
          popular ? "border-white/15" : "border-black/15 dark:border-white/15"
        }`}
      />

      {/* Checklist with circular red check badges */}
      <ul className="flex-1 space-y-2.5">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className={`flex items-start gap-2.5 text-xs leading-snug sm:text-[13px] ${
              popular ? "text-white/90" : "text-neutral-800 dark:text-[#E2E2E2]"
            }`}
          >
            <span
              className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#E30613] text-white"
              aria-hidden
            >
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Centered bottom pill CTA */}
      <div className="mt-6 flex justify-center">
        <SiteLink
          href="/contact"
          className={`group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-300 ${
            popular
              ? "bg-white text-[#0A0A0A] hover:bg-[#E30613] hover:text-white"
              : "border border-black/15 bg-white text-[#0A0A0A] hover:border-[#E30613] hover:bg-[#E30613] hover:text-white dark:border-white/20 dark:bg-transparent dark:text-white"
          }`}
        >
          Get Started
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </SiteLink>
      </div>
    </Reveal>
  );
}

export function Pricing({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [stageMounted, setStageMounted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setStageMounted(true);
      },
      { rootMargin: "550px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="relative overflow-x-clip bg-white py-16 transition-colors duration-300 dark:bg-black md:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-48 top-24 h-[34rem] w-[34rem] bg-[radial-gradient(circle,rgba(227,6,19,0.08),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(227,6,19,0.14),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 bottom-0 h-[26rem] w-[26rem] bg-[radial-gradient(circle,rgba(227,6,19,0.08),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(227,6,19,0.12),transparent_68%)]"
      />
      <div className="page-shell relative">
        <Reveal className="text-center">
        
          <Heading className="font-display mx-auto mt-4 max-w-4xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-[#0A0A0A] text-balance dark:text-white">
            Simple plans for <span className="text-[#E30613]">real growth</span>.
          </Heading>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3] sm:text-base">
            Pick a digital marketing plan and pay monthly, quarterly or annually. Go annual and get
            1 month free.
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-7xl items-center gap-8 py-4 md:mt-16 xl:grid-cols-[270px_1fr] xl:gap-8 xl:py-8">
          <div className="mx-auto w-full max-w-xs xl:sticky xl:top-28 xl:max-w-none">
            {stageMounted ? (
              <Suspense
                fallback={
                  <StageLoader
                    label="Loading 3D host"
                    className="h-[400px] w-full lg:h-[580px]"
                  />
                }
              >
                <PricingCardsStage active={inView} />
              </Suspense>
            ) : (
              <div className="h-[400px] w-full lg:h-[580px]" />
            )}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-7">
            {PLANS.map((plan, index) => (
              <PlanCard key={plan.name} plan={plan} index={index} />
            ))}
          </div>
        </div>

        <Reveal delay={120} className="mx-auto mt-10 max-w-3xl text-center text-sm text-neutral-600 dark:text-[#B3B3B3]">
          Need something tailored to your business?{" "}
          <SiteLink
            href="/contact"
            className="font-medium text-[#0A0A0A] underline underline-offset-4 transition-colors hover:text-[#E30613] dark:text-white"
          >
            Ask us for a custom plan
          </SiteLink>
          .
        </Reveal>
      </div>
    </section>
  );
}
