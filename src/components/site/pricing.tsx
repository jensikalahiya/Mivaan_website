import { ArrowRight, Check, Star } from "lucide-react";
import { useState } from "react";
import { Reveal, SiteLink } from "./chrome";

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

  return (
    <Reveal
      delay={index * 90}
      className={`relative flex h-full flex-col rounded-3xl border p-6 transition-colors duration-500 sm:p-7 ${
        popular
          ? "border-[#E30613] bg-[#0D0607] shadow-[0_0_90px_-40px_#E30613] lg:-mt-4"
          : "border-white/10 bg-[#0A0A0A] hover:border-[#E30613]/50"
      }`}
    >
      {popular && (
        <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#E30613] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white shadow-[0_0_30px_-8px_#E30613]">
          <Star className="h-3 w-3 fill-current" aria-hidden /> Most Popular
        </span>
      )}

      <div className="text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E30613]">
          {plan.label}
        </span>
        <h3 className="font-display mt-2 text-2xl text-white sm:text-[1.7rem]">{plan.name}</h3>
        <div className="mt-4 flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1">
          <span className="font-display text-[clamp(2rem,3vw,2.6rem)] leading-none text-white">
            {inr(price.amount)}
          </span>
          <span className="text-sm text-[#B3B3B3]">{price.unit}</span>
        </div>
        <p className="mt-2 min-h-[1.25rem] text-xs font-semibold text-[#F9232F]">
          {price.note ?? "Billed monthly"}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label={`${plan.name} billing period`}
        className="mt-5 grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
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
              className={`rounded-full px-2 py-2 text-xs font-semibold transition-colors duration-300 ${
                active
                  ? "bg-[#E30613] text-white shadow-[0_0_24px_-8px_#E30613]"
                  : "text-[#B3B3B3] hover:text-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-black/40 py-4 text-center">
        {[
          ...plan.stats,
          [price.months, price.months === "1" ? "Month" : "Months"] as [string, string],
        ].map(([value, label]) => (
          <div key={label} className="px-2">
            <div className="font-display text-xl text-white">{value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#B3B3B3]">
              {label}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 text-sm leading-relaxed text-[#B3B3B3]">{plan.bestFor}</p>

      <ul className="mt-5 flex-1 space-y-3 border-t border-white/10 pt-5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-white/85">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E30613]" aria-hidden />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <SiteLink
        href="/#contact"
        className={`group mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300 ${
          popular
            ? "bg-[#E30613] text-white shadow-[0_0_45px_-15px_#E30613] hover:scale-[1.02]"
            : "border border-white/20 text-white hover:border-[#E30613] hover:bg-[#E30613]"
        }`}
      >
        Get Started
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </SiteLink>
    </Reveal>
  );
}

export function Pricing({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <section id="pricing" className="relative overflow-hidden bg-black py-16 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-48 top-24 h-[34rem] w-[34rem] bg-[radial-gradient(circle,rgba(227,6,19,0.12),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 bottom-0 h-[26rem] w-[26rem] bg-[radial-gradient(circle,rgba(227,6,19,0.12),transparent_68%)]"
      />
      <div className="page-shell relative">
        <Reveal className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
            Pricing
          </span>
          <Heading className="font-display mx-auto mt-4 max-w-4xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
            Simple plans for <span className="text-[#E30613]">real growth</span>.
          </Heading>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#B3B3B3] sm:text-base">
            Pick a digital marketing plan and pay monthly, quarterly or annually. Go annual and get
            1 month free.
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-6xl gap-6 md:mt-16 lg:grid-cols-3 lg:items-start">
          {PLANS.map((plan, index) => (
            <PlanCard key={plan.name} plan={plan} index={index} />
          ))}
        </div>

        <Reveal delay={120} className="mx-auto mt-10 max-w-3xl text-center text-sm text-[#B3B3B3]">
          Need something tailored to your business?{" "}
          <SiteLink
            href="/#contact"
            className="font-medium text-white underline underline-offset-4 transition-colors hover:text-[#E30613]"
          >
            Ask us for a custom plan
          </SiteLink>
          .
        </Reveal>
      </div>
    </section>
  );
}
