import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";

const ContactPhoneStage = lazy(() => import("@/components/three/ContactPhoneStage"));

const SERVICES = [
  "Performance Ads",
  "Website & 3D",
  "Brand Identity",
  "Social & Reels",
  "SEO & Funnel",
  "Full Growth Retainer",
] as const;

const BUDGETS = ["< 10k", "10–30k", "30–80k", "80k+"] as const;

const MARQUEE_ITEMS = [
  "Direct Studio Line",
  "Performance Marketing",
  "3D Web Experiences",
  "Brand Architecture",
  "24h Response SLA",
  "Surat · Global",
] as const;

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Brief Received",
    detail: "Your goals land directly with our strategy & creative leads.",
  },
  {
    step: "02",
    title: "Discovery Call",
    detail: "Within 1 business day we align on funnel, scope, and timeline.",
  },
  {
    step: "03",
    title: "Growth Roadmap",
    detail: "You get a crystal-clear plan with deliverables and transparent pricing.",
  },
] as const;

const ADDRESS_TEXT =
  "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510";
const ADDRESS_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510";

function formatIstClock(): { time: string; isOpen: boolean } {
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(now);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      hour12: false,
    }).formatToParts(now);
    const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "12");
    const isWeekday = !["Sat", "Sun"].includes(weekday);
    const isOpen = isWeekday && hour >= 9 && hour < 18;
    return { time, isOpen };
  } catch {
    return { time: "IST", isOpen: true };
  }
}

