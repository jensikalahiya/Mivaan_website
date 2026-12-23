

import { ArrowRight, Play, MapPin, Zap, Monitor, BarChart3, Layers } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LegacyFrameJourney, openingGlobeScale, openingGlobeCenterY } from "./LegacyFrameJourney";
import { LegacyEarth } from "./LegacyEarth";

const services = [
  [Zap, "Brand Strategy", "Position. Differentiate. Grow."],
  [Monitor, "Website Development", "Modern. Fast. Scalable."],
  [BarChart3, "Digital Marketing", "Reach. Engage. Convert."],
  [Layers, "Design & Creative", "Ideas that get noticed."],
] as const;

interface StoryBeat {
  code: string;
  title: string;
  body: string;
  align: "left" | "right";
  start: number;
  end: number;
}

const STORY_BEATS: StoryBeat[] = [
  {
    code: "01 // The problem",
    title: "Customers can't choose you if they can't find you.",
    body: "Most ambitious businesses do great work, yet stay invisible behind slow sites, weak positioning, and scattered ads.",
    align: "left",
    start: 0.405,
    end: 0.57,
  },
  {
    code: "02 // Step 1 · Get found",
    title: "We build digital experiences that convert.",
    body: "Fast, conversion-engineered websites and landing pages crafted to show up first and turn visitors into qualified inquiries.",
    align: "right",
    start: 0.58,
    end: 0.66,
  },
  {
    code: "03 // Step 2 · Get seen",
    title: "We put your brand in front of real buyers.",
    body: "Targeted Meta & Google campaigns paired with scroll-stopping creative, delivered directly to the audiences ready to buy.",
    align: "left",
    start: 0.725,
    end: 0.77,
  },
  {
    code: "04 // Step 3 · Scale up",
    title: "Then your growth compounds on repeat.",
    body: "Sharp funnel architecture, creative testing, and transparent reporting keep leads flowing while you run your business.",
    align: "right",
    start: 0.775,
    end: 0.825,
  },
];

