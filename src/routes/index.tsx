import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Cpu,
  CheckCircle2,
  Code2,
  Facebook,
  GraduationCap,
  HeartPulse,
  Hotel,
  Instagram,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MousePointerClick,
  Palette,
  Phone,
  Rocket,
  Share2,
  ShoppingCart,
  Store,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

const LOGO_ASSETS = {
  mark: "/PNG/only-logo.png",
  lockupLight: "/PNG/light-side-logo.png",
  lockupDark: "/PNG/black-side-logo.png",
  stackedLight: "/PNG/light-logo.png",
  stackedDark: "/PNG/black-logo.png",
  wordmarkLight: "/PNG/name-light-logo.png",
  wordmarkDark: "/PNG/name-black-logo.png",
} as const;

export const Route = createFileRoute("/")({
  component: Index,
});

/* ------------------------------ Reveal helper ------------------------------ */
function Reveal({
  children,
  delay = 0,
  className = "",
  as: As = "div",
  onPointerEnter,
  onPointerLeave,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: React.ElementType;
  onPointerEnter?: React.PointerEventHandler<HTMLElement>;
  onPointerLeave?: React.PointerEventHandler<HTMLElement>;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <As
      ref={ref}
      style={{ animationDelay: `${delay}ms` }}
      className={`${shown ? "animate-fade-up" : "opacity-0"} ${className}`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </As>
  );
}

/* --------------------------------- Logo ---------------------------------- */
function Logo({
  className = "",
  imageClassName = "h-10 sm:h-11",
}: {
  className?: string;
  imageClassName?: string;
}) {
  return (
    <a
      href="#home"
      aria-label="MIVAAN home"
      className={`inline-flex items-center group ${className}`}
    >
      <img
        src={LOGO_ASSETS.lockupLight}
        alt="MIVAAN Digital Solutions"
        decoding="async"
        className={`${imageClassName} w-auto max-w-[185px] object-contain drop-shadow-[0_0_22px_rgba(227,6,19,0.22)] transition duration-500 group-hover:scale-[1.03]`}
      />
    </a>
  );
}

/* --------------------------------- Nav ---------------------------------- */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [
    ["Home", "#home"],
    ["Services", "#services"],
    ["Work", "#work"],
    ["Packages", "#packages"],
    ["About", "#about"],
    ["Contact", "#contact"],
  ];
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-black/80 backdrop-blur-xl border-b border-[#E30613]/40"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="page-shell flex items-center justify-between py-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-9">
          {links.map(([l, h]) => (
            <a
              key={h}
              href={h}
              className="relative text-sm text-[#B3B3B3] hover:text-white transition-colors duration-300 after:absolute after:left-0 after:-bottom-1.5 after:h-px after:w-0 after:bg-[#E30613] after:transition-all after:duration-500 hover:after:w-full"
            >
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_40px_-10px_#E30613] hover:shadow-[0_0_60px_-5px_#E30613] hover:scale-[1.03] transition-all duration-300"
          >
            Get a Quote
            <span aria-hidden>→</span>
          </a>
          <button
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden grid h-10 w-10 place-items-center rounded-md border border-white/15"
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 top-0 h-px w-full bg-white transition-all ${
                  open ? "translate-y-1.5 rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 bottom-0 h-px w-full bg-white transition-all ${
                  open ? "-translate-y-1 -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>
      {/* Mobile drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-500 ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        } bg-black/95 border-t border-white/10`}
      >
        <div className="px-6 py-6 flex flex-col gap-4">
          {links.map(([l, h]) => (
            <a
              key={h}
              href={h}
              onClick={() => setOpen(false)}
              className="text-lg font-display text-white"
            >
              {l}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            aria-label="Get a Quote"
            className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-[0px] font-medium text-white after:text-sm after:content-[\'Get_a_Quote\']"
          >
            Start a Project →
          </a>
        </div>
      </div>
    </header>
  );
}

/* --------------------------------- Hero ---------------------------------- */
function Hero() {
  const networkCards = [
    {
      title: "Website Design",
      value: "Fast websites",
      position: "left-[3%] top-[7%] sm:left-[5%]",
    },
    {
      title: "Lead Funnels",
      value: "More enquiries",
      position: "left-[3%] top-1/2 -translate-y-1/2 sm:left-[5%]",
    },
    {
      title: "Google Ads",
      value: "Search intent",
      position: "bottom-[7%] left-[3%] sm:left-[5%]",
    },
    {
      title: "Meta Ads",
      value: "Demand capture",
      position: "right-[3%] top-[7%] sm:right-[5%]",
    },
    {
      title: "Landing Pages",
      value: "Higher conversion",
      position: "right-[3%] top-1/2 -translate-y-1/2 sm:right-[5%]",
    },
    {
      title: "Social Media",
      value: "Brand momentum",
      position: "bottom-[7%] right-[3%] sm:right-[5%]",
    },
  ];
  const spiderPaths = [
    "M128 112 L220 112 L318 236 L380 280",
    "M128 280 L268 280 L380 280",
    "M128 448 L222 448 L318 324 L380 280",
    "M632 112 L540 112 L442 236 L380 280",
    "M632 280 L492 280 L380 280",
    "M632 448 L538 448 L442 324 L380 280",
  ];

  return (
    <section
      id="home"
      className="relative min-h-screen overflow-hidden bg-[#0A0A0A] grain"
    >
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%)",
          }}
        />
        <div className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-[#E30613]/25 blur-[160px]" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-[#E30613]/10 blur-[140px]" />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E30613]/10" />
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img src="/hero.png" alt="" decoding="async" className="absolute inset-0 h-full w-full origin-right object-cover object-[68%_center] mix-blend-screen opacity-100 lg:object-contain lg:object-right lg:scale-[0.9]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0A0A0A_0%,rgba(10,10,10,0.9)_32%,rgba(10,10,10,0.28)_58%,rgba(10,10,10,0.04)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,10,0.55)_0%,transparent_28%,rgba(10,10,10,0.08)_100%)]" />
      </div>

      <div className="page-shell relative z-10 flex min-h-screen flex-col justify-center pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] xl:gap-16">
          <div>
            <Reveal delay={120}>
              <h1 className="font-display text-[clamp(1.5rem,4.0vw,4.0rem)] max-w-5xl text-balance text-white">
                Marketing that turns attention into{" "}
                <span className="block text-[#E30613]">qualified leads.</span>
              </h1>
            </Reveal>

            <Reveal delay={220} className="mt-6 max-w-2xl sm:mt-8">
              <p className="text-base leading-relaxed text-[#B3B3B3]">
                MIVAAN builds campaign funnels, landing pages, social content
                and websites that help ambitious brands grow with clarity,
                consistency and measurable results.
              </p>
            </Reveal>

            <Reveal delay={320} className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">
              <a
                href="#contact"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-6 py-3.5 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_0_80px_-5px_#E30613] sm:w-auto sm:px-7 sm:py-4"
              >
                Get a Quote
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </a>
              <a
                href="#services"
                className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.02] px-6 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:bg-white/[0.06] sm:w-auto sm:px-7 sm:py-4"
              >
                See Growth Services
              </a>
            </Reveal>
          </div>

          <Reveal delay={260} className="hidden">
            <div className="absolute inset-0 rounded-full bg-[#E30613]/14 blur-[130px]" />
            <div className="relative z-10 mx-auto flex min-h-[410px] max-w-[780px] items-center justify-center overflow-visible sm:min-h-[540px] lg:min-h-[620px]">
              <div aria-hidden className="absolute inset-[10%] rounded-full bg-[#E30613]/20 blur-[70px]" />
              <div aria-hidden className="absolute inset-[9%] rounded-full border border-[#E30613]/15" />
              <div aria-hidden className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle_at_center,rgba(227,6,19,0.32)_1px,transparent_1px)] [background-size:18px_18px]" />
              <img
                src="/hero.png"
                alt="MIVAAN growth and marketing visual"
                decoding="async"
                className="relative z-10 h-auto max-h-[720px] w-[132%] max-w-none object-contain mix-blend-screen drop-shadow-[0_0_70px_rgba(227,6,19,0.4)]"
                style={{
                  maskImage: "none",
                  WebkitMaskImage: "none",
                }}
              />
            </div>
            <div className="hidden growth-spider relative mx-auto min-h-[410px] max-w-[760px] overflow-visible sm:min-h-[540px] lg:min-h-[620px]">

              <svg
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 760 560"
                preserveAspectRatio="none"
              >
                {spiderPaths.map((path) => (
                  <path key={`base-${path}`} d={path} className="spider-line" />
                ))}
                {spiderPaths.map((path, index) => (
                  <path
                    key={`light-${path}`}
                    d={path}
                    className="spider-light"
                    style={{ animationDelay: `${index * 0.38}s` }}
                    pathLength={1}
                  />
                ))}
              </svg>

              <div className="absolute left-1/2 top-1/2 z-20 w-[116px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E30613]/55 bg-black/90 px-3 py-7 text-center shadow-[0_0_60px_-16px_#E30613] animate-spider-node sm:w-[230px] sm:px-8 sm:py-12">
                <div className="font-display text-lg leading-none text-white sm:text-3xl">
                  Business Growth
                </div>
              </div>

              {networkCards.map((card, index) => {
                return (
                  <div
                    key={card.title}
                    className={`group absolute z-20 h-[76px] w-[94px] overflow-hidden border border-white/12 bg-[#0A0A0A]/90 shadow-[0_22px_70px_-48px_#E30613] transition duration-500 hover:border-[#E30613]/55 sm:h-[128px] sm:w-[168px] ${card.position}`}
                    style={{
                      clipPath:
                        "polygon(0 0, calc(100% - 34px) 0, 100% 30px, 100% 100%, 0 100%)",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.14] via-white/[0.035] to-transparent" />
                    <div className="absolute -left-8 top-0 h-full w-14 rotate-12 bg-white/10 blur-sm" />
                    <div className="absolute left-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-black/55 sm:left-3 sm:top-3 sm:h-9 sm:w-9">
                      <span
                        className="absolute inset-0 rounded-full border border-white/15 border-t-[#E30613] border-r-[#E30613] animate-service-spin"
                        style={{ animationDelay: `${index * -220}ms` }}
                      />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] shadow-[0_0_16px_#E30613]" />
                    </div>
                    <div className="absolute inset-x-1.5 bottom-1.5 rounded-md border border-white/10 bg-white/[0.05] p-1.5 backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-3">
                      <div className="text-[9px] font-medium leading-tight text-white sm:text-sm">
                        {card.title}
                      </div>
                      <div className="mt-1 hidden text-[10px] uppercase tracking-[0.14em] text-[#B3B3B3] sm:block">
                        {card.value}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black shadow-[0_0_28px_#E30613]" />
              <div className="pointer-events-none absolute inset-x-8 bottom-7 z-10 h-px bg-gradient-to-r from-transparent via-[#E30613]/50 to-transparent" />
            </div>
          </Reveal>
        </div>

      </div>
    </section>
  );
}

function HeroLegacy() {
  return (
    <section
      id="home"
      className="relative min-h-screen overflow-hidden grain bg-[#0A0A0A]"
    >
      {/* Background grid + glow */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%)",
          }}
        />
        <div className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-[#E30613]/25 blur-[160px]" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-[#E30613]/10 blur-[140px]" />
      </div>
      <img
        src={LOGO_ASSETS.mark}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute right-[-10rem] top-1/2 hidden w-[min(42vw,560px)] -translate-y-1/2 opacity-[0.08] mix-blend-screen lg:block"
      />

      <div className="page-shell relative z-10 flex min-h-screen flex-col justify-center pt-32 pb-24">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#B3B3B3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" />
            Crafted in Surat — Built for the world
          </div>
        </Reveal>

        <Reveal delay={120}>
          <h1 className="font-display mt-8 text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
            Digital systems
            <br />
            with <span className="text-[#E30613]">cinematic</span> craft.
          </h1>
        </Reveal>

        <Reveal delay={220} className="mt-8 max-w-2xl">
          <p className="text-lg md:text-xl text-[#B3B3B3] leading-relaxed">
            MIVAAN is a digital studio designing brands, interfaces and
            performance ecosystems for ambitious teams across India and
            beyond.
          </p>
        </Reveal>

        <Reveal delay={320} className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#contact"
            className="group inline-flex items-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] hover:shadow-[0_0_80px_-5px_#E30613] hover:scale-[1.03] transition-all duration-500"
          >
            Get a Quote
            <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href="#work"
            className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/[0.02] px-7 py-4 text-sm font-medium text-white hover:bg-white/[0.06] transition-all duration-300"
          >
            View Selected Work
          </a>
        </Reveal>

        {/* Stats strip */}
        <Reveal delay={460} className="mt-20 grid grid-cols-2 gap-px md:grid-cols-4 border-t border-white/10">
          {[
            ["08+", "Years crafting"],
            ["120", "Projects shipped"],
            ["32", "Brands scaled"],
            ["4.9", "Average client score"],
          ].map(([n, l]) => (
            <div key={l} className="pt-6">
              <div className="font-display text-3xl md:text-4xl text-white">{n}</div>
              <div className="mt-1 text-xs uppercase tracking-widest text-[#B3B3B3]">{l}</div>
            </div>
          ))}
        </Reveal>
      </div>

      {/* Scroll indicator */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        <span className="text-[10px] uppercase tracking-[0.3em] text-[#B3B3B3]">Scroll</span>
        <span className="relative grid h-9 w-5 place-items-start rounded-full border border-white/30 pt-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-scroll-dot" />
        </span>
      </div>
    </section>
  );
}

/* ---------------------------- Marquee divider ---------------------------- */
function Marquee() {
  const items = [
    "Brand Systems",
    "Performance Marketing",
    "UI/UX Design",
    "Website Design",
    "Motion & Identity",
    "SEO & Analytics",
  ];
  return (
    <div className="relative overflow-hidden border-y border-white/10 py-6 bg-black">
      <div className="flex w-max animate-marquee gap-16">
        {[...items, ...items, ...items].map((t, i) => (
          <div key={i} className="flex items-center gap-16 font-display text-2xl md:text-3xl text-white/70">
            {t}
            <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Services ------------------------------- */
function Services() {
  const [activeService, setActiveService] = useState(0);
  const items: Array<{
    n: string;
    t: string;
    d: string;
    icon: LucideIcon;
    image: string;
    line: string;
    tags: string[];
  }> = [
    {
      n: "01",
      t: "Digital Marketing",
      d: "Revenue-focused campaigns and funnels built to turn attention into qualified conversations.",
      icon: Megaphone,
      image: "/Digital-marketing-3D.png",
      line: "Ads, funnels and promotion systems for measurable growth.",
      tags: [
        "Google Ads",
        "Meta Ads",
        "Lead Generation",
        "Brand Promotion",
        "Funnel Strategy",
      ],
    },
    {
      n: "02",
      t: "Website Design",
      d: "Sharp, fast, responsive websites that make your brand credible and easy to act on.",
      icon: Code2,
      image: "/website-design-3D.png",
      line: "Strategy, UX and responsive design in one polished build.",
      tags: ["Responsive Design", "CMS Ready", "SEO Structure", "Performance"],
    },
    {
      n: "03",
      t: "Landing Page Design",
      d: "Campaign pages designed around one action, one message and a clean conversion path.",
      icon: MousePointerClick,
      image: "/landing-page-design-3D.png",
      line: "Launch pages for offers, lead magnets, events and paid campaigns.",
      tags: ["Offer Framing", "A/B Ready", "Lead Capture", "Conversion Copy"],
    },
    {
      n: "04",
      t: "Graphic Design",
      d: "Visual assets that make every post, campaign and pitch feel unmistakably on-brand.",
      icon: Palette,
      image: "/graphic-design-3D.png",
      line: "Creative production for launches, ads, decks and daily brand touchpoints.",
      tags: ["Ad Creatives", "Brand Kits", "Social Posts", "Sales Collateral"],
    },
    {
      n: "05",
      t: "Social Media Management",
      d: "Consistent content systems for brands that need to show up with clarity and momentum.",
      icon: Share2,
      image: "/social-media-management-3D.png",
      line: "Planning, creative direction, publishing and performance feedback.",
      tags: ["Content Calendar", "Community", "Reels & Stories", "Reporting"],
    },
  ];

  return (
    <section id="services" className="relative overflow-hidden bg-black py-16 md:py-28">
      <div className="pointer-events-none absolute inset-0">
        <img
          src={LOGO_ASSETS.mark}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute -left-32 top-16 hidden w-[420px] opacity-[0.035] mix-blend-screen lg:block"
        />
        <div className="absolute right-[-18rem] top-1/3 h-[520px] w-[520px] rounded-full bg-[#E30613]/10 blur-[150px]" />
      </div>

      <div className="page-shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6 md:gap-10">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
              ◆ Services
            </span>
            <h2 className="font-display mt-4 max-w-6xl text-balance text-[clamp(1.5rem,4.0vw,4.0rem)] text-white">
              Growth services{" "}
              with <span className="text-[#E30613]">brand</span> discipline.
            </h2>
          </Reveal>
          <Reveal delay={150} className="max-w-md">
            <p className="leading-relaxed text-[#B3B3B3]">
              Pick one service or combine the whole system: campaigns, websites,
              landing pages, visuals and social operations built to work
              together.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:mt-12 lg:h-[560px] lg:flex-row lg:gap-5">
          {items.map((s, i) => {
            const Icon = s.icon;
            const isActive = activeService === i;

            return (
              <Reveal
                key={s.n}
                delay={i * 80}
                className={`min-w-0 transition-[flex] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:min-h-0 ${
                  isActive ? "lg:flex-[2.45]" : "lg:flex-[0.62]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isActive}
                  onClick={() => setActiveService(i)}
                  onFocus={() => setActiveService(i)}
                  onMouseEnter={() => setActiveService(i)}
                  onPointerEnter={() => setActiveService(i)}
                  className={`group relative flex w-full min-w-0 overflow-hidden rounded-lg border text-left transition-all duration-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F9232F] lg:h-full ${
                    isActive
                      ? "min-h-[320px] border-[#E30613]/70 bg-[#101010] shadow-[0_24px_80px_-50px_#E30613] sm:min-h-[360px] lg:min-h-0"
                      : "min-h-[140px] border-white/10 bg-[#080808] hover:border-[#E30613]/40 sm:min-h-[190px] lg:min-h-0"
                  }`}
                >
                  <img
                    src={s.image}
                    alt=""
                    aria-hidden="true"
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className={`pointer-events-none absolute inset-0 h-full w-full bg-[#050505] object-contain transition-all duration-700 ${
                      isActive
                        ? "scale-100 opacity-100 saturate-125"
                        : "scale-100 opacity-80 saturate-75 group-hover:opacity-100 group-hover:saturate-100"
                    }`}
                  />
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[62%] bg-gradient-to-t from-black via-black/80 to-transparent" />
                  <span
                    aria-hidden
                     className={`absolute inset-x-0 bottom-0 z-[2] h-0.5 origin-left bg-[#E30613] transition-transform duration-700 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />

                  <span className="relative z-10 flex h-full w-full flex-col p-5 sm:p-7 md:p-9">
                    <span className="flex items-start justify-between gap-4">
                      <span className="font-display text-sm text-[#E30613]">
                        {s.n}
                      </span>
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-all duration-500 ${
                          isActive
                            ? "border-[#E30613]/50 bg-[#E30613] text-white"
                            : "border-white/15 bg-white/[0.03] text-[#E30613]"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                    </span>

                    <span className="mt-auto block">
                      <span
                        className={`block max-w-lg font-display text-white transition-all duration-500 ${
                          isActive
                            ? "text-3xl sm:text-4xl md:text-5xl"
                            : "text-2xl sm:text-3xl lg:text-[1.7rem]"
                        }`}
                      >
                        {s.t}
                      </span>

                      <span
                        className={`grid transition-[grid-template-rows,opacity,margin] duration-700 ${
                          isActive
                            ? "mt-6 grid-rows-[1fr] opacity-100"
                            : "mt-0 grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-xl text-sm leading-relaxed text-[#D8D8D8] sm:text-base">
                            {s.d}
                          </span>
                          <span className="mt-4 flex items-start gap-2 text-sm text-white/80 sm:mt-5">
                            <CheckCircle2
                              className="h-4 w-4 text-[#E30613]"
                              aria-hidden
                            />
                            {s.line}
                          </span>
                          <span className="mt-7 flex flex-wrap gap-2">
                            {s.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-xs text-[#D8D8D8]"
                              >
                                {t}
                              </span>
                            ))}
                          </span>
                        </span>
                      </span>
                    </span>
                  </span>

                  <span
                    aria-hidden
                    className={`hidden absolute right-6 top-6 text-[#E30613] transition-all duration-500 ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-2 opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <ArrowUpRight className="h-8 w-8" />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>

        <Reveal
          delay={520}
          className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7 sm:mt-12 sm:pt-8"
        >
          <p className="max-w-xl text-sm leading-relaxed text-[#B3B3B3]">
            Need the full growth engine? We can combine strategy, creative,
            campaigns and web into one focused monthly system.
          </p>
          <a
            href="#contact"
            className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_0_80px_-5px_#E30613] sm:w-auto"
          >
            Explore Services
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function ServicesLegacy() {
  const items = [
    {
      n: "01",
      t: "Digital Marketing",
      d: "Performance campaigns, paid social, SEO and analytics engineered to compound revenue.",
      tags: ["Paid Media", "SEO", "Analytics", "CRM"],
    },
    {
      n: "02",
      t: "UI / UX Design",
      d: "Interfaces with editorial precision — research-led, conversion-aware, visually unforgettable.",
      tags: ["Research", "Wireframes", "Design Systems", "Prototyping"],
    },
    {
      n: "03",
      t: "Website Design",
      d: "Fast, accessible, conversion-ready website design on modern stacks.",
      tags: ["Next.js", "TanStack", "Headless CMS", "Edge"],
    },
    {
      n: "04",
      t: "Performance Systems",
      d: "Brand and growth operations stitched together — automations, dashboards and lifecycle engines.",
      tags: ["Automation", "Lifecycle", "Reporting", "Ops"],
    },
  ];
  return (
    <section id="services" className="relative bg-black py-16 md:py-28">
      <div className="page-shell">
        <div className="flex items-end justify-between gap-10 flex-wrap">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
              ◆ Expertise
            </span>
            <h2 className="font-display mt-4 text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance max-w-3xl">
              Four disciplines.
              <br />
              One <span className="text-[#E30613]">obsessive</span> standard.
            </h2>
          </Reveal>
          <Reveal delay={150} className="max-w-md">
            <p className="text-[#B3B3B3] leading-relaxed">
              We operate as a small, senior studio — every engagement is led by
              the people who design and ship it.
            </p>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-px bg-white/10 border border-white/10 rounded-2xl overflow-hidden md:grid-cols-2">
          {items.map((s, i) => (
            <Reveal
              key={s.n}
              delay={i * 80}
              className="group relative bg-[#0A0A0A] p-8 md:p-12 transition-colors duration-500 hover:bg-[#101010]"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-sm text-[#E30613]">{s.n}</span>
                <span className="opacity-0 transition-opacity duration-500 group-hover:opacity-100 text-[#E30613]">
                  ↗
                </span>
              </div>
              <h3 className="font-display mt-8 text-3xl md:text-4xl text-white">
                {s.t}
              </h3>
              <p className="mt-4 max-w-md text-[#B3B3B3] leading-relaxed">{s.d}</p>
              <div className="mt-8 flex flex-wrap gap-2">
                {s.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs text-[#B3B3B3] border border-white/15 rounded-full px-3 py-1"
                  >
                    {t}
                  </span>
                ))}
              </div>
              {/* red bottom line drawing on hover */}
              <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-700 group-hover:scale-x-100" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Work --------------------------------- */
function Work() {
  const projects = [
    {
      t: "Healthcare Website System",
      c: "Website + SEO",
      tag: "Healthcare",
      result: "Built for patient enquiries with clear service paths and trust signals.",
      metric: "Patient enquiry flow",
      visual: "website",
      span: "md:col-span-2 md:row-span-2",
      h: "h-[520px]",
      artPosition: "0% 0%",
    },
    {
      t: "Real Estate Lead Page",
      c: "Landing Page",
      tag: "Real Estate",
      result: "Designed for property leads with offer-first copy and fast contact actions.",
      metric: "Property lead capture",
      visual: "landing",
      span: "",
      h: "h-[250px]",
      artPosition: "50% 0%",
    },
    {
      t: "Social Brand Kit",
      c: "Social Kit",
      tag: "Branding",
      result: "Reusable campaign creatives, post templates and promotional assets.",
      metric: "Campaign-ready assets",
      visual: "social",
      span: "",
      h: "h-[250px]",
      artPosition: "100% 0%",
    },
    {
      t: "Meta Ads Campaign",
      c: "Meta Ads",
      tag: "Performance",
      result: "Audience testing, campaign visuals and lead-generation funnel.",
      metric: "Audience testing system",
      visual: "ads",
      span: "",
      h: "h-[250px]",
      artPosition: "0% 100%",
    },
    {
      t: "E-commerce Growth Build",
      c: "Website + campaign",
      tag: "E-commerce",
      result: "Storefront improvements paired with paid traffic and retargeting.",
      metric: "Storefront growth loop",
      visual: "commerce",
      span: "",
      h: "h-[250px]",
      artPosition: "50% 100%",
    },
    {
      t: "Local Business Growth Story",
      c: "Client success story",
      tag: "Local Business",
      result: "A stronger website, clearer offer and repeatable enquiry system.",
      metric: "Repeat enquiry engine",
      visual: "growth",
      span: "md:col-span-2",
      h: "h-[300px]",
      artPosition: "100% 100%",
    },
  ];
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    scrollLeft: 0,
    startX: 0,
    suppressClick: false,
  });
  const [dragging, setDragging] = useState(false);

  const scrollProjects = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * Math.min(rail.clientWidth * 0.86, 820),
      behavior: "smooth",
    });
  };

  const handleProjectPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      dragRef.current.suppressClick = false;
      return;
    }

    const rail = railRef.current;
    if (!rail) return;

    dragRef.current = {
      active: true,
      moved: false,
      pointerId: event.pointerId,
      scrollLeft: rail.scrollLeft,
      startX: event.clientX,
      suppressClick: false,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleProjectPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      return;
    }

    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.active) return;

    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 6) {
      drag.moved = true;
    }
    rail.scrollLeft = drag.scrollLeft - delta;
  };

  const endProjectDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      return;
    }

    const drag = dragRef.current;
    if (event.currentTarget.hasPointerCapture(drag.pointerId)) {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    }

    drag.active = false;
    drag.suppressClick = drag.moved;
    setDragging(false);
    window.setTimeout(() => {
      dragRef.current.suppressClick = false;
    }, 0);
  };

  /* Legacy corner graphics are disabled in favour of the 3D portfolio artwork.
    switch (visual) {
      case "website":
        return (
          <div className="absolute right-4 top-5 z-10 w-[62%] max-w-[210px] origin-top-right rotate-[-5deg] rounded-xl border border-white/15 bg-black/70 p-2 shadow-[0_35px_90px_-50px_#E30613] sm:right-8 sm:top-8 sm:w-[46%] sm:max-w-none sm:min-w-[260px] sm:p-3">
            <div className="mb-2 flex gap-1.5 sm:mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] sm:h-2 sm:w-2" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/25 sm:h-2 sm:w-2" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/25 sm:h-2 sm:w-2" />
            </div>
            <div className="space-y-2 sm:space-y-3">
              <div className="h-14 rounded-lg bg-gradient-to-br from-[#E30613]/80 to-white/10 sm:h-20" />
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <span className="h-8 rounded bg-white/10 sm:h-12" />
                <span className="h-8 rounded bg-white/10 sm:h-12" />
                <span className="h-8 rounded bg-white/10 sm:h-12" />
              </div>
              <div className="h-2 w-2/3 rounded-full bg-white/20 sm:h-3" />
              <div className="h-2 w-1/2 rounded-full bg-[#E30613]/50 sm:h-3" />
            </div>
          </div>
        );
      case "landing":
        return (
          <div className="absolute right-4 top-5 z-10 w-28 rounded-xl border border-white/15 bg-black/60 p-2.5 shadow-[0_28px_80px_-48px_#E30613] sm:right-6 sm:top-6 sm:w-36 sm:p-3">
            <div className="h-8 rounded-md bg-[#E30613]/70 sm:h-10" />
            <div className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2">
              <span className="block h-2 rounded-full bg-white/25" />
              <span className="block h-2 w-2/3 rounded-full bg-white/15" />
              <span className="block h-6 rounded-md border border-[#E30613]/40 bg-[#E30613]/15 sm:h-8" />
            </div>
          </div>
        );
      case "social":
        return (
          <div className="absolute right-4 top-5 z-10 grid w-28 grid-cols-2 gap-1.5 sm:right-6 sm:top-6 sm:w-36 sm:gap-2">
            {[0, 1, 2, 3].map((n) => (
              <span
                key={n}
                className={`h-12 rounded-lg border border-white/10 sm:h-16 ${n === 0 ? "bg-[#E30613]/80" : "bg-white/10"}`}
              />
            ))}
          </div>
        );
      case "ads":
        return (
          <div className="absolute right-4 top-5 z-10 flex w-32 gap-2 sm:right-6 sm:top-6 sm:w-40">
            {[0, 1].map((n) => (
              <div key={n} className="w-16 rounded-xl border border-white/10 bg-black/55 p-1.5 sm:w-20 sm:p-2">
                <span className="block h-10 rounded-md bg-[#E30613]/60 sm:h-12" />
                <span className="mt-2 block h-2 rounded-full bg-white/20" />
                <span className="mt-1 block h-2 w-2/3 rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        );
      case "commerce":
        return (
          <div className="absolute right-4 top-6 z-10 flex items-end gap-1.5 sm:right-6 sm:top-7 sm:gap-2">
            {[52, 76, 48].map((height, n) => (
              <span
                key={height}
                className={`w-10 rounded-lg border border-white/10 sm:w-16 ${n === 1 ? "bg-[#E30613]/70" : "bg-white/10"}`}
                style={{ height: `clamp(2rem, ${height}px, 4.75rem)` }}
              />
            ))}
          </div>
        );
      default:
        return (
          <div className="absolute right-4 top-5 z-10 h-20 w-44 rounded-xl border border-white/10 bg-black/55 p-3 sm:right-8 sm:top-8 sm:h-28 sm:w-64 sm:p-4">
            <div className="flex h-full items-end gap-2 sm:gap-3">
              {[35, 52, 44, 72, 96].map((height, n) => (
                <span
                  key={height}
                  className={`flex-1 rounded-t ${n === 4 ? "bg-[#E30613]" : "bg-white/15"}`}
                  style={{ height }}
                />
              ))}
            </div>
          </div>
        );
    }
  */

  return (
    <section id="work" className="relative bg-[#0A0A0A] py-16 md:py-28 grain">
      <div className="page-shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">Portfolio / Previous Work</span>
            <h2 className="font-display mt-4 max-w-7xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
              Proof across websites, campaigns and
              <span className="text-[#E30613]"> creative systems.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-[#B3B3B3] leading-relaxed">
              Explore the kind of work we create for growing brands: website
              design, landing pages, campaign assets, graphic design systems and
              success-story focused growth projects.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <a href="#contact" className="text-sm text-[#B3B3B3] hover:text-white transition-colors">
              Let's discuss your Problems!
              <ArrowUpRight className="ml-2 inline h-4 w-4" aria-hidden />
            </a>
          </Reveal>
        </div>

        <div className="relative mt-10 md:mt-12">
          <div
            ref={railRef}
            onPointerDown={handleProjectPointerDown}
            onPointerMove={handleProjectPointerMove}
            onPointerUp={endProjectDrag}
            onPointerCancel={endProjectDrag}
            className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-7 pr-[10vw] select-none touch-pan-x [scrollbar-width:none] sm:gap-5 sm:pr-[12vw] [&::-webkit-scrollbar]:hidden ${
              dragging ? "cursor-grabbing scroll-auto" : "cursor-grab scroll-smooth"
            }`}
          >
            {projects.map((p, i) => (
              <Reveal
                key={p.t}
                delay={i * 60}
                className="group relative h-[390px] w-[80vw] max-w-[calc(100vw-4.5rem)] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#101010] sm:h-[440px] sm:w-[78vw] sm:max-w-[620px] md:h-[540px] md:w-[58vw] md:max-w-[780px] lg:w-[720px]"
              >
                {/* 3D portfolio art is rendered in the background layer below. */}
                <div aria-hidden className="absolute inset-0 bg-[#050505]">
                  <div className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2 overflow-hidden">
                    <div
                      className="absolute -inset-[5%]"
                      style={{
                        backgroundImage: "url('/portfolio-3d-sprite.png')",
                        backgroundSize: "300% 200%",
                        backgroundPosition: p.artPosition,
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.04),rgba(0,0,0,0.32))]" />
                </div>
                <a
                  href="#contact"
                  aria-label={`Open preview for ${p.t}`}
                  className="absolute inset-0 z-20"
                  draggable={false}
                  onClick={(event) => {
                    if (dragRef.current.suppressClick) {
                      event.preventDefault();
                    }
                  }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_34%),linear-gradient(0deg,#000_0%,rgba(0,0,0,0.72)_32%,transparent_72%)]" />
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)",
                    backgroundSize: "72px 72px",
                  }}
                />
                <span className="absolute top-5 right-6 font-display text-sm text-white/40">
                  0{i + 1}
                </span>
                <div className="absolute right-6 top-1/2 z-30 hidden -translate-y-1/2 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm text-white shadow-[0_0_42px_-22px_#E30613] backdrop-blur-xl transition-opacity duration-300 group-hover:opacity-0 md:flex">
                  <MousePointerClick className="h-4 w-4 text-[#E30613]" aria-hidden />
                  Drag
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 md:p-10">
                  <div className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
                    <span className="text-[9px] uppercase tracking-[0.22em] text-[#B3B3B3] sm:text-[10px] sm:tracking-[0.25em]">{p.tag}</span>
                  </div>
                  <h3 className="font-display mt-3 max-w-[13rem] text-[1.7rem] text-white sm:max-w-sm sm:text-3xl md:mt-4 md:max-w-xl md:text-5xl">{p.t}</h3>
                  <p className="mt-2 text-sm text-[#B3B3B3]">{p.c}</p>
                  <div className="mt-4 inline-flex max-w-full rounded-full border border-[#E30613]/30 bg-[#E30613]/10 px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-white/80 sm:mt-5 sm:text-[10px] sm:tracking-[0.16em]">
                    {p.metric}
                  </div>
                  <p className="mt-4 max-w-[17rem] text-xs leading-relaxed text-white/75 sm:max-w-sm sm:text-sm md:mt-5 md:max-w-lg md:text-base">
                    {p.result}
                  </p>
                </div>
                <span className="absolute left-5 top-5 z-30 grid h-9 w-9 place-items-center rounded-full bg-[#E30613] opacity-90 transition-opacity duration-500 group-hover:opacity-100 sm:left-6 sm:top-6 sm:h-11 sm:w-11 sm:opacity-0">
                  <ArrowUpRight className="h-4 w-4 text-white sm:h-5 sm:w-5" aria-hidden />
                </span>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 md:mt-8 md:pt-6">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#B3B3B3] sm:text-xs sm:tracking-[0.25em]">
              Portfolio 01-06
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous portfolio project"
                onClick={() => scrollProjects(-1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] sm:h-12 sm:w-12"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next portfolio project"
                onClick={() => scrollProjects(1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] sm:h-12 sm:w-12"
              >
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
/* -------------------------------- Process -------------------------------- */
function Process() {
  const steps = [
    { n: "01", t: "Discover", d: "Workshops, audits, deep research. We map the terrain before we move." },
    { n: "02", t: "Define", d: "Strategy, positioning and measurable objectives — a shared north star." },
    { n: "03", t: "Design", d: "Brand systems and interface design crafted with editorial discipline." },
    { n: "04", t: "Build", d: "Production-ready website design and campaign assets assembled with care." },
    { n: "05", t: "Deploy & Grow", d: "Launch, optimize, iterate. Performance compounds with us." },
  ];
  return (
    <section id="process" className="relative bg-black py-16 md:py-28">
      <div className="page-shell">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">◆ Our Process</span>
          <h2 className="font-display mt-4 max-w-7xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
            A method built for <span className="text-[#E30613]">momentum</span>.
          </h2>
        </Reveal>

        <div className="relative mt-10 md:mt-14">
          {/* connecting line */}
          <div className="absolute left-0 right-0 top-12 hidden lg:block">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E30613]/60 to-transparent" />
          </div>
          <ol className="grid gap-8 sm:gap-10 lg:grid-cols-5 lg:gap-6">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 100} className="relative">
                <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E30613] font-display text-sm text-white shadow-[0_0_30px_-8px_#E30613] sm:h-12 sm:w-12">
                    {s.n}
                  </span>
                  <h3 className="font-display text-xl text-white sm:text-2xl">{s.t}</h3>
                </div>
                <p className="mt-4 text-sm text-[#B3B3B3] leading-relaxed lg:max-w-[200px]">
                  {s.d}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Packages -------------------------------- */
function Packages() {
  const marketingPackages = [
    { title: "Brand Visibility Package", description: "Build awareness and establish a strong digital presence.", includes: ["Social Media Management", "Content Planning", "Creative Post Design", "Community Engagement", "Monthly Reporting"] },
    { title: "Lead Generation Package", description: "Focused on attracting qualified leads and business inquiries.", includes: ["Meta Advertising", "Google Advertising", "Landing Page Consultation", "Audience Targeting", "Campaign Optimization", "Performance Reporting"] },
    { title: "Growth Acceleration Package", description: "A complete marketing solution for businesses ready to scale.", includes: ["Social Media Management", "Performance Marketing", "SEO Optimization", "Lead Generation", "Marketing Strategy", "Analytics & Reporting", "Dedicated Account Manager"] },
  ];
  const creativePackages = [
    { title: "Brand Identity Package", description: "Create a professional and memorable brand presence.", includes: ["Logo Design", "Brand Guidelines", "Color Palette", "Typography Selection", "Brand Assets"] },
    { title: "Creative Content Package", description: "Professional visual content for marketing and branding.", includes: ["Social Media Creatives", "Marketing Banners", "Ad Creatives", "Promotional Designs", "Content Graphics"] },
    { title: "Business Website Package", description: "Modern websites designed for credibility and conversions.", includes: ["Custom Website Design", "Mobile Responsive Layout", "Contact Forms", "SEO-Friendly Structure", "Performance Optimization"] },
    { title: "Premium Digital Experience Package", description: "Complete design and digital presence solution.", includes: ["Brand Identity", "Website Design & Development", "UI/UX Design", "Marketing Creatives", "Landing Pages", "Conversion Optimization"] },
  ];
  const enterpriseIndustries = ["Startups", "Enterprises", "E-Commerce Brands", "SaaS Companies", "Healthcare Businesses", "Real Estate Companies", "International Brands"];
  const packageGsap = useRef<(typeof import("gsap"))["gsap"] | null>(null);

  useEffect(() => {
    let mounted = true;
    void import("gsap").then(({ gsap }) => {
      if (mounted) packageGsap.current = gsap;
    });
    return () => {
      mounted = false;
    };
  }, []);

  const animatePackageCard = (
    event: React.PointerEvent<HTMLElement>,
    entering: boolean,
  ) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gsap = packageGsap.current;
    if (!gsap) return;

    const card = event.currentTarget;
    const glow = card.querySelector<HTMLElement>("[data-package-glow]");
    const content = Array.from(
      card.querySelectorAll<HTMLElement>("h4, p, ul"),
    );
    const targets = glow ? [card, glow, ...content] : [card, ...content];

    gsap.killTweensOf(targets);
    gsap.to(card, {
      y: entering ? -10 : 0,
      scale: entering ? 1.012 : 1,
      boxShadow: "none",
      duration: entering ? 0.42 : 0.32,
      ease: entering ? "power3.out" : "power2.out",
    });
    if (glow) {
      gsap.to(glow, {
        opacity: entering ? 1 : 0,
        scale: entering ? 1 : 0.72,
        duration: entering ? 0.45 : 0.28,
        ease: "power3.out",
      });
    }
    gsap.to(content, {
      y: entering ? -4 : 0,
      duration: entering ? 0.4 : 0.28,
      stagger: entering ? 0.035 : 0,
      ease: "power3.out",
    });
  };


  return (
    <section id="packages" className="relative overflow-hidden bg-black py-16 md:py-28">
      <div aria-hidden className="absolute -right-48 top-24 h-[34rem] w-[34rem] rounded-full bg-[#E30613]/10 blur-[150px]" />
      <div aria-hidden className="absolute -left-40 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#E30613]/10 blur-[130px]" />
      <div className="page-shell relative">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">Packages</span>
          <h2 className="font-display mt-4 max-w-6xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
            Packages made to build <span className="text-[#E30613]">real momentum</span>.
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#B3B3B3] sm:text-base">
            Choose a focused system for visibility, leads or scale - or combine the right pieces around your business goals.
          </p>
        </Reveal>

        <div className="mt-10 md:mt-14">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#E30613]" />
              <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">Digital Marketing Packages</h3>
            </div>
          </Reveal>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {marketingPackages.map((pkg, index) => (
              <Reveal
                key={pkg.title}
                delay={index * 80}
                onPointerEnter={(event) => animatePackageCard(event, true)}
                onPointerLeave={(event) => animatePackageCard(event, false)}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 transition-colors duration-500 hover:border-[#E30613]/55 sm:p-7"
              >
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E30613] to-transparent opacity-70" />
                {/* Glow intentionally omitted. */}
                <span className="text-[17px] font-semibold uppercase tracking-[0.22em] text-[#E30613]">0{index + 1}</span>
                <h4 className="font-display mt-4 text-2xl text-white sm:text-3xl">{pkg.title}</h4>
                <p className="mt-3 min-h-[3rem] text-sm leading-relaxed text-[#B3B3B3]">{pkg.description}</p>
                <div className="mt-6 border-t border-white/10 pt-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">Includes</span>
                  <ul className="mt-4 space-y-3">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E30613]" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-12 md:mt-16">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#E30613]" />
              <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">Design &amp; Creative Solutions</h3>
            </div>
          </Reveal>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {creativePackages.map((pkg, index) => (
              <Reveal
                key={pkg.title}
                delay={index * 70}
                onPointerEnter={(event) => animatePackageCard(event, true)}
                onPointerLeave={(event) => animatePackageCard(event, false)}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition-colors duration-500 hover:border-[#E30613]/55 sm:p-7"
              >
                {/* Glow intentionally omitted. */}
                <span className="text-[17px] font-semibold uppercase tracking-[0.22em] text-[#E30613]">0{index + 1}</span>
                <h4 className="font-display mt-4 text-xl text-white sm:text-2xl">{pkg.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-[#B3B3B3]">{pkg.description}</p>
                <div className="mt-6 border-t border-white/10 pt-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">Includes</span>
                  <ul className="mt-4 space-y-3">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-white/85">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E30613]" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={120} className="relative mt-12 overflow-hidden rounded-2xl border border-[#E30613]/45 bg-[#0D0607] p-6 shadow-[0_0_80px_-45px_#E30613] sm:p-8 md:mt-16 md:p-10">
          <div aria-hidden className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E30613]/20 blur-[80px]" />
          <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#F9232F]">Custom Enterprise Solutions</span>
              <h3 className="font-display mt-4 text-3xl text-white sm:text-4xl">Built around your business, not a fixed template.</h3>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8D8D8] sm:text-base">For businesses requiring tailored marketing, branding, design, development or growth strategies.</p>
              <a href="#contact" className="group mt-7 inline-flex items-center gap-3 rounded-full bg-[#E30613] px-6 py-3.5 text-sm font-medium text-white shadow-[0_0_45px_-15px_#E30613] transition-transform hover:scale-[1.02]">
                Let's Build a Solution Around Your Business Goals
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/65">Perfect For</span>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {enterpriseIndustries.map((industry) => (
                  <span key={industry} className="rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs text-white/85">{industry}</span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------- Why MIVAAN / Counters ------------------------- */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = 1600;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(eased * to));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function Why() {
  const aboutCards = [
    {
      title: "Who we are",
      text: "MIVAAN Digital Solutions is a focused marketing and web studio helping ambitious businesses turn digital attention into trust, enquiries and measurable growth.",
    },
    {
      title: "Our mission",
      text: "Our mission is to build clear, conversion-focused digital systems that help brands attract better leads, communicate with consistency and scale with confidence.",
    },
    {
      title: "Why clients choose us",
      text: "Clients choose us because we connect strategy, creative design, campaign execution and performance thinking instead of treating each channel as a separate piece.",
    },
    {
      title: "Key strengths and experience",
      text: "We bring practical experience across digital marketing, Google and Meta campaigns, landing pages, websites, graphic design and social media management.",
    },
  ];
  const strengths = [
    "Performance marketing",
    "Lead generation funnels",
    "Conversion-led websites",
    "Landing pages",
    "Brand visuals",
    "Social growth systems",
  ];
  return (
    <section id="about" className="relative bg-[#0A0A0A] py-16 md:py-28 grain">
      <div className="page-shell">
        <div className="grid gap-10 items-end lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">About MIVAAN</span>
            <h2 className="font-display mt-4 max-w-6xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
              A growth partner for brands that want
              <span className="text-[#E30613]"> clarity and leads.</span>
            </h2>
            <p className="mt-6 text-[#B3B3B3] leading-relaxed max-w-xl">
              We help businesses build a stronger digital presence through
              marketing campaigns, websites, landing pages, brand visuals and
              social systems designed around real business outcomes.
            </p>
            <p className="mt-5 text-[#D8D8D8] leading-relaxed max-w-xl">
              Our work is built for teams that need more than good-looking
              assets. They need messaging, funnels and creative execution that
              can earn attention, generate qualified leads and support long-term
              brand growth.
            </p>
          </Reveal>

          <Reveal delay={150} className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
            {[
              { n: 120, s: "+", l: "Projects shipped" },
              { n: 32, s: "", l: "Brands scaled" },
              { n: 4, s: "x", l: "Avg. ROAS lift" },
              { n: 98, s: "%", l: "Client retention" },
            ].map((s) => (
              <div key={s.l} className="bg-[#0A0A0A] p-5 sm:p-8 md:p-10">
                <div className="font-display text-4xl text-white sm:text-5xl md:text-6xl">
                  <Counter to={s.n} suffix={s.s} />
                </div>
                <div className="mt-3 text-[10px] uppercase tracking-[0.16em] text-[#B3B3B3] sm:text-xs sm:tracking-widest">{s.l}</div>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 xl:grid-cols-4">
          {aboutCards.map((item, index) => (
            <Reveal
              key={item.title}
              delay={index * 80}
              className="rounded-lg border border-white/10 bg-black/35 p-6 transition-colors duration-500 hover:border-[#E30613]/45 md:p-7"
            >
              <div className="text-xs uppercase tracking-[0.24em] text-[#E30613]">
                {item.title}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#D8D8D8]">
                {item.text}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={260} className="mt-8 border-y border-white/10 py-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mr-2 text-xs uppercase tracking-[0.24em] text-[#B3B3B3]">
              Strengths
            </span>
            {strengths.map((strength) => (
              <span
                key={strength}
                className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-white/85"
              >
                {strength}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Industries() {
  const industries: Array<{
    name: string;
    icon: LucideIcon;
    strong?: boolean;
  }> = [
    { name: "Healthcare", icon: HeartPulse, strong: true },
    { name: "Real Estate", icon: Building2, strong: true },
    { name: "Education", icon: GraduationCap },
    { name: "E-commerce", icon: ShoppingCart, strong: true },
    { name: "Finance", icon: Landmark },
    { name: "Hospitality", icon: Hotel, strong: true },
    { name: "Technology & SaaS", icon: Cpu, strong: true },
    { name: "Local Businesses", icon: Store, strong: true },
  ];
  const leftIndustries = industries.slice(0, 4);
  const rightIndustries = industries.slice(4, 8);
  const industryCard = (industry: (typeof industries)[number]) => {
    const Icon = industry.icon;
    return (
      <div
        key={industry.name}
        className="group relative min-h-28 overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] p-4 transition-colors duration-500 hover:border-[#E30613]/45 hover:bg-white/[0.06] sm:min-h-36 sm:p-5"
      >
        <span className="absolute bottom-0 left-5 right-5 h-0.5 origin-left scale-x-0 bg-[#E30613] transition-transform duration-500 group-hover:scale-x-100" />
        <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
          <div className="flex items-start justify-between gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/55 text-[#E30613] transition duration-500 group-hover:bg-[#E30613] group-hover:text-white sm:h-16 sm:w-16">
              <Icon className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden />
            </span>
            {industry.strong && (
              <span className="rounded-full border border-[#E30613]/30 bg-[#E30613]/10 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-[#E30613] sm:px-2.5 sm:text-[10px] sm:tracking-[0.16em]">
                Focus
              </span>
            )}
          </div>
          <div className="font-display text-xl leading-none text-white sm:text-3xl">
            {industry.name}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="relative overflow-hidden bg-black py-16 md:py-28">
      <div className="absolute right-[-12rem] top-10 h-[28rem] w-[28rem] rounded-full bg-[#E30613]/10 blur-[130px]" />
      <div className="page-shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6 md:gap-8">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">Industries We Serve</span>
            <h2 className="font-display mt-4 max-w-7xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
              Domain-aware marketing for brands with
              <span className="text-[#E30613]"> real growth goals.</span>
            </h2>
          </Reveal>
          <Reveal delay={120} className="max-w-md">
            <p className="text-[#B3B3B3] leading-relaxed">
              We shape the strategy, creative and funnels around how each market
              earns trust, captures demand and turns interest into action.
            </p>
          </Reveal>
        </div>

        <Reveal delay={160} className="mt-10 md:mt-12">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050505] p-4 shadow-[0_0_120px_-70px_#E30613] sm:p-5 lg:p-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(227,6,19,0.16),transparent_38%)]" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <div className="relative z-10 grid gap-4 lg:grid-cols-[1fr_0.9fr_1fr]">
              <div className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
                {leftIndustries.map(industryCard)}
              </div>

              <div className="order-1 rounded-xl border border-white/10 bg-black/75 px-5 py-8 text-center shadow-[0_0_90px_-55px_#E30613] backdrop-blur lg:order-2 lg:grid lg:min-h-full lg:place-items-center lg:px-6">
                <div>
                  <span className="text-xs uppercase tracking-[0.28em] text-[#E30613]">
                    Industries We Serve
                  </span>
                  <h3 className="font-display mt-5 text-[clamp(1.95rem,9vw,3.8rem)] leading-none text-white">
                    Lead in Your
                    <span className="block text-[#E30613]">Industry</span>
                  </h3>
                  <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-[#B3B3B3]">
                    Build the strategy, creative and funnel system your market
                    needs to trust you faster and choose you sooner.
                  </p>
                  <a
                    href="#contact"
                    className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition duration-300 hover:bg-[#E30613] hover:text-white"
                  >
                    Book a call
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              </div>

              <div className="order-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {rightIndustries.map(industryCard)}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
/* ------------------------------ Why Choose Us ---------------------------- */
function WhyChooseUs() {
  const reasons: Array<{
    title: string;
    text: string;
    icon: LucideIcon;
  }> = [
    {
      title: "Experienced Team",
      text: "Senior strategy, design and marketing thinking across every important decision.",
      icon: CheckCircle2,
    },
    {
      title: "Performance-Driven Approach",
      text: "Campaigns, pages and content are planned around leads, conversions and measurable business movement.",
      icon: Rocket,
    },
    {
      title: "Creative & Strategic Execution",
      text: "We combine sharp visuals with positioning, funnels and messaging that support customer action.",
      icon: Palette,
    },
    {
      title: "Fast Communication",
      text: "Clear updates, quick responses and a collaborative process that keeps projects moving without confusion.",
      icon: MessageCircle,
    },
    {
      title: "End-to-End Marketing Solutions",
      text: "From ads and landing pages to websites, social media and brand assets, the full system works together.",
      icon: Share2,
    },
    {
      title: "Customized Growth Strategies",
      text: "Every plan is shaped around your market, budget, offer, audience and stage of business growth.",
      icon: Megaphone,
    },
  ];

  return (
    <section className="relative bg-black py-16 md:py-28">
      <div className="page-shell">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">Why Choose Us</span>
          <h2 className="font-display mt-4 max-w-7xl text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
            Strategic execution that makes growth feel
            <span className="text-[#E30613]"> less random.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-[#B3B3B3] leading-relaxed">
            MIVAAN gives clients one focused team for the important pieces of
            digital growth: planning, creative, campaigns, websites, funnels and
            communication that stays clear from start to finish.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:mt-12 md:grid-cols-2 xl:grid-cols-3">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <Reveal
                key={reason.title}
                delay={index * 75}
                className="group relative bg-[#0A0A0A] p-6 transition-colors duration-500 hover:bg-[#111111] md:p-10"
              >
                <div className="flex items-start justify-between gap-6">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#E30613]/12 text-[#E30613] ring-1 ring-[#E30613]/25 transition duration-500 group-hover:bg-[#E30613] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="font-display text-sm text-white/25">0{index + 1}</span>
                </div>
                <h3 className="font-display mt-6 text-2xl text-white md:mt-8">{reason.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-[#B3B3B3]">
                  {reason.text}
                </p>
                <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-700 group-hover:scale-x-100" />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* --------------------------- Flower Bloom Feature ------------------------- */
const FLOWER_REDUCED_MOTION_PROGRESS = 0.86;
const FLOWER_SEEK_THRESHOLD = 0.008;
const FLOWER_DESKTOP_SCROLL_DISTANCE = 2.15;
const FLOWER_MOBILE_SCROLL_DISTANCE = 1.45;
const FLOWER_DESKTOP_SCRUB = 0.55;
const FLOWER_MOBILE_SCRUB = 0.35;

function FlowerBloomFeature() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rVFCRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const video = videoRef.current;
    if (!section || !pin || !video) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    const videoFrameCallbacks = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (callback: (now: DOMHighResTimeStamp, metadata: unknown) => void) => number;
      cancelVideoFrameCallback?: (handle: number) => void;
    };

    let duration = 0;
    let cancelled = false;
    let pendingSeekTime: number | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let gsapApi: (typeof import("gsap"))["gsap"] | null = null;
    let ScrollTriggerApi: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"] | null = null;
    let destroyScrollScrub: (() => void) | null = null;
    let lastMobileState = mobileQuery.matches;
    const playhead = { time: 0 };

    /* ── Utilities ─────────────────────────────────────────────────────── */

    /* ── Scrub core ────────────────────────────────────────────────────── */

    const cancelVideoFrameSync = () => {
      if (rVFCRef.current !== null && videoFrameCallbacks.cancelVideoFrameCallback) {
        videoFrameCallbacks.cancelVideoFrameCallback(rVFCRef.current);
        rVFCRef.current = null;
      }
    };

    const destroyScrollTrigger = () => {
      destroyScrollScrub?.();
      destroyScrollScrub = null;
      cancelVideoFrameSync();
      gsapApi?.set(pin, { autoAlpha: 1, scale: 1 });
    };

    const requestScrollTriggerRefresh = () => {
      if (!ScrollTriggerApi) return;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        ScrollTriggerApi?.refresh();
        resizeTimer = null;
      }, 80);
    };

    const seekTo = (time: number) => {
      if (!duration || !Number.isFinite(time)) return;
      const clamped = Math.min(Math.max(time, 0), Math.max(duration - 0.001, 0));
      const alreadyThere = Math.abs(video.currentTime - clamped) <= FLOWER_SEEK_THRESHOLD;

      if (alreadyThere && !video.seeking) {
        pendingSeekTime = null;
        return;
      }

      pendingSeekTime = clamped;
      if (video.seeking) return;

      const nextTime = pendingSeekTime;
      pendingSeekTime = null;
      if (nextTime === null) return;

      video.currentTime = nextTime;

      if (videoFrameCallbacks.requestVideoFrameCallback) {
        cancelVideoFrameSync();
        rVFCRef.current = videoFrameCallbacks.requestVideoFrameCallback(() => {
          rVFCRef.current = null;
          if (pendingSeekTime !== null) {
            seekTo(pendingSeekTime);
          }
        });
      }
    };

    const showReducedMotionFrame = () => {
      if (!duration) return;
      destroyScrollTrigger();
      playhead.time = duration * FLOWER_REDUCED_MOTION_PROGRESS;
      seekTo(playhead.time);
    };

    /* ── Event handlers ────────────────────────────────────────────────── */

    const buildScrollScrub = () => {
      destroyScrollTrigger();
      if (!gsapApi || !ScrollTriggerApi || !duration) return;

      if (motionQuery.matches) {
        showReducedMotionFrame();
        return;
      }

      const scrollDistance = () =>
        Math.round(
          window.innerHeight *
            (mobileQuery.matches ? FLOWER_MOBILE_SCROLL_DISTANCE : FLOWER_DESKTOP_SCROLL_DISTANCE),
        );

      playhead.time = Math.min(
        Math.max(video.currentTime || 0, 0),
        Math.max(duration - FLOWER_SEEK_THRESHOLD, 0),
      );

      const tween = gsapApi.to(playhead, {
        time: Math.max(duration - FLOWER_SEEK_THRESHOLD, 0),
        ease: "none",
        onUpdate: () => seekTo(playhead.time),
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${scrollDistance()}`,
          pin,
          pinSpacing: true,
          scrub: mobileQuery.matches ? FLOWER_MOBILE_SCRUB : FLOWER_DESKTOP_SCRUB,
          anticipatePin: 1.5,
          invalidateOnRefresh: true,
          onEnter: () => {
            gsapApi?.to(pin, {
              autoAlpha: 1,
              scale: 1,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
          onEnterBack: () => {
            gsapApi?.to(pin, {
              autoAlpha: 1,
              scale: 1,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
          onLeave: () => {
            gsapApi?.to(pin, {
              autoAlpha: 0.98,
              scale: 0.995,
              duration: 0.22,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
          onLeaveBack: () => {
            gsapApi?.to(pin, {
              autoAlpha: 0.98,
              scale: 0.995,
              duration: 0.22,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
          onUpdate: () => seekTo(playhead.time),
        },
      });

      destroyScrollScrub = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };

      requestScrollTriggerRefresh();
    };

    const handleSeeked = () => {
      if (pendingSeekTime !== null) {
        seekTo(pendingSeekTime);
      }
    };

    const handleMetadata = () => {
      duration = video.duration || 0;
      if (!duration) return;

      video.pause();

      video.currentTime = 0.001;

      if (motionQuery.matches) {
        showReducedMotionFrame();
        return;
      }

      buildScrollScrub();
      requestScrollTriggerRefresh();
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        showReducedMotionFrame();
      } else {
        buildScrollScrub();
      }
    };

    const handleResize = () => {
      if (mobileQuery.matches !== lastMobileState) {
        lastMobileState = mobileQuery.matches;
        buildScrollScrub();
        return;
      }
      requestScrollTriggerRefresh();
    };

    /* ── Bootstrap ─────────────────────────────────────────────────────── */

    video.pause();
    video.preload = "auto";

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        if (cancelled) return;
        gsapApi = gsapModule.gsap;
        ScrollTriggerApi = scrollTriggerModule.ScrollTrigger;
        gsapApi.registerPlugin(ScrollTriggerApi);
        buildScrollScrub();
      },
    );

    video.addEventListener("loadedmetadata", handleMetadata);
    video.addEventListener("seeked", handleSeeked);
    window.addEventListener("resize", handleResize);
    motionQuery.addEventListener("change", handleMotionChange);

    if (video.readyState >= 1) handleMetadata();

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", handleMetadata);
      video.removeEventListener("seeked", handleSeeked);
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", handleMotionChange);

      if (resizeTimer) clearTimeout(resizeTimer);
      destroyScrollTrigger();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen bg-black"
    >
      <div
        ref={pinRef}
        className="h-screen origin-center overflow-hidden bg-black will-change-transform"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(227,6,19,0.22),transparent_42%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />

        <video
          ref={videoRef}
          src="/flower-bloom.mp4"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95"
        />

        <div className="page-shell relative z-10 flex min-h-screen flex-col justify-between py-12 md:py-24">
          <Reveal className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
              Growth in motion
            </span>
            <h2 className="font-display mt-4 text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance md:mt-5">
              Growth blooms with the
              <span className="text-[#E30613]"> right strategy.</span>
            </h2>
          </Reveal>

          <Reveal delay={140} className="flex flex-wrap items-end justify-between gap-5 md:gap-8">
            <p className="max-w-md text-sm leading-relaxed text-[#B3B3B3] md:text-base">
              From first impression to qualified enquiry, MIVAAN builds the
              systems that help attention open into measurable business growth.
            </p>
            <a
              href="#contact"
              className="group relative z-20 inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-medium text-black transition-all duration-300 hover:bg-[#E30613] hover:text-white sm:w-auto sm:-translate-x-12 sm:-translate-y-1"
            >
              Start growing
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Contact -------------------------------- */
function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section id="contact" className="relative overflow-hidden bg-[#0A0A0A] py-16 md:py-28">
      <div className="absolute -top-40 left-1/2 h-[420px] w-[120vw] max-w-[800px] -translate-x-1/2 rounded-full bg-[#E30613]/15 blur-[160px]" />
      <div className="page-shell relative">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">◆ Let's build</span>
              <h2 className="font-display mt-4 text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
                Let's discuss
                <br />
                <span className="text-[#E30613]">your Problems!</span>
              </h2>
              <p className="mt-6 text-[#B3B3B3] leading-relaxed max-w-md">
                Tell us about your team, your ambitions and your timeline. We
                reply within one business day.
              </p>
            </Reveal>

            <Reveal delay={120} className="mt-10 space-y-5 md:mt-12">
              {[
                ["Email", "mivaanmarketing@gmail.com", "mailto:mivaanmarketing@gmail.com"],
                ["Mobile", "9712962862 / 9067853260", "tel:+919712962862"],
                ["Studio", "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510", "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510"],
                ["Hours", "Mon - Fri · 9am to 6pm IST"],
              ].map(([k, v, href]) => (
                <div key={k} className="flex flex-col gap-2 border-t border-white/10 pt-5 sm:flex-row sm:items-start sm:gap-6">
                  <span className="w-20 shrink-0 text-xs uppercase tracking-[0.25em] text-[#B3B3B3]">{k}</span>
                  {href ? <a href={href} target={k === "Studio" ? "_blank" : undefined} rel={k === "Studio" ? "noreferrer" : undefined} className="break-words text-white underline-offset-4 transition-colors hover:text-[#E30613] hover:underline">{v}</a> : <span className="break-words text-white">{v}</span>}
                </div>
              ))}
            </Reveal>
          </div>

          <Reveal delay={200}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-6 rounded-2xl border border-white/10 bg-black/60 p-5 backdrop-blur sm:p-8 md:p-10"
            >
              {[
                ["Name", "name", "text", "Your full name"],
                ["Email", "email", "email", "you@company.com"],
                ["Company", "company", "text", "Optional"],
              ].map(([l, n, t, p]) => (
                <div key={n}>
                  <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">{l}</label>
                  <input
                    type={t}
                    name={n}
                    placeholder={p}
                    required={n !== "company"}
                    className="mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">Budget</label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["< 10k", "10–30k", "30–80k", "80k+"].map((b) => (
                    <label key={b} className="cursor-pointer">
                      <input type="radio" name="budget" className="peer sr-only" />
                      <span className="inline-block rounded-full border border-white/20 px-3 py-1.5 text-sm text-[#B3B3B3] transition peer-checked:border-[#E30613] peer-checked:bg-[#E30613] peer-checked:text-white sm:px-4">
                        {b}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">Project</label>
                <textarea
                  name="project"
                  rows={4}
                  placeholder="A few lines about what you want to build…"
                  className="mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors resize-none"
                />
              </div>
              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] hover:shadow-[0_0_80px_-5px_#E30613] transition-all"
              >
                {sent ? "Message sent ✓" : "Send Inquiry"}
                {!sent && (
                  <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">→</span>
                )}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Footer -------------------------------- */
function Footer() {
  const studioLinks = ["Services", "Work", "Packages", "About"];
  const contactItems: Array<{
    label: string;
    value: string;
    href: string;
    icon: LucideIcon;
  }> = [
    {
      label: "Email",
      value: "mivaanmarketing@gmail.com",
      href: "mailto:mivaanmarketing@gmail.com",
      icon: Mail,
    },
    {
      label: "Mobile",
      value: "9712962862 / 9067853260",
      href: "tel:+919712962862",
      icon: Phone,
    },
    {
      label: "Address",
      value: "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510",
      href: "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510",
      icon: MapPin,
    },
  ];
  const socialItems: Array<{
    label: string;
    href: string;
    icon: LucideIcon;
  }> = [
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61590979620794",
      icon: Facebook,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/mivaandigitalsolution?igsh=aXF1dTNkNnJ4ZXJi",
      icon: Instagram,
    },
  ];

  return (
    <footer className="relative border-t border-white/10 bg-[#060606] pb-8 pt-14 md:pt-20">
      <div className="page-shell">
        <div className="mb-10 flex flex-col gap-6 border-b border-white/10 pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:pb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">MIVAAN Digital Solutions</p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#B3B3B3]">
              Strategy, design and campaigns that give ambitious brands a clearer route to growth.
            </p>
          </div>
          <a href="#contact" className="group inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:border-[#E30613] hover:bg-[#E30613]">
            Start a conversation
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>
        <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.8fr_1.45fr_0.7fr] lg:gap-12">
          <div>
            <Logo imageClassName="h-10 sm:h-11" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#B3B3B3] sm:mt-6">
              MIVAAN is a growth-focused digital partner for brands ready to
              turn attention into a meaningful pipeline.
            </p>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">Explore</div>
            <ul className="mt-5 space-y-3 sm:mt-6">
              {studioLinks.map((item) => (
                <li key={item}>
                  <a href={`#${item.toLowerCase()}`} className="text-sm text-white/80 transition-colors hover:text-white">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">Contact</div>
            <ul className="mt-5 space-y-4 sm:mt-6">
              {contactItems.map(({ label, value, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="group flex min-w-0 items-start gap-3 text-sm text-white/80 transition-colors hover:text-white"
                    target={label === "Address" ? "_blank" : undefined}
                    rel={label === "Address" ? "noreferrer" : undefined}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-[#E30613] transition-colors group-hover:border-[#E30613]/60 group-hover:bg-[#E30613] group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 break-words pt-1.5">{value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">Connect</div>
            <div className="mt-5 flex flex-wrap gap-3 sm:mt-6">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={label}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] hover:text-white"
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-[#E30613]/50 to-transparent" />

        <div className="mt-8 flex flex-col items-start justify-between gap-4 pt-6 text-xs text-[#B3B3B3] sm:flex-row sm:flex-wrap sm:items-center">
          <span>© {new Date().getFullYear()} MIVAAN Digital Solutions. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#about" className="hover:text-white transition-colors">About MIVAAN</a>
            <a href="#contact" className="hover:text-white transition-colors">Get in touch</a>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" />
              Available for projects
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------------------------------- Page --------------------------------- */
function Index() {
  return (
    <main className="bg-black text-white antialiased">
      <Nav />
      <Hero />
      <Marquee />
      <Services />
      <Work />
      <Packages />
      <Why />
      <Industries />
      <WhyChooseUs />
      <FlowerBloomFeature />
      <Contact />
      <Footer />
    </main>
  );
}



