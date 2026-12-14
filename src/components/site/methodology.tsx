import { LOGO_ASSETS, SiteLink } from "@/components/site/chrome";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface MethodologyStep {
  num: string;
  title: string;
  headline: string;
  description: string;
  highlights: string[];
  bgClass: string;
  portraitImage: string;
  topImage: string;
  bottomImage: string;
}

const STEPS: MethodologyStep[] = [
  {
    num: "01",
    title: "Your Needs",
    headline: "Listening before we design a single pixel.",
    description:
      "Our team listens carefully to your goals, audience, and bottlenecks, placing your business priorities at the center of our thinking to define solutions that truly fit.",
    highlights: ["Discovery Workshop", "Offer & Audience Audit", "Conversion Goals"],
    bgClass: "bg-white dark:bg-[#0A0A0A]",
    portraitImage: "/Digital-marketing-3D.png",
    topImage: "/website-design.png",
    bottomImage: "/landing-page-design.png",
  },
  {
    num: "02",
    title: "Our Analysis",
    headline: "Turning market signals into a clear roadmap.",
    description:
      "We analyze your challenges, competitors, and funnel leaks to uncover the highest-leverage opportunities—combining creative positioning with measurable acquisition strategy.",
    highlights: ["Funnel Architecture", "Competitor Mapping", "Channel Strategy"],
    bgClass: "bg-[#F7F7F7] dark:bg-[#111111]",
    portraitImage: "/landing-page-design-3D.png",
    topImage: "/digital-marketing.png",
    bottomImage: "/graphic-design.png",
  },
  {
    num: "03",
    title: "Our Execution",
    headline: "Building systems engineered to convert.",
    description:
      "Our team crafts and ships the exact blend of websites, landing pages, ad creatives, and campaigns your brand needs—built with speed, clarity, and editorial discipline.",
    highlights: ["Web & Landing Pages", "Meta & Google Ads", "Brand Visuals"],
    bgClass: "bg-[#EFEFEF] dark:bg-[#161616]",
    portraitImage: "/website-design-3D.png",
    topImage: "/social-media-management.png",
    bottomImage: "/hero-growth-pulse-3d.png",
  },
  {
    num: "04",
    title: "Ongoing Support",
    headline: "Compounding growth long after launch day.",
    description:
      "Once your system is live, we empower your team, monitor campaign signals, refine creative performance, and handle ongoing optimization so momentum keeps compounding.",
    highlights: ["Performance Tracking", "Creative Iteration", "Dedicated Support"],
    bgClass: "bg-[#E8E8E8] dark:bg-[#1C1C1C]",
    portraitImage: "/social-media-management-3D.png",
    topImage: "/hero-growth-reactor-3d.png",
    bottomImage: "/graphic-design-3D.png",
  },
];

const INTRO_WORDS: Array<{ text: string; accent?: boolean }> = [
  { text: "Strategy," },
  { text: "creative," },
  { text: "campaigns," },
  { text: "web." },
  { text: "We" },
  { text: "master" },
  { text: "every" },
  { text: "step" },
  { text: "to" },
  { text: "turn" },
  { text: "your" },
  { text: "ideas" },
  { text: "into" },
  { text: "high-performing", accent: true },
  { text: "digital", accent: true },
  { text: "growth.", accent: true },
];

function getSpineWidth(viewportWidth: number) {
  if (viewportWidth >= 1536) return 132;
  if (viewportWidth >= 1280) return 112;
  return 92;
}