export function HeroScrollFilm({ onContact }: { onContact: () => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);



  const heroBackdropRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);

  const manifestoWrapRef = useRef<HTMLDivElement | null>(null);

  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const filmScrimRef = useRef<HTMLDivElement | null>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeBeatRef = useRef(-1);

  const guideProgress = useRef(0);
  const [journeyActive, setJourneyActive] = useState(true);
  const [globeActive, setGlobeActive] = useState(true);
  const [heroInteractive, setHeroInteractive] = useState(true);

  const [activeBeat, setActiveBeat] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const container = sectionRef.current;

    if (!container) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionMq.matches);
    if (motionMq.matches) return;

    let cancelled = false;

    let cleanupGsap: (() => void) | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const intro = heroCopyRef.current!;
          const tl = gsap.timeline({
            onUpdate: () => {
              const p = tl.progress();
              guideProgress.current = p;
              intro.dataset.filmHandoff = p >= .30 ? "complete" : "intro";
            },

            scrollTrigger: {
              trigger: container,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.35,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;


                setJourneyActive(p < 1);
                setGlobeActive(p < .30);
                const stillInteractive = p < 0.05;
                setHeroInteractive((prev) => {
                  if (prev && !stillInteractive) {
                    const activeEl = document.activeElement as HTMLElement | null;
                    if (activeEl && heroCopyRef.current?.contains(activeEl)) {
                      activeEl.blur();
                    }
                  }
                  return prev === stillInteractive ? prev : stillInteractive;
                });

                let beatIdx = -1;
                for (let i = 0; i < STORY_BEATS.length; i++) {
                  if (p >= STORY_BEATS[i].start && p <= STORY_BEATS[i].end) {
                    beatIdx = i;
                    break;
                  }
                }
                if (beatIdx !== activeBeatRef.current) {
                  activeBeatRef.current = beatIdx;
                  setActiveBeat(beatIdx);
                }
              },
            },
          });

          // 1. Scroll cue fades early once user begins scrolling (0.005 -> 0.035)
          tl.fromTo(
            scrollCueRef.current,
            { opacity: 1, y: 0 },
            { opacity: 0, y: 12, ease: "power2.out", duration: 0.03 },
            0.005,
          );

          // Keep the mascot seated as the Earth grows into the cover-sized film.
          tl.to(".studio-message, .studio-location, .studio-services", {
            autoAlpha: 0, y: -130, duration: 0.055, ease: "power1.out",
          }, 0.005);

          // Align the live globe with the first film frame's circle, rather
          // than guessing a desktop-only zoom.
          // offset* measurements are unaffected by the animated transforms.
          const layout = intro.querySelector<HTMLElement>(".studio-layout")!;
          const art = layout.querySelector<HTMLElement>(".studio-art")!;
          const earth = art.querySelector<HTMLElement>(".studio-earth")!;
          const earthCenterX = () => layout.offsetLeft + art.offsetLeft + earth.offsetLeft + earth.offsetWidth / 2;
          const earthCenterY = () => layout.offsetTop + art.offsetTop + earth.offsetTop + earth.offsetHeight / 2;
          const filmScale = () => openingGlobeScale(intro.clientWidth, intro.clientHeight);
          const filmDiameter = () => 940 * filmScale();
          const filmCenterX = () => intro.clientWidth / 2;
          const filmCenterY = () => openingGlobeCenterY(intro.clientHeight);

          tl.to(".studio-rider, .studio-seat-shadow", {
            autoAlpha: 0, y: -18, duration: 0.052, ease: "power1.inOut",
          }, 0.09);
          tl.to(art, { "--studio-halo": 0, duration: 0.065, ease: "power1.inOut" }, 0.1);
          tl.to(intro, { "--studio-ribbons": 0, duration: 0.11, ease: "power1.inOut" }, 0.105);
          // Keep the independent globe visible through the approach; the
          // entire intro dissolves into the credited archive at the handoff.
          tl.fromTo(art, { x: 0, y: 0, scale: 1, transformOrigin: () => `${earth.offsetLeft + earth.offsetWidth / 2}px ${earth.offsetTop + earth.offsetHeight / 2}px` }, {
            x: () => filmCenterX() - earthCenterX(),
            y: () => filmCenterY() - earthCenterY(),
            scale: () => filmDiameter() / Math.max(1, earth.offsetWidth),
            duration: 0.16, ease: "power2.inOut",
          }, 0.11);

          const guide = container.querySelector<HTMLElement>(".flight-guide");
          if (guide) {
          const small = () => intro.clientWidth <= 950 || intro.clientHeight >= intro.clientWidth;
          const size = () => Math.min(intro.clientWidth * 0.31, intro.clientHeight * 0.245);
          const side = (right: boolean) => () => intro.clientWidth * (right ? 0.83 : 0.17);
          const altitude = () => intro.clientHeight * (small() ? 0.73 : 0.53);
          tl.fromTo(guide, {
            xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.58,
            x: () => intro.clientWidth * 0.72,
            y: () => intro.clientHeight * 0.37,
            width: size,
          }, {
            autoAlpha: 1, scale: 1, x: side(true), y: altitude,
            duration: 0.065, ease: "power2.out",
          }, 0.184);
          for (const [start, right] of [[0.46, false], [0.615, true], [0.765, false]] as const) {
            tl.to(guide, { x: side(right), duration: 0.05, ease: "power1.inOut" }, start);
            tl.to(guide, { y: () => intro.clientHeight * (small() ? 0.6 : 0.29), duration: 0.025, yoyo: true, repeat: 1 }, start);
          }
          tl.to(guide, { y: () => intro.clientHeight * 0.42, scale: 0.3, autoAlpha: 0, duration: 0.06 }, 0.875);
          }
          tl.to(intro, { autoAlpha: 0, duration: 0.045, ease: "power1.inOut" }, 0.255);

          // Move only the copy until the pinned illustration takes over.
          tl.fromTo(manifestoWrapRef.current,
            { autoAlpha: 0, y: 110 },
            { autoAlpha: 1, y: 0, duration: 0.04, ease: "power1.out" }, 0.045);
          tl.to(manifestoWrapRef.current,
            { autoAlpha: 0, y: -130, duration: 0.042, ease: "power1.in" }, 0.108);
          tl.fromTo(
            heroBackdropRef.current,
            { opacity: 1 },
            { opacity: 0, ease: "power2.inOut", duration: 0.045 },
            0.225,
          );

          // 6. Subtle gradient scrim beneath film captions during frames (0.31 -> 0.94)
          tl.fromTo(
            filmScrimRef.current,
            { opacity: 0 },
            { opacity: 1, ease: "power1.out", duration: 0.045 },
            0.56,
          );

          // 7. Four alternating story captions synchronized to the 4 film chapters
          STORY_BEATS.forEach((beat, idx) => {
            const el = beatRefs.current[idx];
            if (!el) return;
            const fadeInDur = Math.min(0.035, (beat.end - beat.start) * 0.25);
            const fadeOutDur = fadeInDur;
            tl.fromTo(
              el,
              { autoAlpha: 0, y: 26 },
              { autoAlpha: 1, y: 0, ease: "power2.out", duration: fadeInDur },
              beat.start,
            );
            tl.to(
              el,
              { autoAlpha: 0, y: -20, ease: "power2.in", duration: fadeOutDur },
              beat.end - fadeOutDur,
            );
          });

          // 8. Reveal the underlying growth section during the white glow,
          // rather than pinning a blank viewport until the timeline ends.
          // Clear the caption scrim when the call screen appears and keep the
          // final white zoom free from dark gradients.
          tl.to(filmScrimRef.current, { opacity: 0, duration: 0.025, ease: "power1.inOut" }, 0.81);
          tl.fromTo(
            stageRef.current,
            { autoAlpha: 1 },
            { autoAlpha: 0, ease: "power1.inOut", duration: 0.030 },
            0.928,
          );
          // Keep normalized scroll timing for every earlier story beat.
          tl.set(stageRef.current, { autoAlpha: 0 }, 1);
        }, container);

        cleanupGsap = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;


      cleanupGsap?.();
    };
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="MIVAAN Digital Solutions Hero & Story Film"
      className={`relative ${reducedMotion ? "h-auto" : "film-active h-[760svh] lg:h-[900svh]"
        }`}
    >
      <div ref={stageRef}
        className={
          reducedMotion
            ? "relative min-h-[100svh] w-full overflow-hidden"
            : "sticky top-0 h-[100svh] w-full overflow-hidden"
        }
      >
        {/* Original scroll-scrubbed image sequence, retained at source quality. */}
        {!reducedMotion && <div className="pointer-events-none absolute inset-0 z-[1]">
          <LegacyFrameJourney progress={guideProgress} active={journeyActive} />
        </div>}
        {/* Subtle Gradient Scrim for Film Beat Legibility */}
        <div
          ref={filmScrimRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(180deg,transparent_0%,transparent_44%,rgba(5,5,7,0.10)_62%,rgba(5,5,7,0.54)_100%)]"
        />

        {/* LAYER B1: Theme-Aware Hero Backdrop (dissolves cleanly as Earth reaches center) */}
        <div
          ref={heroBackdropRef}
          aria-hidden="true"
          style={{ willChange: "opacity" }}
          className="pointer-events-none absolute inset-0 z-[3] bg-white transition-colors duration-300 dark:bg-[#050507]"
        >
          <div
            className="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
              backgroundSize: "20% 100%",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_50%,rgba(227,6,19,0.08),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_72%_50%,rgba(227,6,19,0.18),transparent_58%)]" />
        </div>

        <div ref={heroCopyRef} className="studio-intro" inert={!heroInteractive}>
          <div className="studio-layout">
            <div className="studio-message">
              <p className="studio-kicker">Independent minds. Extraordinary impact.</p>
              <h1>Small Business.<br />Big Main Character<br />
                <span>Energy.
                  <svg aria-hidden="true" viewBox="0 0 300 27" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="M4 18 Q150 -8 296 18" /></svg>
                </span>
              </h1>
              <p className="studio-description">We build brands, websites and marketing<br /> that make people stop. And choose you.</p>
              <div className="studio-actions">
                <button type="button" onClick={onContact}>Make Your Next Big Move <ArrowRight /></button>
                <a href="#work"><Play /> Watch Our Work</a>
              </div>
            </div>
            <p className="studio-location"><MapPin /> Surat, India · Working everywhere</p>
            <div className="studio-art">
              <LegacyEarth progress={guideProgress} active={globeActive} reducedMotion={reducedMotion} />
              <span className="studio-seat-shadow" aria-hidden="true" />
              <div className="studio-rider" role="img" aria-label="MIVAAN mascot sitting on Earth with a laptop">
                <img src="/images/mivaan-seated.png" alt="" />
              </div>
            </div>
          </div>
          <div className="studio-services">
            {services.map(([Icon, title, description]) => (
              <a key={title} href="#services">
                <Icon aria-hidden="true" />
                <span><strong>{title}</strong>{description}</span>
              </a>
            ))}
          </div>
        </div>
        <span className="studio-earth-credit">Google Earth</span>

        {/* LAYER E: Manifesto Revealed as Headline Is Pushed Off, Then Fades as Earth Merges */}
        <div
          ref={manifestoWrapRef}
          style={{ opacity: 0, willChange: "transform, opacity" }}
          className="studio-manifesto pointer-events-none absolute z-50 flex flex-col justify-center"
        >
          <div className="w-full">
            <p className="studio-kicker">Our philosophy</p>
            <h2 className="studio-heading">Manifesto<span>.</span></h2>

            <div className="mt-4 flex flex-col space-y-4">
              <div className="studio-card space-y-4 rounded-2xl border border-black/10 bg-white/80 p-6 backdrop-blur-sm dark:border-white/10 dark:bg-black/50 sm:p-8">
                <p className="border-l-2 border-[#E30613] pl-5 text-lg italic leading-relaxed text-[#0A0A0A] dark:text-white sm:pl-6 sm:text-xl md:text-2xl">
                  We don&apos;t do advertising. We identify a goal, sort through
                  the possibilities and find ways. With heart and mind, we see the
                  people behind the audience, form messages and pour them into
                  stories and experiences.
                </p>
                <p className="pl-5 text-base italic leading-relaxed text-neutral-600 dark:text-white/60 sm:pl-6 sm:text-lg md:text-xl">
                  Strategy, creative direction, performance media, and web systems —
                  engineered under one roof to compound trust.
                </p>
              </div>

              <div className="hidden items-center space-x-3 text-xs font-bold uppercase tracking-[0.22em] text-[#0A0A0A]/70 dark:text-white/70 lg:flex">
                <span>Keep scrolling to zoom in</span>
                <span className="flex h-7 w-4 justify-center border border-black/25 p-1 dark:border-white/25">
                  <span className="h-1.5 w-1 bg-[#E30613] animate-scroll-dot" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        {!reducedMotion && (
          <div
            ref={scrollCueRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center space-y-2 sm:bottom-24"
          >
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#0A0A0A]/75 dark:text-white/75">
              Scroll
            </span>
            <span className="h-5 w-px bg-gradient-to-b from-[#E30613] to-transparent" />
          </div>
        )}

        {/* LAYER F: 4 Alternating Story Captions Over the Scrubbed Frames */}
        {!reducedMotion &&
          STORY_BEATS.map((beat, idx) => (
            <div
              key={beat.code}
              ref={(el) => {
                beatRefs.current[idx] = el;
              }}
              style={{
                opacity: 0,
                visibility: "hidden",
                willChange: "transform, opacity",
              }}
              className={`${idx === STORY_BEATS.length - 1 ? "film-final-caption" : ""} pointer-events-none absolute z-20 max-w-[520px] transform-gpu text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.65)] ${beat.align === "right"
                  ? "inset-x-5 top-24 text-left lg:inset-x-auto lg:bottom-24 lg:right-[clamp(48px,6vw,96px)] lg:top-auto lg:text-right"
                  : "inset-x-5 top-24 text-left lg:bottom-24 lg:left-[clamp(24px,5vw,72px)] lg:right-auto lg:top-auto"
                }`}
            >
              <span className="block text-xs font-bold uppercase tracking-[0.22em] text-[#F9232F]">
                {beat.code}
              </span>
              <h2 className="font-display mt-2.5 film-type-1-75rem leading-[1.03] text-white text-balance">
                {beat.title}
              </h2>
              <p
                className={`mt-3 max-w-[420px] text-sm leading-relaxed text-white/90 sm:text-base ${beat.align === "right" ? "lg:ml-auto" : ""
                  }`}
              >
                {beat.body}
              </p>
            </div>
          ))}

        {/* Right-Side 4-Chapter Progress Bars */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-[clamp(16px,2.4vw,34px)] top-1/2 z-20 hidden -translate-y-1/2 flex-col space-y-2.5 transition-opacity duration-300 lg:flex ${activeBeat >= 0 ? "opacity-100" : "opacity-0"
              }`}
          >
            {STORY_BEATS.map((beat, idx) => (
              <span
                key={beat.code}
                className={`w-[3px] rounded-full transition-all duration-300 ${activeBeat === idx ? "h-11 bg-[#E30613]" : "h-6 bg-white/35"
                  }`}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
}



