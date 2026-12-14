import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteLink } from "@/components/site/chrome";

interface ShowcaseCard {
  num: string;
  label: string;
  caption: string;
  image: string;
  alt: string;
  width: number;
  height: number;
}

const RIBBON_CARDS: ShowcaseCard[] = [
  {
    num: "01",
    label: "Creative Assembly",
    caption: "Live exhibition hall where design leaders connect in motion.",
    image: "/assets/offforum-about/01-forum-venue.webp",
    alt: "OFFF Montreal creative festival hall with projected typography",
    width: 1200,
    height: 675,
  },
  {
    num: "02",
    label: "Typography Workshop",
    caption: "Hands-on brand craft sessions dissecting identity and form.",
    image: "/assets/offforum-about/02-forum-workshop.webp",
    alt: "Designer presenting typography slide to workshop tables",
    width: 1200,
    height: 800,
  },
  {
    num: "03",
    label: "Editorial Lens",
    caption: "Unfiltered close-up direction with bold crimson highlights.",
    image: "/assets/offforum-about/03-about-hero.webp",
    alt: "Close-up editorial portrait wearing crimson lenses under studio lighting",
    width: 1200,
    height: 797,
  },
  {
    num: "04",
    label: "Storefront Type",
    caption: "Architectural lettering spanning street-level glass installations.",
    image: "/assets/offforum-about/04-forum-window.webp",
    alt: "Architectural glass storefront featuring large FORUM typography",
    width: 1200,
    height: 960,
  },
  {
    num: "05",
    label: "Rooftop Sessions",
    caption: "Open-air soundscapes uniting visual artists after hours.",
    image: "/assets/offforum-about/05-forum-dj.webp",
    alt: "Rooftop DJ performing on Pioneer decks at sunset",
    width: 1200,
    height: 800,
  },
  {
    num: "06",
    label: "Keynote Stage",
    caption: "International studios sharing craft, systems, and direction.",
    image: "/assets/offforum-about/06-forum-stage.webp",
    alt: "Speakers on stage beside giant projected studio lineup typography",
    width: 1200,
    height: 800,
  },
  {
    num: "07",
    label: "Material Craft",
    caption: "Tactile engraved acrylic detailing meets editorial utility.",
    image: "/assets/offforum-about/07-forum-menu.webp",
    alt: "Clear engraved acrylic menu leaning beside warm wood paneling",
    width: 1200,
    height: 1800,
  },
];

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

/**
 * Symmetric bell-curve weight matching the offforum.com/about diagonal ribbon ease
 * so cards swell prominently in the center and taper into crisp slivers at both ends.
 */
function bellWeight(p: number): number {
  const s = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
  return Math.max(0.055, Math.pow(s, 1.85));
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

  const animStateRef = useRef({
    idle: 0,
    scrollW: 0,
    prevScrollP: 0,
    direction: 1,
    inView: true,
  });

  const bellEaseRef = useRef<(t: number) => number>(bellWeight);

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

      const { idle, scrollW } = animStateRef.current;
      const count = RIBBON_CARDS.length;
      const cardBaseRatio = 5 / 12;
      const easeFn = bellEaseRef.current;

      const items = RIBBON_CARDS.map((_, i) => {
        const base = (i + 0.5) / count;
        const raw = base + ((count - 1) / count) * (idle + scrollW);
        const p = ((raw % 1) + 1) % 1;
        const w = Math.max(0, easeFn(p));
        return { i, p, w };
      });

      items.sort((a, b) => a.p - b.p);
      const sumW = items.reduce((acc, item) => acc + item.w, 0) || 1;

      let cumShare = 0;
      let peakIdx = 0;
      let peakW = -1;

      for (const item of items) {
        const { i, w } = item;
        if (w > peakW) {
          peakW = w;
          peakIdx = i;
        }

        const share = w / sumW;
        const scale = share / cardBaseRatio;
        const x = cumShare * stageW;
        // aspect-4/5 => height = width * 1.25; step diagonally bottom-left to top-right
        const cardH = share * stageW * 1.25;
        const y = -cumShare * stageH + (cardH / 3) * cumShare;

        const cardEl = cardRefs.current[i];
        const innerEl = innerRefs.current[i];

        if (cardEl) {
          cardEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
          cardEl.style.opacity = scale < 0.002 ? "0" : "1";
        }
        if (innerEl) {
          // Inverse optical counter-zoom matching offforum.com/about
          const innerScale = 1 + (1 - scale) * 0.7;
          innerEl.style.transform = `scale(${innerScale.toFixed(5)})`;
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

    void Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/CustomEase"),
    ]).then(([gsapModule, stModule, ceModule]) => {
      if (cancelled) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = stModule.ScrollTrigger;
      const CustomEase = ceModule.CustomEase;
      gsap.registerPlugin(ScrollTrigger, CustomEase);

      bellEaseRef.current = CustomEase.create(
        "aboutRibbonBell",
        "M0,0 C0.5,0.4 0.4,1 0.5,1 0.6,1 0.5,0.4 1,0",
      );
      layoutRibbon();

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

        // ScrollTrigger scrub driving forward & reverse diagonal chain
        ScrollTrigger.create({
          trigger: section,
          endTrigger: stage,
          start: headingLevel === "h1" ? "top top" : "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const st = animStateRef.current;
            const delta = self.progress - st.prevScrollP;
            if (delta > 0.0001) {
              st.direction = 1;
            } else if (delta < -0.0001) {
              st.direction = -1;
            }
            st.prevScrollP = self.progress;
            st.scrollW = self.progress;
            layoutRibbon();
          },
        });

        // Continuous ambient drift matching last scroll direction (+1 forward / -1 reverse)
        tickerFn = () => {
          const st = animStateRef.current;
          if (!st.inView) return;
          st.idle += 0.00085 * st.direction;
          layoutRibbon();
        };
        gsap.ticker.add(tickerFn);
      }, section);

      cleanupGsap = () => {
        if (tickerFn) gsap.ticker.remove(tickerFn);
        ctx.revert();
      };
    });

    window.addEventListener("resize", layoutRibbon, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", layoutRibbon);
      io.disconnect();
      cleanupGsap?.();
    };
  }, [headingLevel]);

  const activeCard = RIBBON_CARDS[focusedIndex] ?? RIBBON_CARDS[3];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip bg-white py-16 text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white md:py-24"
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

          {/* Diagonal Edge-to-Edge Scroll Image Chain matching offforum.com/about */}
          <div className="relative z-0 mt-6 sm:-mt-8 md:-mt-16 lg:-mt-28 xl:-mt-36">
            <div
              ref={ribbonStageRef}
              className="relative aspect-[11/10] w-full"
            >
              {RIBBON_CARDS.map((card, idx) => (
                <div
                  key={card.num}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="absolute bottom-0 left-0 aspect-[4/5] w-5/12 origin-bottom-left overflow-hidden bg-[#FAFAFA] will-change-transform dark:bg-[#0D0D10]"
                >
                  <div
                    ref={(el) => {
                      innerRefs.current[idx] = el;
                    }}
                    className="relative h-full w-full origin-center will-change-transform"
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      width={card.width}
                      height={card.height}
                      loading={headingLevel === "h1" ? "eager" : "lazy"}
                      decoding="async"
                      className="block h-full w-full object-cover"
                    />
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