export function MethodologyShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const contentRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollTriggerRef = useRef<{ start: number; end: number } | null>(null);
  const activeStepRef = useRef(-1);

  const [activeStep, setActiveStep] = useState(-1);
  const [mobileOpen, setMobileOpen] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cancelled = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let gsapApi: (typeof import("gsap"))["gsap"] | null = null;
    let ScrollTriggerApi: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"] | null = null;
    let cleanupTimeline: (() => void) | null = null;
    let lastDesktop = desktopQuery.matches;

    const clearInlineTransforms = () => {
      if (!gsapApi) return;
      panelRefs.current.forEach((el) => {
        if (el) gsapApi?.set(el, { clearProps: "transform,opacity" });
      });
      contentRefs.current.forEach((el) => {
        if (el) gsapApi?.set(el, { clearProps: "transform,opacity" });
      });
      wordRefs.current.forEach((el) => {
        if (el) gsapApi?.set(el, { clearProps: "opacity" });
      });
    };

    const destroyAnimation = () => {
      cleanupTimeline?.();
      cleanupTimeline = null;
      scrollTriggerRef.current = null;
      clearInlineTransforms();
    };

    const buildTimeline = () => {
      destroyAnimation();
      if (!gsapApi || !ScrollTriggerApi) return;

      const panels = panelRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      const contents = contentRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      const words = wordRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));

      if (!desktopQuery.matches || motionQuery.matches) {
        if (motionQuery.matches && desktopQuery.matches) {
          // Show step 0 open cleanly without motion
          words.forEach((w) => gsapApi?.set(w, { opacity: 1 }));
          const W = pin.clientWidth || window.innerWidth;
          const S = getSpineWidth(W);
          pin.style.setProperty("--spine-w", `${S}px`);
          panels.forEach((panel, i) => {
            gsapApi?.set(panel, {
              x: i === 0 ? 0 : W - (STEPS.length - i) * S,
              y: 0,
              zIndex: i + 1,
            });
          });
          contents.forEach((c, i) => gsapApi?.set(c, { opacity: i === 0 ? 1 : 0, y: 0 }));
          activeStepRef.current = 0;
          setActiveStep(0);
        } else {
          activeStepRef.current = -1;
          setActiveStep(-1);
        }
        return;
      }

      if (panels.length !== STEPS.length) return;

      ScrollTriggerApi.config({ ignoreMobileResize: true });

      const updateSpineVar = () => {
        const w = pin.clientWidth || window.innerWidth;
        const s = getSpineWidth(w);
        pin.style.setProperty("--spine-w", `${s}px`);
        return { w, s };
      };

      const { w: initialW, s: initialS } = updateSpineVar();
      const staggerOffsets = [320, 230, 140, 50];

      // Initial state: intro words dimmed; 4 spines docked on right in ascending staircase
      gsapApi.set(words, { opacity: 0.16 });
      panels.forEach((panel, i) => {
        gsapApi?.set(panel, {
          x: initialW - (STEPS.length - i) * initialS,
          y: staggerOffsets[i],
          force3D: true,
          zIndex: i + 1,
        });
      });
      gsapApi.set(contents, { opacity: 0, y: 24, force3D: true });

      const scrollDistance = () => Math.round(window.innerHeight * 3.1);

      const tl = gsapApi.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${scrollDistance()}`,
          pin,
          pinSpacing: true,
          scrub: 0.28,
          fastScrollEnd: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            updateSpineVar();
          },
          onUpdate: (self) => {
            const p = self.progress;
            let step = -1;
            if (p >= 0.8) step = 3;
            else if (p >= 0.6) step = 2;
            else if (p >= 0.4) step = 1;
            else if (p >= 0.2) step = 0;

            if (step !== activeStepRef.current) {
              activeStepRef.current = step;
              setActiveStep(step);
            }
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // Phase 0 (0.0 -> 0.92): Word-by-word illumination + spines glide up to y: 0
      tl.to(
        words,
        {
          opacity: 1,
          stagger: 0.04,
          duration: 0.28,
          ease: "none",
        },
        0,
      );

      panels.forEach((panel, i) => {
        tl.to(
          panel,
          {
            y: 0,
            duration: 0.85,
            ease: "power2.out",
            force3D: true,
          },
          i * 0.07,
        );
      });

      // Phases 1..4 (timeline positions 1.0, 2.0, 3.0, 4.0): each drawer glides smoothly left
      STEPS.forEach((_, i) => {
        const at = 1 + i;
        tl.to(
          panels[i],
          {
            x: () => {
              const { s } = updateSpineVar();
              return i * s;
            },
            duration: 0.9,
            ease: "power2.inOut",
            force3D: true,
          },
          at,
        );

        tl.to(
          contents[i],
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
            force3D: true,
          },
          at + 0.22,
        );

        // Gently fade previous drawer's inner content as the next drawer glides over it
        if (i > 0) {
          tl.to(
            contents[i - 1],
            {
              opacity: 0.15,
              duration: 0.45,
              ease: "power1.out",
            },
            at,
          );
        }
      });

      cleanupTimeline = () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };

      ScrollTriggerApi.refresh();
    };

    const handleResize = () => {
      if (desktopQuery.matches !== lastDesktop) {
        lastDesktop = desktopQuery.matches;
        buildTimeline();
        return;
      }
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildTimeline();
        resizeTimer = null;
      }, 120);
    };

    const handleMotionChange = () => {
      buildTimeline();
    };

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        if (cancelled) return;
        gsapApi = gsapModule.gsap;
        ScrollTriggerApi = scrollTriggerModule.ScrollTrigger;
        gsapApi.registerPlugin(ScrollTriggerApi);
        buildTimeline();
      },
    );

    window.addEventListener("resize", handleResize);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", handleMotionChange);
      destroyAnimation();
    };
  }, []);

  const jumpToStep = (index: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    // Timeline has 5 units total: 0..1 intro, 1..2 step 0, 2..3 step 1, 3..4 step 2, 4..5 step 3
    const progressPoints = [0.39, 0.59, 0.79, 0.99];
    const progress = index < 0 ? 0.16 : (progressPoints[index] ?? 0.99);
    const targetY = st.start + (st.end - st.start) * progress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      id="methodology"
      ref={sectionRef}
      className="relative bg-white text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white"
    >
      {/* Desktop pinned horizontal drawer stage */}
      <div
        ref={pinRef}
        className="relative hidden h-screen w-full overflow-hidden bg-white transition-colors duration-300 dark:bg-black lg:block"
        style={{ ["--spine-w" as string]: "112px" }}
      >
        {/* Subtle radial crimson ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_65%,rgba(227,6,19,0.08),transparent_58%)] dark:bg-[radial-gradient(circle_at_18%_65%,rgba(227,6,19,0.16),transparent_58%)]"
        />

        {/* Intro left canvas (visible when drawers are docked on the right) */}
        <div className="relative z-0 flex h-full w-full items-end pb-20 pl-12 pr-[calc(var(--spine-w)*4+48px)] xl:pb-24 xl:pl-20">
          <div className="max-w-3xl">


            <h2 className="font-display mt-8 text-[clamp(2.1rem,3.6vw,3.75rem)] leading-[1.06] text-[#0A0A0A] text-balance dark:text-white">
              {INTRO_WORDS.map((word, index) => (
                <span
                  key={`${word.text}-${index}`}
                  ref={(el) => {
                    wordRefs.current[index] = el;
                  }}
                  className={`mr-[0.26em] inline-block ${word.accent ? "italic text-[#E30613]" : "text-[#0A0A0A] dark:text-white"
                    }`}
                >
                  {word.text}
                </span>
              ))}
            </h2>

            <div className="mt-10 flex items-center gap-4 text-xs uppercase tracking-[0.22em] text-neutral-600 dark:text-white/55">
              <span>Scroll to open each stage</span>
              <span className="h-px w-12 bg-[#E30613]/70" />
              <button
                type="button"
                onClick={() => jumpToStep(0)}
                className="font-semibold text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
              >
                Start 01 →
              </button>
            </div>
          </div>
        </div>

        {/* 4 Sliding Drawer Panels */}
        {STEPS.map((step, i) => {
          const isOpen = activeStep === i;
          return (
            <div
              key={step.num}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              className={`absolute inset-0 flex h-full w-full transform-gpu transition-colors duration-300 shadow-[-20px_0_50px_rgba(0,0,0,0.12)] dark:shadow-[-20px_0_50px_rgba(0,0,0,0.55)] [contain:layout_paint] will-change-transform ${step.bgClass}`}
            >
              {/* Left edge highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/25"
              />

              {/* Clickable Vertical Spine */}
              <button
                type="button"
                onClick={() => jumpToStep(isOpen ? i - 1 : i)}
                aria-label={`${isOpen ? "Collapse" : "Open"} stage ${step.num}: ${step.title}`}
                className="group relative flex h-full shrink-0 cursor-pointer flex-col items-center justify-between border-r border-black/10 py-10 text-[#0A0A0A] focus:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:border-white/15 dark:text-white dark:focus-visible:ring-white/80"
                style={{ width: "var(--spine-w)" }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black/15 bg-black/[0.04] transition-transform duration-300 group-hover:scale-105 dark:border-white/20 dark:bg-black/15">
                  <img
                    src={LOGO_ASSETS.mark}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 object-contain opacity-80"
                  />
                </div>

                <div className="flex flex-1 items-center justify-center overflow-hidden">
                  <span
                    className={`-rotate-90 whitespace-nowrap font-display text-2xl tracking-wide transition-opacity duration-300 xl:text-[1.85rem] ${isOpen ? "text-[#0A0A0A] opacity-100 dark:text-white" : "text-[#0A0A0A]/65 opacity-80 group-hover:opacity-100 dark:text-white/65"
                      }`}
                  >
                    {step.title}
                  </span>
                </div>

                <span
                  className={`font-display text-4xl leading-none transition-opacity duration-300 xl:text-5xl ${isOpen ? "text-[#0A0A0A] opacity-100 dark:text-white" : "text-[#0A0A0A]/55 opacity-75 group-hover:opacity-100 dark:text-white/55"
                    }`}
                >
                  {step.num}
                </span>
              </button>

              {/* Drawer Main Content (sized to remain clear of right docked spines) */}
              <div
                ref={(el) => {
                  contentRefs.current[i] = el;
                }}
                className="flex h-full flex-1 items-center py-12 pl-10 pr-[calc(var(--spine-w)*3+32px)] xl:pl-14 xl:pr-[calc(var(--spine-w)*3+48px)]"
              >
                <div className="grid w-full items-center gap-8 xl:grid-cols-[0.95fr_1.05fr] xl:gap-12">
                  {/* Text column */}
                  <div className="max-w-lg">
                    <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-black/[0.04] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-[#0A0A0A]/80 dark:border-white/25 dark:bg-black/20 dark:text-white/90">
                      Stage {step.num} · {step.title}
                    </span>

                    <h3 className="font-display mt-6 text-[clamp(2rem,3.3vw,3.4rem)] leading-[1.02] text-[#0A0A0A] text-balance dark:text-white">
                      {step.headline}
                    </h3>

                    <p className="mt-6 text-sm leading-relaxed text-neutral-700 dark:text-white/90 xl:text-base">
                      {step.description}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-2">
                      {step.highlights.map((item) => (
                        <span
                          key={item}
                          className="border border-black/15 bg-black/[0.04] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-[#0A0A0A] dark:border-white/30 dark:bg-black/15 dark:text-white"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8 flex items-center gap-4">
                      {i < STEPS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => jumpToStep(i + 1)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-transform duration-300 hover:scale-[1.03] dark:bg-white dark:text-black"
                        >
                          Next stage {STEPS[i + 1].num}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      ) : (
                        <SiteLink
                          href="/contact"
                          className="inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-transform duration-300 hover:scale-[1.03]"
                        >
                          Start your project
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </SiteLink>
                      )}
                    </div>
                  </div>

                  {/* 3-image editorial bento collage */}
                  <div className="grid h-[420px] grid-cols-[0.95fr_1.05fr] gap-4 xl:h-[500px] xl:gap-5">
                    <div className="relative mt-8 overflow-hidden rounded-2xl border border-white/20 bg-black/30 shadow-2xl">
                      <img
                        src={step.portraitImage}
                        alt={`${step.title} primary visual`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/10" />
                    </div>

                    <div className="grid grid-rows-2 gap-4 xl:gap-5">
                      <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-black/30 shadow-xl">
                        <img
                          src={step.topImage}
                          alt={`${step.title} secondary visual`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/10" />
                      </div>
                      <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-black/30 shadow-xl">
                        <img
                          src={step.bottomImage}
                          alt={`${step.title} detail visual`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/10" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet stacked accordion drawers */}
      <div className="bg-white py-16 transition-colors duration-300 dark:bg-black lg:hidden">
        <div className="page-shell">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-black/[0.03] px-3.5 py-1.5 dark:border-white/15 dark:bg-white/[0.04]">
            <span className="h-2 w-2 rounded-full bg-[#E30613]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] dark:text-white/90">
              Our Methodology
            </span>
          </div>

          <h2 className="font-display mt-5 text-[clamp(1.75rem,7vw,2.75rem)] leading-[1.06] text-[#0A0A0A] text-balance dark:text-white">
            Strategy, creative, campaigns, web. Every step engineered for{" "}
            <span className="italic text-[#E30613]">digital growth.</span>
          </h2>

          <div className="mt-8 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15">
            {STEPS.map((step, i) => {
              const isOpen = mobileOpen === i;
              return (
                <div
                  key={step.num}
                  className={`border-b border-black/10 transition-colors duration-300 last:border-b-0 dark:border-white/15 ${step.bgClass}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setMobileOpen(i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-[#0A0A0A] dark:text-white"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-display text-2xl ${isOpen ? "text-[#0A0A0A] dark:text-white" : "text-[#0A0A0A]/60 dark:text-white/60"
                          }`}
                      >
                        {step.num}
                      </span>
                      <span
                        className={`font-display text-xl sm:text-2xl ${isOpen ? "text-[#0A0A0A] dark:text-white" : "text-[#0A0A0A]/75 dark:text-white/75"
                          }`}
                      >
                        {step.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-90 text-[#0A0A0A] dark:text-white" : "text-[#0A0A0A]/60 dark:text-white/60"
                        }`}
                      aria-hidden
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-6 pt-1">
                        <h3 className="font-display text-2xl text-[#0A0A0A] dark:text-white">
                          {step.headline}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-neutral-700 dark:text-white/90">
                          {step.description}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {step.highlights.map((item) => (
                            <span
                              key={item}
                              className="border border-black/15 bg-black/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.09em] text-[#0A0A0A] dark:border-white/30 dark:bg-black/15 dark:text-white"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/20 bg-black/30">
                            <img
                              src={step.portraitImage}
                              alt={step.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/20 bg-black/30">
                            <img
                              src={step.topImage}
                              alt={step.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