export function ContactExperience() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLElement | null>(null);
  const studioSectionRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const ghostParallaxRef = useRef<HTMLDivElement | null>(null);
  const solidParallaxRef = useRef<HTMLDivElement | null>(null);

  const [heroInView, setHeroInView] = useState(true);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [istClock, setIstClock] = useState<{ time: string; isOpen: boolean }>({
    time: "IST",
    isOpen: true,
  });

  // Interactive Project Brief Form State
  const [selectedServices, setSelectedServices] = useState<string[]>(["Performance Ads"]);
  const [budget, setBudget] = useState<string>("10–30k");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [sent, setSent] = useState(false);

  // Live IST Studio Clock tick (hydrated safely on client)
  useEffect(() => {
    setIstClock(formatIstClock());
    const id = window.setInterval(() => {
      setIstClock(formatIstClock());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Pause 3D WebGL stage smoothly when scrolled below the hero
  useEffect(() => {
    const el = heroStageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), {
      rootMargin: "250px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // GSAP Hero Entrance & ScrollTrigger Workspace Reveals
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          gsap.from(".contact-hero-reveal", {
            y: 26,
            opacity: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });

          gsap.from(".contact-hud-chip", {
            scale: 0.9,
            y: 16,
            opacity: 0,
            duration: 0.8,
            delay: 0.35,
            stagger: 0.14,
            ease: "back.out(1.4)",
            clearProps: "transform,opacity",
          });

          gsap.from(".contact-studio-card", {
            y: 36,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: studioSectionRef.current,
              start: "top 82%",
              once: true,
            },
          });

          ScrollTrigger.refresh();
        }, root);

        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const el = heroStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const cx = Math.max(-1, Math.min(1, (px / rect.width) * 2 - 1));
    const cy = Math.max(-1, Math.min(1, -((py / rect.height) * 2 - 1)));
    const sx = cx * 12;
    const sy = -cy * 8;

    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = `translate3d(${(-sx * 0.9).toFixed(1)}px, ${(-sy * 0.9).toFixed(1)}px, 0)`;
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = `translate3d(${(sx * 0.45).toFixed(1)}px, ${(sy * 0.45).toFixed(1)}px, 0)`;
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      spotlightRef.current.style.opacity = "1";
    }
  };

  const handleHeroPointerLeave = () => {
    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.length > 1
          ? prev.filter((item) => item !== service)
          : prev
        : [...prev, service],
    );
  };

  const briefProgress = useMemo(() => {
    let score = 0;
    if (selectedServices.length > 0) score += 20;
    if (budget) score += 20;
    if (name.trim().length >= 2) score += 20;
    if (email.includes("@")) score += 20;
    if (project.trim().length >= 8) score += 20;
    return score;
  }, [selectedServices, budget, name, email, project]);

  const scrollToStudio = () => {
    studioSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setPulseSignal((n) => n + 1);
  };

  const handleReset = () => {
    setSent(false);
    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setProject("");
  };

  return (
    <div
      ref={pageRef}
      className="relative overflow-x-clip bg-white text-[#0A0A0A] transition-colors duration-300 dark:bg-[#050507] dark:text-white"
    >
      {/* ===================================================================== */}
      {/* ACT 1: HERO-CALIBER INTERACTIVE ARCHITECTURAL STAGE + 3D CALL HOST    */}
      {/* ===================================================================== */}
      <section
        ref={heroStageRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        aria-label="Contact MIVAAN Digital Solutions"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pb-16 pt-8 sm:pb-20 sm:pt-12"
      >
        {/* 5-Column Architectural Grid Lines matching HeroScrollFilm */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.42] dark:opacity-[0.22]"
          style={{
            backgroundImage: "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
            backgroundSize: "20% 100%",
          }}
        />

        {/* Ambient Crimson Hero Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-[38rem] w-[38rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(227,6,19,0.14),transparent_64%)] dark:bg-[radial-gradient(circle,rgba(227,6,19,0.26),transparent_64%)]"
        />

        {/* Pointer-Reactive Spotlight Aura */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute -left-56 -top-56 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(227,6,19,0.14),transparent_65%)] transition-opacity duration-300 will-change-transform dark:bg-[radial-gradient(circle,rgba(227,6,19,0.22),transparent_65%)]"
        />

        {/* Top Studio Telemetry Header */}
        <div className="page-shell relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="contact-hero-reveal inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs backdrop-blur-md dark:border-white/15 dark:bg-white/[0.04]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E30613] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E30613]" />
            </span>
            <span className="font-semibold tracking-tight text-[#0A0A0A] dark:text-white">
              Direct Studio Line
            </span>
            <span className="h-3 w-px bg-black/15 dark:bg-white/20" />
            <span className="text-neutral-600 dark:text-white/70">Surat · {istClock.time} IST</span>
            <span
              className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] sm:inline-block ${
                istClock.isOpen
                  ? "bg-[#E30613]/12 text-[#E30613] dark:bg-[#E30613]/20 dark:text-[#FF4D58]"
                  : "bg-black/5 text-neutral-600 dark:bg-white/10 dark:text-white/75"
              }`}
            >
              {istClock.isOpen ? "Online Now" : "Reply < 24h"}
            </span>
          </div>

          <div className="contact-hero-reveal hidden items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-neutral-500 dark:text-white/55 sm:flex">
            <span className="h-px w-8 bg-[#E30613]" />
            MIVAAN // CONTACT STUDIO
          </div>
        </div>

        {/* Main Hero Composition: Parallax Typography + 3D Mobile Host */}
        <div className="page-shell relative z-10 my-auto py-8 lg:py-4">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
            {/* Left Column: Kinetic Dual-Layer Parallax Display + Magnetic Actions */}
            <div className="relative">
              <div className="contact-hero-reveal inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#E30613] dark:text-[#F9232F]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Let&apos;s Build Something Iconic
              </div>

              {/* Dual-Layer Hero Parallax Title matching HeroScrollFilm */}
              <div className="relative mt-4">
                <div
                  ref={ghostParallaxRef}
                  aria-hidden="true"
                  className="pointer-events-none select-none will-change-transform"
                >
                  <p className="hero-stroke-ghost font-display font-black uppercase !leading-[0.96] tracking-[-0.03em] opacity-80">
                    <span className="block whitespace-nowrap pb-[0.04em] text-[clamp(2.1rem,min(5.4vw,8.5svh),5.2rem)]">
                      Let&apos;s Start
                    </span>
                    <span className="block whitespace-nowrap pb-[0.04em] text-[clamp(2.1rem,min(5.4vw,8.5svh),5.2rem)]">
                      A Bold
                    </span>
                    <span className="block whitespace-nowrap pb-[0.1em] text-[clamp(2.5rem,min(6.6vw,10.5svh),6.5rem)]">
                      Dialogue.
                    </span>
                  </p>
                </div>

                <div
                  ref={solidParallaxRef}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-center will-change-transform"
                >
                  <h1 className="font-display font-black uppercase !leading-[0.96] tracking-[-0.03em]">
                    <span className="block pb-[0.04em]">
                      <span
                        className="jungle-title-zoom hero-ember-text block whitespace-nowrap text-[clamp(2.1rem,min(5.4vw,8.5svh),5.2rem)]"
                        style={{ animationDelay: "80ms" }}
                      >
                        Let&apos;s Start
                      </span>
                    </span>
                    <span className="block pb-[0.04em]">
                      <span
                        className="jungle-title-zoom hero-ember-text block whitespace-nowrap text-[clamp(2.1rem,min(5.4vw,8.5svh),5.2rem)]"
                        style={{ animationDelay: "180ms" }}
                      >
                        A Bold
                      </span>
                    </span>
                    <span className="block">
                      <span
                        className="jungle-title-zoom hero-ember-text block whitespace-nowrap pb-[0.1em] text-[clamp(2.5rem,min(6.6vw,10.5svh),6.5rem)]"
                        style={{ animationDelay: "280ms" }}
                      >
                        Dialogue.
                      </span>
                    </span>
                  </h1>
                </div>
              </div>

              <p className="contact-hero-reveal mt-5 max-w-xl text-base leading-relaxed text-neutral-600 dark:text-[#B8B8C2] sm:text-lg">
                Tell us about your ambition, your bottleneck, or your next launch. One sharp
                conversation is all it takes to turn attention into measurable revenue.
              </p>

              {/* Magnetic Action Dock */}
              <div className="contact-hero-reveal mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToStudio}
                  className="group inline-flex items-center gap-3 rounded-full bg-[#E30613] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_45px_-12px_rgba(227,6,19,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ca0511] hover:shadow-[0_20px_55px_-10px_rgba(227,6,19,0.9)]"
                >
                  Start Project Brief
                  <ArrowDownRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden
                  />
                </button>

                <a
                  href="tel:+919712962862"
                  onMouseEnter={() => setPulseSignal((n) => n + 1)}
                  onClick={() => setPulseSignal((n) => n + 1)}
                  className="group inline-flex items-center gap-2.5 rounded-full border border-black/15 bg-white/80 px-5 py-3.5 text-sm font-medium text-[#0A0A0A] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E30613]/60 hover:text-[#E30613] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-[#E30613]/60 dark:hover:text-[#FF4D58]"
                >
                  <Phone className="h-4 w-4 text-[#E30613]" aria-hidden />
                  +91 97129 62862
                </a>

                <button
                  type="button"
                  onClick={() => copyValue("hero-email", "mivaanmarketing@gmail.com")}
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/[0.03] px-4 py-3.5 text-xs font-medium text-neutral-700 transition-all duration-300 hover:border-black/25 hover:text-[#0A0A0A] dark:border-white/10 dark:bg-white/[0.03] dark:text-white/80 dark:hover:border-white/25 dark:hover:text-white"
                >
                  {copiedKey === "hero-email" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#E30613]" aria-hidden />
                      Email Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden />
                      Copy Email
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column: 3D Mobile Call Character + Orbital Reticle + Floating HUD */}
            <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none">
              {/* Rotating Architectural Reticle Ring behind 3D Character */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#E30613]/25 sm:h-[400px] sm:w-[400px] lg:h-[440px] lg:w-[440px] animate-[service-spin_26s_linear_infinite]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 dark:border-white/10 sm:h-[300px] sm:w-[300px]"
              />

              {/* Floating Top-Left Live Audio Wave HUD */}
              <div className="contact-hud-chip pointer-events-none absolute left-0 top-6 z-20 hidden items-center gap-3 rounded-2xl border border-black/10 bg-white/85 px-4 py-2.5 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-[#121216]/85 dark:shadow-[0_18px_45px_-20px_rgba(0,0,0,0.8)] sm:flex">
                <div className="flex h-5 items-center gap-[3px]" aria-hidden>
                  {[0, 120, 240, 80, 180].map((delayMs, i) => (
                    <span
                      key={i}
                      style={{ animationDelay: `${delayMs}ms` }}
                      className="animate-voice-wave h-4 w-[3px] rounded-full bg-[#E30613]"
                    />
                  ))}
                </div>
                <div className="leading-tight">
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0A0A0A] dark:text-white">
                    Live Call Active
                  </div>
                  <div className="text-[10px] text-neutral-500 dark:text-white/60">
                    Click 3D host to ping
                  </div>
                </div>
              </div>

              {/* Floating Bottom-Right SLA Badge */}
              <div className="contact-hud-chip pointer-events-none absolute bottom-10 right-0 z-20 hidden rounded-2xl border border-black/10 bg-white/85 px-4 py-3 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-[#121216]/85 sm:block">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E30613]">
                  Response SLA
                </div>
                <div className="font-display mt-0.5 text-lg text-[#0A0A0A] dark:text-white">
                  1 Business Day
                </div>
              </div>

              {/* 3D WebGL Contact Character with Smartphone in Right Hand */}
              <Suspense fallback={<div className="h-[440px] w-full sm:h-[520px] lg:h-[620px]" />}>
                <ContactPhoneStage
                  active={heroInView}
                  pulseSignal={pulseSignal}
                  className="relative z-10 h-[440px] w-full sm:h-[520px] lg:h-[620px] xl:h-[660px]"
                />
              </Suspense>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Prompt */}
        <div className="page-shell relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={scrollToStudio}
            className="contact-hero-reveal group inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.26em] text-neutral-500 transition-colors hover:text-[#E30613] dark:text-white/60 dark:hover:text-[#FF4D58]"
          >
            <span className="flex h-6 w-3.5 justify-center rounded-full border border-current p-0.5">
              <span className="h-1.5 w-0.5 rounded-full bg-[#E30613] animate-scroll-dot" />
            </span>
            Scroll to Brief Studio
          </button>

          <span className="hidden text-[11px] font-medium text-neutral-500 dark:text-white/50 md:inline">
            Move cursor to shift perspective
          </span>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* KINETIC MARQUEE DIVIDER                                               */}
      {/* ===================================================================== */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden border-y border-black/10 bg-[#FAFAFA] py-4 transition-colors duration-300 dark:border-white/10 dark:bg-[#0B0B0E]"
      >
        <div className="flex w-max animate-marquee items-center whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-6 px-6 text-xs font-bold uppercase tracking-[0.26em] text-neutral-700 dark:text-white/80"
            >
              <span>{label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
            </span>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ACT 2: INTERACTIVE PROJECT BRIEF STUDIO & DIRECT CHANNELS             */}
      {/* ===================================================================== */}
      <section
        id="project-studio"
        ref={studioSectionRef}
        className="relative overflow-hidden py-20 md:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-44 top-28 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(227,6,19,0.08),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(227,6,19,0.16),transparent_68%)]"
        />

        <div className="page-shell relative z-10">
          <div className="grid items-start gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
            {/* Left Column: Direct Channels + Studio Address + What Happens Next */}
            <div className="space-y-6">
              <div className="contact-studio-card">
           
                <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3.4rem)] leading-[0.98] text-[#0A0A0A] text-balance dark:text-white">
                  Reach the team <span className="text-[#E30613]">directly.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3] sm:text-base">
                  Prefer a quick call, WhatsApp, or dropping by our Surat studio? Pick whatever
                  moves fastest for you.
                </p>
              </div>

              {/* Interactive Channel Cards Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Email Card */}
                <div className="contact-studio-card group rounded-2xl border border-black/10 bg-[#FAFAFA] p-5 transition-all duration-300 hover:border-[#E30613]/45 dark:border-white/10 dark:bg-[#0D0D10]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E30613]/10 text-[#E30613]">
                      <Mail className="h-4 w-4" aria-hidden />
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue("card-email", "mivaanmarketing@gmail.com")}
                      className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-600 transition-colors hover:border-[#E30613] hover:text-[#E30613] dark:border-white/15 dark:text-white/70"
                    >
                      {copiedKey === "card-email" ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 dark:text-white/50">
                    Email
                  </div>
                  <a
                    href="mailto:mivaanmarketing@gmail.com"
                    className="mt-1 block break-all text-sm font-semibold text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
                  >
                    mivaanmarketing@gmail.com
                  </a>
                </div>

                {/* Mobile Card */}
                <div className="contact-studio-card group rounded-2xl border border-black/10 bg-[#FAFAFA] p-5 transition-all duration-300 hover:border-[#E30613]/45 dark:border-white/10 dark:bg-[#0D0D10]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E30613]/10 text-[#E30613]">
                      <Phone className="h-4 w-4" aria-hidden />
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue("card-phone", "9712962862")}
                      className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-600 transition-colors hover:border-[#E30613] hover:text-[#E30613] dark:border-white/15 dark:text-white/70"
                    >
                      {copiedKey === "card-phone" ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 dark:text-white/50">
                    Mobile
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
                    <a
                      href="tel:+919712962862"
                      className="text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
                    >
                      9712962862
                    </a>
                    <span className="text-neutral-400">/</span>
                    <a
                      href="tel:+919067853260"
                      className="text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
                    >
                      9067853260
                    </a>
                  </div>
                </div>
              </div>

              {/* Studio Address & Hours Card */}
              <div className="contact-studio-card rounded-2xl border border-black/10 bg-[#FAFAFA] p-5 transition-all duration-300 hover:border-[#E30613]/45 dark:border-white/10 dark:bg-[#0D0D10] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E30613]/10 text-[#E30613]">
                      <MapPin className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 dark:text-white/50">
                        Studio Address
                      </div>
                      <a
                        href={ADDRESS_MAP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-start gap-1.5 text-sm font-medium leading-relaxed text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
                      >
                        <span>{ADDRESS_TEXT}</span>
                        <ArrowUpRight
                          className="mt-1 h-3.5 w-3.5 shrink-0 text-[#E30613]"
                          aria-hidden
                        />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-4 dark:border-white/10">
                  <div className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-white/75">
                    <Clock className="h-3.5 w-3.5 text-[#E30613]" aria-hidden />
                    <span>Mon – Fri · 9am to 6pm IST</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="https://www.instagram.com/mivaandigitalsolution?igsh=aXF1dTNkNnJ4ZXJi"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Instagram"
                      className="grid h-8 w-8 place-items-center rounded-full border border-black/10 text-neutral-700 transition-colors hover:border-[#E30613] hover:bg-[#E30613] hover:text-white dark:border-white/15 dark:text-white/80"
                    >
                      <Instagram className="h-3.5 w-3.5" aria-hidden />
                    </a>
                    <a
                      href="https://www.facebook.com/profile.php?id=61590979620794"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Facebook"
                      className="grid h-8 w-8 place-items-center rounded-full border border-black/10 text-neutral-700 transition-colors hover:border-[#E30613] hover:bg-[#E30613] hover:text-white dark:border-white/15 dark:text-white/80"
                    >
                      <Facebook className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </div>
                </div>
              </div>

              {/* 3-Step "What Happens Next" Micro Timeline */}
              <div className="contact-studio-card rounded-2xl border border-black/10 bg-[#FAFAFA] p-5 dark:border-white/10 dark:bg-[#0D0D10] sm:p-6">
                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E30613]">
                  What Happens Next
                </div>
                <div className="mt-4 space-y-4">
                  {PROCESS_STEPS.map((item) => (
                    <div key={item.step} className="flex items-start gap-4">
                      <span className="font-display text-sm text-[#E30613]">{item.step}</span>
                      <div className="border-l border-black/10 pl-4 dark:border-white/10">
                        <div className="text-sm font-semibold text-[#0A0A0A] dark:text-white">
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-neutral-600 dark:text-white/65">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Project Brief Form Card */}
            <div className="contact-studio-card relative overflow-hidden rounded-[28px] border border-black/10 bg-[#FAFAFA] shadow-[0_32px_90px_-42px_rgba(0,0,0,0.22)] transition-colors duration-300 dark:border-white/12 dark:bg-[#0D0D10] dark:shadow-[0_32px_90px_-38px_rgba(227,6,19,0.25)]">
              {/* Live Completion Progress Bar */}
              <div className="h-1 w-full bg-black/5 dark:bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#98040d] via-[#E30613] to-[#ff3b28] transition-all duration-500 ease-out"
                  style={{ width: `${sent ? 100 : briefProgress}%` }}
                />
              </div>

              <div className="p-6 sm:p-8 md:p-10">
                {sent ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#E30613] text-white shadow-[0_0_50px_-8px_#E30613]">
                      <Check className="h-8 w-8 stroke-[2.5]" aria-hidden />
                    </div>
                    <span className="mt-6 block text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
                      Brief Dispatched
                    </span>
                    <h3 className="font-display mt-3 text-3xl text-[#0A0A0A] dark:text-white sm:text-4xl">
                      We&apos;ve got your brief
                      {name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}.
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3]">
                      Our team is reviewing your inquiry and will get back to you within one
                      business day.
                    </p>

                    <div className="mx-auto mt-7 max-w-md rounded-2xl border border-black/10 bg-white p-4 text-left text-xs dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="flex items-center justify-between border-b border-black/10 pb-2.5 dark:border-white/10">
                        <span className="uppercase tracking-[0.18em] text-neutral-500 dark:text-white/50">
                          Selected Scope
                        </span>
                        <span className="font-semibold text-[#E30613]">{budget}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {selectedServices.map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-[#E30613]/10 px-3 py-1 font-medium text-[#E30613]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-8 inline-flex items-center gap-2 rounded-full border border-black/15 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:border-[#E30613] hover:text-[#E30613] dark:border-white/20 dark:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                      Send Another Brief
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                    
                        <h3 className="font-display mt-1 text-2xl text-[#0A0A0A] dark:text-white sm:text-3xl">
                          Tell us what we&apos;re building.
                        </h3>
                      </div>
                      <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-[11px] font-semibold tabular-nums text-neutral-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/75">
                        {briefProgress}% ready
                      </span>
                    </div>

                    {/* Multi-Select Services */}
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]">
                        Services Interested In
                      </label>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {SERVICES.map((service) => {
                          const active = selectedServices.includes(service);
                          return (
                            <button
                              key={service}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleService(service)}
                              className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-300 sm:text-[13px] ${
                                active
                                  ? "border-[#E30613] bg-[#E30613] text-white shadow-[0_8px_24px_-8px_rgba(227,6,19,0.75)]"
                                  : "border-black/12 bg-white text-neutral-700 hover:border-[#E30613]/45 hover:text-[#0A0A0A] dark:border-white/15 dark:bg-white/[0.03] dark:text-white/75 dark:hover:text-white"
                              }`}
                            >
                              {service}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Estimated Investment */}
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]">
                        Estimated Budget
                      </label>
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {BUDGETS.map((tier) => {
                          const active = budget === tier;
                          return (
                            <button
                              key={tier}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setBudget(tier)}
                              className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300 ${
                                active
                                  ? "border-[#E30613] bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]"
                                  : "border-black/12 bg-white text-neutral-700 hover:border-[#E30613]/45 dark:border-white/15 dark:bg-white/[0.03] dark:text-white/75"
                              }`}
                            >
                              {tier}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Input Fields Grid */}
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="group relative">
                        <label
                          htmlFor="contact-name"
                          className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]"
                        >
                          Your Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="peer mt-2 w-full border-b border-black/15 bg-transparent py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                        />
                        <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 peer-focus:scale-x-100" />
                      </div>

                      <div className="group relative">
                        <label
                          htmlFor="contact-email"
                          className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]"
                        >
                          Work Email *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          name="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="peer mt-2 w-full border-b border-black/15 bg-transparent py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                        />
                        <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 peer-focus:scale-x-100" />
                      </div>

                      <div className="group relative">
                        <label
                          htmlFor="contact-phone"
                          className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]"
                        >
                          Phone / WhatsApp
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          name="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98XXX XXXXX"
                          className="peer mt-2 w-full border-b border-black/15 bg-transparent py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                        />
                        <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 peer-focus:scale-x-100" />
                      </div>

                      <div className="group relative">
                        <label
                          htmlFor="contact-company"
                          className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]"
                        >
                          Brand / Company
                        </label>
                        <input
                          id="contact-company"
                          type="text"
                          name="company"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Optional"
                          className="peer mt-2 w-full border-b border-black/15 bg-transparent py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                        />
                        <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 peer-focus:scale-x-100" />
                      </div>
                    </div>

                    {/* Project Vision */}
                    <div className="group relative">
                      <label
                        htmlFor="contact-project"
                        className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]"
                      >
                        Project Vision & Goals
                      </label>
                      <textarea
                        id="contact-project"
                        name="project"
                        rows={4}
                        value={project}
                        onChange={(e) => setProject(e.target.value)}
                        placeholder="Share what you want to launch, scale, or transform..."
                        className="peer mt-2 w-full resize-none border-b border-black/15 bg-transparent py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                      />
                      <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 peer-focus:scale-x-100" />
                    </div>

                    <button
                      type="submit"
                      className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_50px_-14px_rgba(227,6,19,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ca0511] hover:shadow-[0_20px_65px_-8px_rgba(227,6,19,0.95)]"
                    >
                      <Send className="h-4 w-4" aria-hidden />
                      Send Project Brief
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
