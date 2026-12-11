import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteLink } from "@/components/site/chrome";
import { PORTFOLIO_GALLERY } from "@/lib/projects";

interface ShowcaseCard {
  num: string;
  label: string;
  caption: string;
  image: string;
}

const RIBBON_CAPTIONS: Record<string, string> = {
  aviva: "Conversion-led digital flagship crafted for high-intent customer trust.",
  bambam: "Bold visual storytelling paired with fast-loading campaign architecture.",
  cabnetwork: "Service-first mobility platform built for effortless bookings.",
  cochat: "Product positioning and crisp interactive UI for modern SaaS teams.",
  fixify: "Streamlined customer acquisition experience for on-demand services.",
  kratos: "High-impact performance storefront engineered for measurable ROAS.",
  pavitram: "Elevated brand presence uniting heritage storytelling with modern UX.",
};

const RIBBON_ORDER = [
  "aviva",
  "bambam",
  "cabnetwork",
  "cochat",
  "fixify",
  "kratos",
  "pavitram",
] as const;

const RIBBON_CARDS: ShowcaseCard[] = RIBBON_ORDER.map((id, idx) => {
  const item = PORTFOLIO_GALLERY.find((entry) => entry.id === id) ?? PORTFOLIO_GALLERY[idx];
  return {
    num: String(idx + 1).padStart(2, "0"),
    label: item.title,
    caption: RIBBON_CAPTIONS[item.id] ?? `${item.title} digital flagship showcase.`,
    image: item.mobileImage ?? item.image,
  };
});

const FEATURE_PORTFOLIO =
  PORTFOLIO_GALLERY.find((entry) => entry.id === "tyohar") ?? PORTFOLIO_GALLERY[9];

const ABOUT_PILLARS = [
  {
    title: "WHO WE ARE",
    paragraphs: [
      "MIVAAN Digital Solutions is a multidisciplinary marketing and web studio in Surat built for ambitious brands that refuse to blend in.",
      "We pair razor-sharp positioning with interactive 3D web engineering and performance media so every impression moves pipeline forward.",
    ],
    links: [
      { label: "Explore our work", meta: "Selected Flagships", href: "/work" },
      { label: "View studio services", meta: "Web · 3D · Ads", href: "/services" },
    ],
  },
  {
    title: "OUR MISSION",
    paragraphs: [
      "Most businesses don't lack great products — they lack a cohesive digital system that turns cold attention into compounding inbound trust.",
      "From brand direction and landing pages to Meta, Google, and SEO velocity, we architect every touchpoint under one roof.",
    ],
    links: [
      { label: "See transparent pricing", meta: "Plans & Retainers", href: "/pricing" },
      { label: "Start a conversation", meta: "Direct Line", href: "/contact" },
    ],
  },
] as const;

const METRICS = [
  { to: 120, suffix: "+", label: "Projects Shipped" },
  { to: 32, suffix: "", label: "Brands Scaled" },
  { to: 4, suffix: "x", label: "Avg. ROAS Lift" },
  { to: 98, suffix: "%", label: "Client Retention" },
] as const;

/**
 * Symmetric bell-curve weight matching the offforum.com/about diagonal ribbon ease
 * so cards swell prominently in the center and taper into crisp slivers at both ends.
 */
function bellWeight(p: number): number {
  const s = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
  return Math.max(0.055, Math.pow(s, 1.85));
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1500;
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(eased * to));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

/**
 * 3D About Us section inspired by offforum.com/about, locked strictly to MIVAAN's
 * website theme palette (white/obsidian surfaces + crimson #E30613 accents).
 * Features a 7-card 3D spatial diagonal ribbon scrubbed by scroll + counter-zoom,
 * asymmetric editorial blocks with inverted row links, and a scroll-parallax visual.
 */
