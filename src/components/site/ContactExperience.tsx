import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { StudioNotebook } from "@/components/site/StudioNotebook";
import { StageLoader } from "@/components/ui/StageLoader";

const ContactPhoneStage = lazy(() => import("@/components/three/ContactPhoneStage"));

const NEED_OPTIONS = [
  "Branding & Identity",
  "Website & 3D",
  "Motion & Reels",
  "Performance Ads & SEO",
  "Not sure yet",
] as const;

const BUDGET_OPTIONS = [
  "Under ₹15,000",
  "₹15,000 – ₹35,000",
  "₹35,000 – ₹75,000",
  "₹75,000 – ₹1.5L",
  "Over ₹1.5L",
  "Not sure yet",
] as const;

const TOTAL_STEPS = 5;

const ADDRESS_TEXT =
  "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510";
const ADDRESS_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510";

function formatSuratTime(): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "IST";
  }
}

function formatNotebookDate(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .format(new Date())
      .replaceAll("/", ".");
  } catch {
    return "2026";
  }
}

export function ContactExperience() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const studioRef = useRef<HTMLElement | null>(null);
  const ghostParallaxRef = useRef<HTMLDivElement | null>(null);
  const solidParallaxRef = useRef<HTMLDivElement | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const [heroInView, setHeroInView] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [studioTime, setStudioTime] = useState("IST");
  const [notebookDate, setNotebookDate] = useState("10.12.2026");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 5-Step Conversational Inquiry State
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);

  // Populate live IST time & notebook date cleanly on client
  useEffect(() => {
    setStudioTime(formatSuratTime());
    setNotebookDate(formatNotebookDate());
    const id = window.setInterval(() => {
      setStudioTime(formatSuratTime());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  // Pause hero 3D rendering when scrolled out of view
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), {
      rootMargin: "250px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // GSAP Entrance & Scroll Choreography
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
          gsap.from(".skw-hero-anim", {
            y: 28,
            opacity: 0,
            duration: 0.9,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });

          gsap.from(".skf-reveal-anim", {
            y: 34,
            opacity: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: studioRef.current,
              start: "top 80%",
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
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const cy = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
    const sx = cx * 10;
    const sy = -cy * 6;

    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = `translate3d(${(-sx * 0.9).toFixed(1)}px, ${(-sy * 0.9).toFixed(1)}px, 0)`;
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = `translate3d(${(sx * 0.45).toFixed(1)}px, ${(sy * 0.45).toFixed(1)}px, 0)`;
    }
  };

  const handleHeroPointerLeave = () => {
    if (ghostParallaxRef.current) {
      ghostParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (solidParallaxRef.current) {
      solidParallaxRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
    const y = `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
    e.currentTarget.style.setProperty("--x", x);
    e.currentTarget.style.setProperty("--y", y);
  };

  const scrollToBrief = () => {
    studioRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const toggleNeed = (option: string) => {
    setNeeds((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option],
    );
  };

  const selectBudgetAndAdvance = (tier: string) => {
    setBudget(tier);
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      setStep(4);
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSent(true);
    setPulseSignal((n) => n + 1);
  };

  const handleReset = () => {
    setSent(false);
    setStep(1);
    setName("");
    setNeeds([]);
    setBudget("");
    setNotes("");
    setEmail("");
    setPhone("");
  };

  const canNextStep1 = name.trim().length >= 2;
  const canNextStep2 = needs.length > 0;
  const canSubmit = email.trim().includes("@");
  const progressPercent = sent ? 100 : (step / TOTAL_STEPS) * 100;

  return (
    <div ref={pageRef} className="relative overflow-x-clip">
      {/* ===================================================================== */}
      {/* ACT 1: ARCHITECTURAL SPLIT-WALL STUDIO HERO + 3D CALL HOST            */}
      {/* ===================================================================== */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        aria-label="MIVAAN Contact Studio Hero"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0C0C0B] text-[#F5F0E8]"
      >
        {/* Architectural Split-Wall Backdrop (Dark Left Wall / Daylight or Night Right Wall) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* Left Studio Wall: Matte Charcoal */}
          <div className="absolute inset-y-0 left-0 w-full bg-[#0C0C0B] lg:w-1/2" />

          {/* Right Studio Wall (Desktop 50/50 split): Warm Lime Plaster <-> Deep Tungsten Slate */}
          <div
            className={`hidden transition-colors duration-700 lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:right-0 ${
              lightsOn ? "bg-[#F5F0E8]" : "bg-[#151417]"
            }`}
          />

          {/* Subtle Vertical Architectural Seam Glow */}
          <div
            className={`pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 transition-opacity duration-700 lg:block ${
              lightsOn
                ? "bg-gradient-to-b from-black/15 via-black/25 to-black/10"
                : "bg-gradient-to-b from-[#E30613]/40 via-[#E30613]/25 to-transparent"
            }`}
          />

          {/* Diagonal Architectural Sunbeam (Lights On) / Warm Tungsten Cone (Lights Off) */}
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${
              lightsOn ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(125deg, transparent 42%, rgba(255,255,255,0.58) 56%, rgba(255,249,240,0.28) 72%, transparent 86%)",
            }}
          />
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${
              lightsOn ? "opacity-0" : "opacity-100"
            }`}
            style={{
              background:
                "radial-gradient(ellipse 52% 68% at 54% 48%, rgba(227,6,19,0.24) 0%, rgba(255,142,84,0.12) 38%, transparent 72%)",
            }}
          />
        </div>

        {/* Top-Right Studio Bar: Live IST Time + Lights Off/On Toggle (.skw-bar) */}
        <div className="page-shell relative z-20 flex items-center justify-between pt-4 sm:pt-7 lg:pt-9">
          <div className="skw-hero-anim hidden items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#E8E4DC]/60 lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" />
            MIVAAN Studio · Surat
          </div>

          <div
            className={`skw-hero-anim ml-auto flex items-center gap-4 transition-colors duration-500 ${
              lightsOn ? "text-[#F5F0E8] lg:text-[#0C0C0B]" : "text-[#F5F0E8]"
            }`}
          >
            <span className="text-xs font-medium tracking-wide opacity-80 sm:text-sm">
              {studioTime} in Surat
            </span>
            <button
              type="button"
              aria-pressed={lightsOn}
              onClick={() => {
                setLightsOn((prev) => !prev);
                setPulseSignal((n) => n + 1);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-current/35 bg-transparent px-4 text-xs font-medium tracking-wide transition-all duration-300 hover:border-current hover:bg-current/10"
            >
              {lightsOn ? (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden />
                  Lights off
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#E30613]" aria-hidden />
                  Lights on
                </>
              )}
            </button>
          </div>
        </div>

        {/* Center Hero Grid: Left Condensed Headline + Center Seam 3D Host + Right Wall CTA */}
        <div className="page-shell relative z-10 my-auto flex-1 pt-3 lg:flex lg:items-center lg:py-0">
          <div className="grid w-full items-center gap-4 lg:grid-cols-[1fr_minmax(320px,430px)_0.85fr] lg:gap-4 xl:grid-cols-[1fr_470px_0.85fr]">
            {/* Left Wall Copy: Tight Condensed Uppercase Display H1 */}
            <div className="relative z-20 pb-2 pt-2 lg:py-0">
              <div className="relative">
                <div
                  ref={ghostParallaxRef}
                  aria-hidden="true"
                  className="pointer-events-none select-none will-change-transform"
                >
                  <p className="hero-stroke-ghost font-display font-black uppercase !leading-[0.86] tracking-[-0.03em] opacity-70">
                    <span className="block whitespace-nowrap text-[clamp(2.6rem,7.2vw,8.4rem)]">
                      Let&apos;s
                    </span>
                    <span className="block whitespace-nowrap text-[clamp(2.6rem,7.2vw,8.4rem)]">
                      Talk.
                    </span>
                  </p>
                </div>

                <div
                  ref={solidParallaxRef}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-center will-change-transform"
                >
                  <h1 className="font-display font-black uppercase !leading-[0.86] tracking-[-0.03em] text-[#F5F0E8]">
                    <span className="block whitespace-nowrap text-[clamp(2.6rem,7.2vw,8.4rem)]">
                      Let&apos;s
                    </span>
                    <span className="block whitespace-nowrap text-[clamp(2.6rem,7.2vw,8.4rem)]">
                      Talk<span className="text-[#E30613]">.</span>
                    </span>
                  </h1>
                </div>
              </div>

              <p className="skw-hero-anim mt-3 max-w-sm text-sm leading-relaxed text-[#E8E4DC]/85 sm:mt-5 sm:text-base">
                Tell us about your project. The reply comes personally from our strategists — never
                from a bot.
              </p>
            </div>

            {/* Mobile Lower Plaster Band (dissolves cleanly via lg:contents on desktop) */}
            <div
              className={`relative z-10 grid gap-3 pb-24 pt-3 before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:transition-colors before:duration-700 sm:gap-5 sm:pb-24 sm:pt-5 lg:contents lg:p-0 lg:before:hidden ${
                lightsOn ? "before:bg-[#F5F0E8]" : "before:bg-[#151417]"
              }`}
            >
              {/* Center Seam: 3D Contact Character with Smartphone in Hand */}
              <div className="relative z-10 mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-none">
                <Suspense
                  fallback={
                    <StageLoader
                      label="Loading 3D studio"
                      className="h-[245px] w-full sm:h-[360px] lg:h-[78svh]"
                    />
                  }
                >
                  <ContactPhoneStage
                    active={heroInView}
                    pulseSignal={pulseSignal}
                    lightsOn={lightsOn}
                    onCharacterClick={scrollToBrief}
                    className="relative h-[245px] w-full sm:h-[360px] lg:h-[78svh] lg:max-h-[740px]"
                  />
                </Suspense>
              </div>

              {/* Right Plaster Wall: Primary Pill CTA + Stacked Underline Direct Links */}
              <div
                className={`skw-hero-anim relative z-20 flex flex-col items-start transition-colors duration-500 lg:items-end lg:text-right ${
                  lightsOn ? "text-[#0C0C0B]" : "text-[#F5F0E8]"
                }`}
              >
                <button
                  type="button"
                  onClick={scrollToBrief}
                  className={`group inline-flex h-11 items-center gap-3 rounded-full px-6 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 sm:h-12 ${
                    lightsOn
                      ? "bg-[#0C0C0B] text-[#F5F0E8] hover:bg-[#2B2A27]"
                      : "bg-[#F5F0E8] text-[#0C0C0B] hover:bg-white"
                  }`}
                >
                  <span>Take a seat</span>
                  <ArrowDown
                    className="h-4 w-4 text-[#E30613] transition-transform duration-300 group-hover:translate-y-0.5"
                    aria-hidden
                  />
                </button>

                <div className="mt-4 flex flex-col items-start gap-2 text-sm font-medium sm:mt-6 sm:gap-2.5 lg:items-end">
                  <a href="mailto:mivaanmarketing@gmail.com" className="sxl-link inline-block">
                    mivaanmarketing@gmail.com
                  </a>
                  <a
                    href="tel:+919712962862"
                    onMouseEnter={() => setPulseSignal((n) => n + 1)}
                    className="sxl-link inline-block"
                  >
                    +91 97129 62862
                  </a>
                  <a
                    href="tel:+919067853260"
                    onMouseEnter={() => setPulseSignal((n) => n + 1)}
                    className="sxl-link inline-block opacity-80"
                  >
                    +91 90678 53260
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ACT 2: 5-STEP CONVERSATIONAL BRIEF + LIVE 6-RING STUDIO NOTEBOOK      */}
      {/* ===================================================================== */}
      <section
        id="brief-studio"
        ref={studioRef}
        className="relative bg-[#F5F0E8] py-20 text-[#0C0C0B] transition-colors duration-300 dark:bg-[#111110] dark:text-[#F5F0E8] md:py-28"
      >
        <div className="page-shell relative">
          <div className="grid items-start gap-14 lg:grid-cols-[1.02fr_0.98fr] xl:gap-20">
            {/* LEFT COLUMN: 5-Step Conversational Wizard */}
            <div className="skf-reveal-anim">
              {sent ? (
                <div className="space-y-6 py-4 animate-fade-up">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.22em] text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                      <span>Brief Sent · 5 of 5</span>
                      <span className="text-[#E30613]">100%</span>
                    </div>
                    <div className="mt-3 h-[2px] w-full bg-[#E30613]" />
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-[#E30613]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E30613]">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden />
                    Dossier Sealed
                  </div>

                  <h2 className="font-display text-[clamp(2.5rem,4vw,4rem)] uppercase leading-[0.9] text-[#0C0C0B] dark:text-[#F5F0E8]">
                    Thank you{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}.
                  </h2>
                  <p className="max-w-md text-base leading-relaxed text-[#0C0C0B]/75 dark:text-[#F5F0E8]/75">
                    Your note is stamped and on our desk. A strategist from MIVAAN will reply
                    personally to{" "}
                    <span className="font-medium text-[#0C0C0B] dark:text-white">{email}</span>{" "}
                    within one business day.
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {needs.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[#0C0C0B]/15 px-3 py-1 text-xs font-medium dark:border-white/15"
                      >
                        {item}
                      </span>
                    ))}
                    {budget && (
                      <span className="rounded-full bg-[#0C0C0B] px-3 py-1 text-xs font-medium text-[#F5F0E8] dark:bg-[#F5F0E8] dark:text-[#0C0C0B]">
                        {budget}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0C0C0B] px-6 text-sm font-medium text-[#F5F0E8] transition-colors hover:bg-[#2B2A27] dark:bg-[#F5F0E8] dark:text-[#0C0C0B] dark:hover:bg-white"
                    >
                      <RotateCcw className="h-4 w-4 text-[#E30613]" aria-hidden />
                      Start another note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Live Step Counter & Thin Progress Track */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.22em] text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                      <span aria-live="polite">
                        {step} of {TOTAL_STEPS}
                      </span>
                      <span className="text-[#E30613]">{Math.round(progressPercent)}%</span>
                    </div>
                    <div className="mt-3 h-[2px] w-full overflow-hidden bg-[#0C0C0B]/12 dark:bg-white/12">
                      <div
                        className="h-full bg-[#E30613] transition-all duration-500 ease-out"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* STEP 1: WHAT'S YOUR NAME? */}
                  {step === 1 && (
                    <div className="space-y-7 animate-fade-up">
                      <div>
                        <h2 className="font-display text-[clamp(2.4rem,3.6vw,3.75rem)] uppercase leading-[0.92] tracking-[-0.02em]">
                          What&apos;s your name?
                        </h2>
                      </div>

                      <div>
                        <label htmlFor="wizard-name" className="sr-only">
                          Your Name
                        </label>
                        <input
                          id="wizard-name"
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && canNextStep1) {
                              e.preventDefault();
                              setStep(2);
                            }
                          }}
                          placeholder="First & last name"
                          className="w-full border-b border-[#0C0C0B]/28 bg-transparent py-3.5 text-xl font-medium text-[#0C0C0B] placeholder:text-[#0C0C0B]/35 focus:border-[#E30613] focus:outline-none dark:border-white/25 dark:text-[#F5F0E8] dark:placeholder:text-white/35 sm:text-[22px]"
                        />
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <button
                          type="button"
                          disabled={!canNextStep1}
                          onClick={() => setStep(2)}
                          className={`inline-flex h-12 items-center gap-2.5 rounded-full px-7 text-sm font-medium transition-all duration-300 ${
                            canNextStep1
                              ? "bg-[#0C0C0B] text-[#F5F0E8] hover:bg-[#2B2A27] dark:bg-[#F5F0E8] dark:text-[#0C0C0B] dark:hover:bg-white"
                              : "cursor-not-allowed bg-[#0C0C0B]/12 text-[#0C0C0B]/40 dark:bg-white/10 dark:text-white/35"
                          }`}
                        >
                          <ArrowRight
                            className={`h-4 w-4 ${canNextStep1 ? "text-[#E30613]" : ""}`}
                            aria-hidden
                          />
                          Next
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: WHAT DO YOU NEED? */}
                  {step === 2 && (
                    <div className="space-y-7 animate-fade-up">
                      <div>
                        <h2 className="font-display text-[clamp(2.4rem,3.6vw,3.75rem)] uppercase leading-[0.92] tracking-[-0.02em]">
                          What do you need?
                        </h2>
                        <p className="mt-2.5 text-sm text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                          Multiple possible.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {NEED_OPTIONS.map((option) => {
                          const selected = needs.includes(option);
                          return (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={selected}
                              onPointerMove={handlePillPointerMove}
                              onClick={() => toggleNeed(option)}
                              className={`sxl-pill-opt inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium ${
                                selected
                                  ? "gap-2.5 border-[#0C0C0B] bg-[#0C0C0B] text-[#F5F0E8] dark:border-[#F5F0E8] dark:bg-[#F5F0E8] dark:text-[#0C0C0B]"
                                  : "gap-0 border-[#0C0C0B]/22 bg-transparent text-[#0C0C0B] hover:border-[#0C0C0B]/55 dark:border-white/22 dark:text-[#F5F0E8] dark:hover:border-white/55"
                              }`}
                            >
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[#E30613] stroke-[2.75]"
                                  aria-hidden
                                />
                              )}
                              <span>{option}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <button
                          type="button"
                          disabled={!canNextStep2}
                          onClick={() => setStep(3)}
                          className={`inline-flex h-12 items-center gap-2.5 rounded-full px-7 text-sm font-medium transition-all duration-300 ${
                            canNextStep2
                              ? "bg-[#0C0C0B] text-[#F5F0E8] hover:bg-[#2B2A27] dark:bg-[#F5F0E8] dark:text-[#0C0C0B] dark:hover:bg-white"
                              : "cursor-not-allowed bg-[#0C0C0B]/12 text-[#0C0C0B]/40 dark:bg-white/10 dark:text-white/35"
                          }`}
                        >
                          <ArrowRight
                            className={`h-4 w-4 ${canNextStep2 ? "text-[#E30613]" : ""}`}
                            aria-hidden
                          />
                          Next
                        </button>

                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="sxl-link text-sm font-medium text-[#0C0C0B]/70 hover:text-[#0C0C0B] dark:text-[#F5F0E8]/70 dark:hover:text-white"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: YOUR BUDGET? (Auto-advances cleanly) */}
                  {step === 3 && (
                    <div className="space-y-7 animate-fade-up">
                      <div>
                        <h2 className="font-display text-[clamp(2.4rem,3.6vw,3.75rem)] uppercase leading-[0.92] tracking-[-0.02em]">
                          Your budget?
                        </h2>
                        <p className="mt-2.5 text-sm text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                          Select a range to continue automatically.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {BUDGET_OPTIONS.map((tier) => {
                          const selected = budget === tier;
                          return (
                            <button
                              key={tier}
                              type="button"
                              aria-pressed={selected}
                              onPointerMove={handlePillPointerMove}
                              onClick={() => selectBudgetAndAdvance(tier)}
                              className={`sxl-pill-opt inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium ${
                                selected
                                  ? "gap-2.5 border-[#0C0C0B] bg-[#0C0C0B] text-[#F5F0E8] dark:border-[#F5F0E8] dark:bg-[#F5F0E8] dark:text-[#0C0C0B]"
                                  : "gap-0 border-[#0C0C0B]/22 bg-transparent text-[#0C0C0B] hover:border-[#0C0C0B]/55 dark:border-white/22 dark:text-[#F5F0E8] dark:hover:border-white/55"
                              }`}
                            >
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[#E30613] stroke-[2.75]"
                                  aria-hidden
                                />
                              )}
                              <span>{tier}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="sxl-link text-sm font-medium text-[#0C0C0B]/70 hover:text-[#0C0C0B] dark:text-[#F5F0E8]/70 dark:hover:text-white"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: ANYTHING ELSE? */}
                  {step === 4 && (
                    <div className="space-y-7 animate-fade-up">
                      <div>
                        <h2 className="font-display text-[clamp(2.4rem,3.6vw,3.75rem)] uppercase leading-[0.92] tracking-[-0.02em]">
                          Anything else?
                        </h2>
                        <p className="mt-2.5 text-sm text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                          Optional. Idea, link, deadline — anything that helps.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="wizard-notes" className="sr-only">
                          Tell us about your project
                        </label>
                        <textarea
                          id="wizard-notes"
                          rows={4}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Tell us about your project..."
                          className="w-full resize-y border-b border-[#0C0C0B]/28 bg-transparent py-3 text-lg font-medium leading-relaxed text-[#0C0C0B] placeholder:text-[#0C0C0B]/35 focus:border-[#E30613] focus:outline-none dark:border-white/25 dark:text-[#F5F0E8] dark:placeholder:text-white/35"
                        />
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(5)}
                          className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0C0C0B] px-7 text-sm font-medium text-[#F5F0E8] transition-colors hover:bg-[#2B2A27] dark:bg-[#F5F0E8] dark:text-[#0C0C0B] dark:hover:bg-white"
                        >
                          <ArrowRight className="h-4 w-4 text-[#E30613]" aria-hidden />
                          {notes.trim().length > 0 ? "Next" : "Skip"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="sxl-link text-sm font-medium text-[#0C0C0B]/70 hover:text-[#0C0C0B] dark:text-[#F5F0E8]/70 dark:hover:text-white"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: WHERE SHOULD WE REPLY? */}
                  {step === 5 && (
                    <div className="space-y-7 animate-fade-up">
                      <div>
                        <h2 className="font-display text-[clamp(2.4rem,3.6vw,3.75rem)] uppercase leading-[0.92] tracking-[-0.02em]">
                          Where should we reply?
                        </h2>
                        <p className="mt-2.5 text-sm text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
                          The answer comes personally from our team within one business day.
                        </p>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label htmlFor="wizard-email" className="sr-only">
                            Email Address
                          </label>
                          <input
                            id="wizard-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com *"
                            className="w-full border-b border-[#0C0C0B]/28 bg-transparent py-3.5 text-xl font-medium text-[#0C0C0B] placeholder:text-[#0C0C0B]/35 focus:border-[#E30613] focus:outline-none dark:border-white/25 dark:text-[#F5F0E8] dark:placeholder:text-white/35 sm:text-[22px]"
                          />
                        </div>

                        <div>
                          <label htmlFor="wizard-phone" className="sr-only">
                            Phone or WhatsApp (Optional)
                          </label>
                          <input
                            id="wizard-phone"
                            type="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Phone / WhatsApp (optional)"
                            className="w-full border-b border-[#0C0C0B]/20 bg-transparent py-3 text-base font-medium text-[#0C0C0B] placeholder:text-[#0C0C0B]/35 focus:border-[#E30613] focus:outline-none dark:border-white/20 dark:text-[#F5F0E8] dark:placeholder:text-white/35"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <button
                          type="submit"
                          disabled={!canSubmit}
                          className={`inline-flex h-12 items-center gap-2.5 rounded-full px-7 text-sm font-medium transition-all duration-300 ${
                            canSubmit
                              ? "bg-[#0C0C0B] text-[#F5F0E8] hover:bg-[#2B2A27] dark:bg-[#F5F0E8] dark:text-[#0C0C0B] dark:hover:bg-white"
                              : "cursor-not-allowed bg-[#0C0C0B]/12 text-[#0C0C0B]/40 dark:bg-white/10 dark:text-white/35"
                          }`}
                        >
                          <ArrowRight
                            className={`h-4 w-4 ${canSubmit ? "text-[#E30613]" : ""}`}
                            aria-hidden
                          />
                          Send inquiry
                        </button>

                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="sxl-link text-sm font-medium text-[#0C0C0B]/70 hover:text-[#0C0C0B] dark:text-[#F5F0E8]/70 dark:hover:text-white"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* RIGHT COLUMN: LIVE DRAGGABLE 6-RING STUDIO NOTEBOOK + DIRECT CONTACT */}
            <div className="skf-reveal-anim space-y-10">
              <StudioNotebook
                name={name}
                needs={needs}
                budget={budget}
                notes={notes}
                email={email}
                phone={phone}
                notebookDate={notebookDate}
                sent={sent}
                activeStep={step}
                onJumpStep={setStep}
              />

              {/* Direct Contact Channels Beneath Notebook */}
              <div className="grid gap-6 border-t border-[#0C0C0B]/12 pt-7 text-sm dark:border-white/12 sm:grid-cols-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#0C0C0B]/50 dark:text-[#F5F0E8]/50">
                    Direct Line
                  </div>
                  <div className="mt-2.5 flex flex-col items-start gap-2 font-medium">
                    <div className="flex items-center gap-2.5">
                      <a href="mailto:mivaanmarketing@gmail.com" className="sxl-link break-all">
                        mivaanmarketing@gmail.com
                      </a>
                      <button
                        type="button"
                        onClick={() => copyValue("nb-email", "mivaanmarketing@gmail.com")}
                        aria-label="Copy email address"
                        className="text-[#0C0C0B]/45 transition-colors hover:text-[#E30613] dark:text-[#F5F0E8]/45"
                      >
                        {copiedKey === "nb-email" ? (
                          <Check className="h-3.5 w-3.5 text-[#E30613]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <a href="tel:+919712962862" className="sxl-link">
                        9712962862
                      </a>
                      <span className="opacity-40">/</span>
                      <a href="tel:+919067853260" className="sxl-link">
                        9067853260
                      </a>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#0C0C0B]/50 dark:text-[#F5F0E8]/50">
                    Studio · 21.17° N, 72.83° E
                  </div>
                  <a
                    href={ADDRESS_MAP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="group mt-2.5 inline-flex items-start gap-1.5 leading-relaxed text-[#0C0C0B]/85 transition-colors hover:text-[#E30613] dark:text-[#F5F0E8]/85"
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
          </div>
        </div>
      </section>
    </div>
  );
}
