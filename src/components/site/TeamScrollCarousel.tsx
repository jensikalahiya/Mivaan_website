import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "arjun",
    name: "Arjun Mehta",
    role: "Founder & Growth Partner",
    image: "/assets/team/member-1.jpg",
  },
  {
    id: "riya",
    name: "Riya Kapoor",
    role: "Creative Director",
    image: "/assets/team/member-2.jpg",
  },
  {
    id: "kabir",
    name: "Kabir Sharma",
    role: "Head of 3D & Web Engineering",
    image: "/assets/team/member-3.jpg",
  },
  {
    id: "neha",
    name: "Neha Patel",
    role: "Head of Client Success",
    image: "/assets/team/member-4.jpg",
  },
  {
    id: "devansh",
    name: "Devansh Joshi",
    role: "Performance Media Lead",
    image: "/assets/team/member-5.jpg",
  },
  {
    id: "ananya",
    name: "Ananya Desai",
    role: "Head of Content & Social",
    image: "/assets/team/member-6.jpg",
  },
  {
    id: "vikram",
    name: "Vikram Verma",
    role: "SEO & Conversion Architect",
    image: "/assets/team/member-7.jpg",
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Horizontal team carousel matching the clean portrait card layout,
 * featuring simultaneous auto-play glide and vertical scroll-scrubbed horizontal
 * translation that advances smoothly until the last team member is reached.
 */
export function TeamScrollCarousel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    inView: false,
    hovered: false,
    dragging: false,
    scrollP: 0,
    autoOffset: 0,
    manualOffset: 0,
    renderedP: 0,
    activeIdx: 0,
    maxShift: 0,
    dragStartX: 0,
    dragStartOffset: 0,
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const syncPlaying = useCallback((next: boolean) => {
    isPlayingRef.current = next;
    setIsPlaying(next);
  }, []);

  const updateTrackMetrics = useCallback(() => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;
    stateRef.current.maxShift = Math.max(0, track.scrollWidth - vp.clientWidth);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!section || !vp || !track) return;

    updateTrackMetrics();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.inView = entry.isIntersecting;
      },
      { threshold: 0.15 },
    );
    io.observe(section);

    const ro = new ResizeObserver(() => {
      updateTrackMetrics();
    });
    ro.observe(vp);
    ro.observe(track);

    const applyTransform = (p: number) => {
      const shift = -p * stateRef.current.maxShift;
      track.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`;
      }

      const count = TEAM_MEMBERS.length;
      const idx = Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
      if (idx !== stateRef.current.activeIdx) {
        stateRef.current.activeIdx = idx;
        setActiveIndex(idx);
      }

      const reachedEnd = p >= 0.992;
      setAtEnd((prev) => (prev !== reachedEnd ? reachedEnd : prev));
    };

    if (reduced) {
      applyTransform(0);
      return () => {
        io.disconnect();
        ro.disconnect();
      };
    }

    let cancelled = false;
    let cleanupGsap: (() => void) | null = null;
    let lastTime = performance.now();

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;

        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: section,
            start: () => (isDesktop() ? "top top" : "top 85%"),
            end: () => (isDesktop() ? "bottom bottom" : "bottom 20%"),
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const st = stateRef.current;
              st.scrollP = self.progress;
              if (self.direction < 0) {
                // Allow scrolling back up to cleanly glide left again
                st.autoOffset = Math.min(st.autoOffset, self.progress * 0.25);
                st.manualOffset *= 0.88;
              }
            },
          });

          const tick = () => {
            const now = performance.now();
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
            lastTime = now;

            const st = stateRef.current;

            if (st.inView && isPlayingRef.current && !st.hovered && !st.dragging) {
              const rawCurrent = clamp01(
                st.scrollP + st.autoOffset * (1 - st.scrollP) + st.manualOffset,
              );
              if (rawCurrent < 1) {
                // Smooth ~18s traverse across the full team lineup, stopping at last member
                st.autoOffset = Math.min(1, st.autoOffset + dt * 0.055);
              }
            }

            const targetP = clamp01(
              st.scrollP + st.autoOffset * (1 - st.scrollP) + st.manualOffset,
            );
            const ease = st.dragging ? 0.35 : 0.12;
            st.renderedP += (targetP - st.renderedP) * ease;
            if (Math.abs(targetP - st.renderedP) < 0.0004) {
              st.renderedP = targetP;
            }
            applyTransform(st.renderedP);
          };

          gsap.ticker.add(tick);
          cleanupGsap = () => {
            gsap.ticker.remove(tick);
            ctx.revert();
          };
        }, section);
      },
    );

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      cleanupGsap?.();
    };
  }, [updateTrackMetrics]);

  const stepCarousel = (deltaCards: number) => {
    const st = stateRef.current;
    const step = 1 / Math.max(1, TEAM_MEMBERS.length - 1);
    const current = clamp01(st.scrollP + st.autoOffset * (1 - st.scrollP) + st.manualOffset);
    const next = clamp01(current + deltaCards * step);
    st.manualOffset = next - clamp01(st.scrollP + st.autoOffset * (1 - st.scrollP));
  };

  const resetCarousel = () => {
    const st = stateRef.current;
    st.autoOffset = 0;
    st.manualOffset = -st.scrollP;
    syncPlaying(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const st = stateRef.current;
    st.dragging = true;
    st.dragStartX = e.clientX;
    st.dragStartOffset = st.manualOffset;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.dragging || st.maxShift <= 0) return;
    const dx = e.clientX - st.dragStartX;
    const base = clamp01(st.scrollP + st.autoOffset * (1 - st.scrollP));
    const desired = clamp01(base + st.dragStartOffset - dx / st.maxShift);
    st.manualOffset = desired - base;
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
  };

  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const totalCount = String(TEAM_MEMBERS.length).padStart(2, "0");

  return (
    <section
      id="team"
      ref={sectionRef}
      aria-label="MIVAAN Leadership & Team"
      className="relative border-t border-black/10 bg-[#FAFAFA] text-[#0A0A0A] transition-colors duration-300 dark:border-white/10 dark:bg-[#050507] dark:text-white md:h-[225vh]"
    >
      <div className="py-16 md:sticky md:top-0 md:flex md:min-h-screen md:flex-col md:justify-center md:overflow-hidden md:py-16">
        {/* Header Bar */}
        <div className="page-shell mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
              ◆ Studio Team
            </span>
            <h2 className="font-display mt-3 text-[clamp(2rem,4.5vw,4.25rem)] leading-[0.95] tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
              Meet the minds driving <span className="text-[#E30613]">every launch.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500 dark:text-[#B3B3B3]">
              {formattedIndex} / {totalCount}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepCarousel(-1)}
                disabled={activeIndex === 0}
                aria-label="Previous team member"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white text-[#0A0A0A] transition-colors hover:border-[#E30613] hover:text-[#E30613] disabled:opacity-35 dark:border-white/15 dark:bg-[#0D0D10] dark:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>

              {atEnd ? (
                <button
                  type="button"
                  onClick={resetCarousel}
                  aria-label="Replay team carousel"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/15 bg-white px-4 text-xs font-bold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:border-[#E30613] hover:text-[#E30613] dark:border-white/15 dark:bg-[#0D0D10] dark:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  <span>Replay</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => syncPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Pause team auto-play" : "Play team auto-play"}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/15 bg-white px-4 text-xs font-bold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:border-[#E30613] hover:text-[#E30613] dark:border-white/15 dark:bg-[#0D0D10] dark:text-white"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-[#E30613]" aria-hidden />
                      <span>Auto</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-[#E30613]" aria-hidden />
                      <span>Paused</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => stepCarousel(1)}
                disabled={atEnd}
                aria-label="Next team member"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white text-[#0A0A0A] transition-colors hover:border-[#E30613] hover:text-[#E30613] disabled:opacity-35 dark:border-white/15 dark:bg-[#0D0D10] dark:text-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Horizontal Portrait Strip (matches reference card proportion & bottom scrim) */}
        <div
          ref={viewportRef}
          onPointerEnter={() => {
            stateRef.current.hovered = true;
          }}
          onPointerLeave={() => {
            stateRef.current.hovered = false;
            stateRef.current.dragging = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full cursor-grab overflow-hidden select-none active:cursor-grabbing touch-pan-y"
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-4 px-5 will-change-transform sm:gap-5 sm:px-8 lg:gap-6 lg:px-14"
          >
            {TEAM_MEMBERS.map((member, idx) => (
              <article
                key={member.id}
                className="group relative aspect-[3/4.05] w-[72vw] shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-[#EEF0F4] shadow-[0_24px_55px_-28px_rgba(10,10,10,0.28)] transition-colors duration-300 hover:border-[#E30613]/65 dark:border-white/12 dark:shadow-[0_26px_65px_-26px_rgba(0,0,0,0.9)] sm:w-[43vw] md:w-[29vw] lg:w-[22.5vw] xl:w-[20.5vw]"
              >
                <img
                  src={member.image}
                  alt={`${member.name} — ${member.role}`}
                  width={900}
                  height={1200}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                {/* Bottom Studio Gradient Scrim matching reference */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#050507] via-[#050507]/72 to-transparent"
                />

                {/* Top Crimson Member Index Hairline on Hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-[#E30613] transition-transform duration-300 group-hover:scale-x-100"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <div className="mb-2 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold leading-tight tracking-[-0.015em] text-white sm:text-xl">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-white/78 sm:text-[13px]">
                    {member.role}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Progress Hairline */}
        <div className="page-shell mt-7 flex items-center justify-between gap-6">
          <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/12">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#E30613]"
              style={{ transform: "scaleX(0.06)" }}
            />
          </div>
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-500 dark:text-[#B3B3B3]">
            {atEnd ? "Last Member Reached" : "Auto-Play · Scroll Horizontally"}
          </span>
        </div>
      </div>
    </section>
  );
}