export function AboutShowcase3D({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const sectionRef = useRef<HTMLElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const ribbonStageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const metaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const parallaxWrapRef = useRef<HTMLDivElement | null>(null);
  const parallaxImgRef = useRef<HTMLImageElement | null>(null);

  const animStateRef = useRef({
    idle: 0,
    scrollW: 0,
    direction: 1,
    pointerX: 0,
    pointerY: 0,
    inView: true,
    paused: false,
  });

  const [focusedIndex, setFocusedIndex] = useState(3);
  const focusedIndexRef = useRef(3);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = ribbonStageRef.current;
    if (!section || !stage) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = motionMq.matches;

    const io = new IntersectionObserver(
      ([entry]) => {
        animStateRef.current.inView = entry.isIntersecting;
      },
      { rootMargin: "250px 0px" },
    );
    io.observe(section);

    const layoutRibbon = () => {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      if (stageW <= 0 || stageH <= 0) return;

      const { idle, scrollW, pointerX, pointerY } = animStateRef.current;
      const count = RIBBON_CARDS.length;
      const cardBaseRatio = 1 / 3;

      const items = RIBBON_CARDS.map((_, i) => {
        const base = (i + 0.5) / count;
        const raw = base + (6 / 7) * (idle + scrollW);
        const p = ((raw % 1) + 1) % 1;
        const w = bellWeight(p);
        return { i, p, w };
      });

      items.sort((a, b) => a.p - b.p);
      const sumW = items.reduce((acc, item) => acc + item.w, 0) || 1;

      let cumShare = 0;
      let peakIdx = 0;
      let peakW = -1;

      for (const item of items) {
        const { i, p, w } = item;
        if (w > peakW) {
          peakW = w;
          peakIdx = i;
        }

        const share = w / sumW;
        const scale = share / cardBaseRatio;
        const x = cumShare * stageW;
        const y = -cumShare * stageH + ((share * stageW * 1.25) / 3) * cumShare;

        // 3D spatial depth & perspective angle along the arc
        const z = (w - 0.32) * 110;
        const rotY = (0.5 - p) * 26 + pointerX * 5.5;
        const rotX = (p - 0.5) * -8 + pointerY * 3.5;

        const cardEl = cardRefs.current[i];
        const innerEl = innerRefs.current[i];
        const metaEl = metaRefs.current[i];

        if (cardEl) {
          cardEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          cardEl.style.zIndex = String(10 + Math.round(w * 45));
        }
        if (innerEl) {
          innerEl.style.transform = "scale(1)";
        }
        if (metaEl) {
          const metaAlpha = Math.max(0, Math.min(1, (w - 0.52) * 2.2));
          metaEl.style.opacity = metaAlpha.toFixed(3);
        }

        cumShare += share;
      }

      if (peakIdx !== focusedIndexRef.current) {
        focusedIndexRef.current = peakIdx;
        setFocusedIndex(peakIdx);
      }
    };

    layoutRibbon();

    if (reduced) {
      window.addEventListener("resize", layoutRibbon, { passive: true });
      return () => {
        window.removeEventListener("resize", layoutRibbon);
        io.disconnect();
      };
    }

    let cancelled = false;
    let cleanupGsap: (() => void) | null = null;
    let tickerFn: (() => void) | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          // Drop-in "About" title badge matching offforum.com/about
          if (badgeRef.current) {
            gsap.fromTo(
              badgeRef.current,
              { yPercent: -100, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.8,
                ease: "power3.inOut",
                scrollTrigger: {
                  trigger: section,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          }

          // ScrollTrigger scrub driving the 7-card 3D diagonal ribbon
          ScrollTrigger.create({
            trigger: section,
            endTrigger: stage,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              animStateRef.current.scrollW = self.progress * 1.15;
              if (self.direction !== 0) {
                animStateRef.current.direction = self.direction;
              }
              layoutRibbon();
            },
          });

          // Editorial feature image scroll parallax (scale 1.09 + yPercent scrub)
          if (parallaxWrapRef.current && parallaxImgRef.current) {
            gsap.fromTo(
              parallaxImgRef.current,
              { scale: 1.09, yPercent: -4 },
              {
                scale: 1.09,
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: parallaxWrapRef.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          // Subtle continuous idle drift synchronized with last scroll direction
          tickerFn = () => {
            const st = animStateRef.current;
            if (!st.inView || st.paused) return;
            st.idle += 0.00052 * st.direction;
            layoutRibbon();
          };
          gsap.ticker.add(tickerFn);
        }, section);

        cleanupGsap = () => {
          if (tickerFn) gsap.ticker.remove(tickerFn);
          ctx.revert();
        };
      },
    );

    window.addEventListener("resize", layoutRibbon, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", layoutRibbon);
      io.disconnect();
      cleanupGsap?.();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    animStateRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    animStateRef.current.pointerY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    animStateRef.current.pointerX = 0;
    animStateRef.current.pointerY = 0;
    animStateRef.current.paused = false;
  };

  const activeCard = RIBBON_CARDS[focusedIndex] ?? RIBBON_CARDS[3];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip bg-white py-16 text-[#0A0A0A] transition-colors duration-300 dark:bg-[#050507] dark:text-white md:py-24"
    >
      {/* Subtle Theme-Locked Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(227,6,19,0.08),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(227,6,19,0.18),transparent_68%)]"
      />

      <div className="page-shell relative z-10">
        {/* 1. OFFFORUM-style Drop-In Architectural "About" Badge */}
        <div className="overflow-hidden">
          <div
            ref={badgeRef}
            className="inline-flex items-center gap-3 bg-[#0A0A0A] px-5 py-3 text-white dark:bg-[#E30613] sm:px-7 sm:py-4"
          >
            <span className="font-display text-3xl font-black uppercase leading-none tracking-[-0.03em] sm:text-5xl md:text-6xl">
              About
            </span>
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[#E30613] dark:bg-white"
            />
          </div>
        </div>

        {/* 2. Monumental Headline + Overlapping 3D On-Scroll Spatial Image Ribbon */}
        <div className="mt-10 md:mt-16">
          <Heading className="font-display relative z-10 max-w-4xl text-[clamp(2.25rem,5.6vw,5.4rem)] leading-[0.94] tracking-[-0.03em] text-[#0A0A0A] text-balance dark:text-white">
            A growth studio uniting strategy, <span className="text-[#E30613]">3D craft</span>, and
            performance media.
          </Heading>

          {/* 3D Spatial Diagonal Image Ribbon (pulled cleanly up behind headline bottom) */}
          <div
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerEnter={() => {
              animStateRef.current.paused = true;
            }}
            className="relative z-0 mt-6 sm:-mt-4 md:-mt-10 lg:-mt-20 xl:-mt-28"
          >
            <div
              ref={ribbonStageRef}
              className="relative aspect-[11/10] w-full sm:aspect-[16/11] lg:aspect-[11/9]"
              style={{
                perspective: "1450px",
                transformStyle: "preserve-3d",
              }}
            >
              {RIBBON_CARDS.map((card, idx) => (
                <div
                  key={card.num}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="group absolute bottom-0 left-0 aspect-[3/4.2] w-4/12 origin-bottom-left overflow-hidden rounded-xl border border-black/15 bg-[#FAFAFA] shadow-[0_26px_65px_-26px_rgba(10,10,10,0.28)] will-change-transform dark:border-white/15 dark:bg-[#0D0D10] dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)]"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    ref={(el) => {
                      innerRefs.current[idx] = el;
                    }}
                    className="relative h-full w-full origin-top will-change-transform"
                  >
                    <img
                      src={card.image}
                      alt={`${card.label} mobile portfolio showcase`}
                      width={300}
                      height={649}
                      loading="eager"
                      decoding="async"
                      className="block h-auto w-full"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/15 to-transparent"
                    />
                  </div>

                  {/* Theme Crimson Accent Hairline & Focused Card Badge */}
                  <div
                    ref={(el) => {
                      metaRefs.current[idx] = el;
                    }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 p-3 text-white transition-opacity sm:p-5"
                  >
                    <div className="mb-2 h-[2px] w-8 bg-[#E30613]" />
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-sm uppercase tracking-tight sm:text-xl">
                        {card.label}
                      </span>
                      <span className="text-[10px] font-bold tracking-[0.2em] text-[#F9232F] sm:text-xs">
                        {card.num}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Center Card Caption Strip */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4 text-xs dark:border-white/10 sm:text-sm">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E30613] px-2 text-[10px] font-bold text-white">
                  {activeCard.num}
                </span>
                <span className="font-semibold text-[#0A0A0A] dark:text-white">
                  {activeCard.label}
                </span>
                <span className="hidden text-neutral-500 dark:text-[#B3B3B3] sm:inline">
                  — {activeCard.caption}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-500 dark:text-[#B3B3B3]">
                Scroll to shift 3D depth
              </span>
            </div>
          </div>
        </div>

        {/* 3. Right-Aligned Asymmetric Editorial Statement & Pillar Rows (offforum.com/about) */}
        <div className="mt-20 md:mt-28 md:ml-auto md:w-5/6 xl:w-7/12">
          <h2 className="font-display text-[clamp(1.85rem,3.8vw,3.9rem)] uppercase leading-[0.95] tracking-[-0.025em] text-[#0A0A0A] text-balance dark:text-white">
            Where ambitious brands meet <span className="text-[#E30613]">clarity</span> and
            measurable growth.
          </h2>

          <div className="mt-14 space-y-16 md:mt-20 md:space-y-20">
            {ABOUT_PILLARS.map((pillar) => (
              <div key={pillar.title} className="flex flex-col gap-6 md:flex-row md:gap-8">
                <h3 className="shrink-0 text-xs font-bold uppercase tracking-[0.24em] text-[#E30613] md:w-3/12">
                  {pillar.title}
                </h3>

                <div className="flex-1 space-y-6">
                  <div className="space-y-4 text-base font-medium leading-relaxed text-neutral-700 dark:text-[#D8D8D8] sm:text-lg">
                    {pillar.paragraphs.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>

                  {/* Inverted-Hover ItemLink Rows matching offforum.com/about */}
                  <div className="pt-2">
                    {pillar.links.map((item) => (
                      <SiteLink
                        key={item.label}
                        href={item.href}
                        className="group relative flex w-full items-center justify-between border-t border-black/15 py-4 text-left text-base font-semibold text-[#0A0A0A] transition-colors duration-200 hover:border-transparent hover:text-white dark:border-white/15 dark:text-white sm:text-lg"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-x-3 -inset-y-px -z-10 rounded-md bg-[#0A0A0A] opacity-0 transition-opacity duration-200 group-hover:opacity-100 dark:bg-[#E30613]"
                        />
                        <span>{item.label}</span>
                        <span className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] opacity-65 transition-opacity group-hover:opacity-100">
                          <span className="hidden sm:inline">{item.meta}</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden
                          />
                        </span>
                      </SiteLink>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

    
      </div>
    </section>
  );
}
