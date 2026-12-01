import { ArrowUpRight, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TESTIMONIALS, TESTIMONIAL_BANNER } from "@/lib/testimonials";
import type { Testimonial } from "@/types/testimonial";
import { SiteLink } from "./chrome";

function TestimonialFlipCard({
  item,
  flipped,
  onToggle,
}: {
  item: Testimonial;
  flipped: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${item.name}, ${item.role} at ${item.company}. Hover or activate to reveal customer portrait.`}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      className="group pointer-events-auto h-[380px] w-full max-w-[340px] cursor-pointer select-none focus:outline-none sm:h-[400px] xl:h-[420px] xl:max-w-[355px] [perspective:1400px]"
    >
      <div
        className={`relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] ${
          flipped
            ? "[transform:rotateY(180deg)]"
            : "group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]"
        }`}
      >
        {/* Front Face (Default): 5 Red Stars, Testimony + Bold Takeaway, Small Thumbnail + Name */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-black/10 bg-[#FAFAFA] p-6 shadow-[0_24px_64px_-32px_rgba(0,0,0,0.16)] transition-colors duration-300 dark:border-white/10 dark:bg-[#1E1E1E] dark:shadow-[0_28px_75px_-30px_rgba(0,0,0,0.85)] sm:p-7 [backface-visibility:hidden]">
          <div>
            <div className="flex items-center gap-1 text-[#E30613] dark:text-[#FF3B28]">
              {Array.from({ length: item.rating }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current" aria-hidden />
              ))}
            </div>

            <p className="mt-6 text-[13px] leading-relaxed text-neutral-700 dark:text-white/80 sm:text-sm">
              &ldquo;{item.quote}&rdquo;
            </p>

            <p className="mt-5 text-[13px] font-semibold leading-relaxed text-[#0A0A0A] dark:text-white sm:text-sm">
              {item.highlight}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-5">
            <img
              src={item.avatar}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="h-9 w-9 shrink-0 rounded-[4px] border border-black/10 object-cover object-top dark:border-white/15"
            />
            <div className="min-w-0 text-right">
              <div className="truncate text-xs font-medium text-[#0A0A0A] dark:text-white">
                {item.name}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-neutral-500 dark:text-white/55">
                {item.role} · {item.company}
              </div>
            </div>
          </div>
        </div>

        {/* Back Face (Hovered): Customer Portrait Photo */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl border border-[#E30613]/55 bg-[#0A0A0A] text-white shadow-[0_28px_80px_-28px_rgba(227,6,19,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <img
            src={item.avatar}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/15" />


          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
           
            <div className="font-display mt-1.5 text-2xl text-white sm:text-3xl">
              {item.name}
            </div>
            <div className="mt-1 text-xs uppercase tracking-[0.14em] text-white/80">
              {item.role} — {item.company}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedIndex, setFlippedIndex] = useState<number | null>(null);

  const leftReviews = TESTIMONIALS.filter((t) => t.column === "left");
  const rightReviews = TESTIMONIALS.filter((t) => t.column === "right");

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!section || !pin || !track) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cancelled = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let gsapApi: (typeof import("gsap"))["gsap"] | null = null;
    let ScrollTriggerApi: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"] | null = null;
    let cleanupTimeline: (() => void) | null = null;
    let lastDesktop = desktopQuery.matches;

    const resetTrack = () => {
      if (!gsapApi) return;
      gsapApi.set(track, { clearProps: "transform" });
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
    };

    const destroyAnimation = () => {
      cleanupTimeline?.();
      cleanupTimeline = null;
      resetTrack();
    };

    const buildTimeline = () => {
      destroyAnimation();
      if (!gsapApi || !ScrollTriggerApi) return;

      if (!desktopQuery.matches || motionQuery.matches) {
        activeIndexRef.current = 0;
        setActiveIndex(0);
        return;
      }

      const startY = () => Math.round(window.innerHeight * 0.56);
      const endY = () => -Math.max(0, track.scrollHeight - window.innerHeight * 0.88);
      const totalDistance = () => Math.max(window.innerHeight * 2.2, startY() - endY());

      ScrollTriggerApi.config({ ignoreMobileResize: true });

      gsapApi.set(track, { y: startY(), force3D: true });

      const tl = gsapApi.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${totalDistance()}`,
          pin,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextIdx = Math.min(
              TESTIMONIALS.length - 1,
              Math.max(0, Math.round(self.progress * (TESTIMONIALS.length - 1))),
            );
            if (nextIdx !== activeIndexRef.current) {
              activeIndexRef.current = nextIdx;
              setActiveIndex(nextIdx);
            }
          },
        },
      });

      tl.to(track, {
        y: () => endY(),
        ease: "none",
        force3D: true,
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

    const handleMotionChange = () => buildTimeline();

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

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative bg-white text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white"
    >
      {/* Desktop pinned stage: background banner & centered title remain steady while staggered reviews scroll */}
      <div
        ref={pinRef}
        className="relative hidden h-screen w-full overflow-hidden bg-white transition-colors duration-300 dark:bg-black lg:block"
      >
        {/* Steady centered random banner image */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={TESTIMONIAL_BANNER.bannerImage}
            alt=""
            decoding="async"
            className="h-full w-full object-cover object-center opacity-[0.22] transition-opacity duration-500 dark:opacity-80"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0.88)_55%,#ffffff_92%)] dark:bg-[radial-gradient(ellipse_62%_60%_at_50%_50%,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.62)_58%,#000000_92%)]" />
        </div>

        {/* Steady centered typography over the banner */}
        <div className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 text-center">
          <Heading className="font-display max-w-3xl text-[clamp(2.6rem,5vw,4.75rem)] leading-[0.98] text-[#0A0A0A] text-balance dark:text-white">
            {TESTIMONIAL_BANNER.title}
            <span className="block text-[#E30613] dark:text-white">
              {TESTIMONIAL_BANNER.accentTitle}
            </span>
          </Heading>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-neutral-700 dark:text-white/75">
            {TESTIMONIAL_BANNER.subtitle}
          </p>
        </div>

        {/* Scrolling staggered left & right testimonial cards passing over the steady banner */}
        <div
          ref={trackRef}
          className="pointer-events-none relative z-10 mx-auto grid w-full max-w-6xl grid-cols-2 items-start gap-x-12 px-8 will-change-transform xl:max-w-7xl xl:gap-x-24 xl:px-12"
        >
          <div className="flex flex-col items-start gap-28 pt-4 xl:gap-36 xl:pl-8">
            {leftReviews.map((item) => {
              const idx = TESTIMONIALS.indexOf(item);
              return (
                <TestimonialFlipCard
                  key={item.id}
                  item={item}
                  flipped={flippedIndex === idx}
                  onToggle={() =>
                    setFlippedIndex((prev) => (prev === idx ? null : idx))
                  }
                />
              );
            })}
          </div>

          <div className="flex flex-col items-end gap-28 pt-52 xl:gap-36 xl:pr-8 xl:pt-64">
            {rightReviews.map((item) => {
              const idx = TESTIMONIALS.indexOf(item);
              return (
                <TestimonialFlipCard
                  key={item.id}
                  item={item}
                  flipped={flippedIndex === idx}
                  onToggle={() =>
                    setFlippedIndex((prev) => (prev === idx ? null : idx))
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Steady bottom status rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 border-t border-black/10 bg-white/80 backdrop-blur-sm dark:border-white/10 dark:bg-black/75">
          <div className="page-shell flex items-center justify-between gap-6 py-4 text-[11px] uppercase tracking-[0.2em] text-neutral-600 dark:text-white/65">
            <span>
              Review 0{activeIndex + 1} / 0{TESTIMONIALS.length} · Hover any card to see client portrait
            </span>
            <div className="flex items-center gap-4">
              <div className="relative h-1 w-40 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-[#E30613]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
              <SiteLink
                href="/contact"
                className="pointer-events-auto inline-flex items-center gap-1 font-semibold text-[#0A0A0A] transition-colors hover:text-[#E30613] dark:text-white"
              >
                Work with us
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </SiteLink>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet layout */}
      <div className="relative overflow-hidden py-16 lg:hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={TESTIMONIAL_BANNER.bannerImage}
            alt=""
            decoding="async"
            className="h-full w-full object-cover object-center opacity-[0.14] dark:opacity-45"
          />
          <div className="absolute inset-0 bg-white/75 dark:bg-black/70" />
        </div>

        <div className="page-shell relative z-10">
          <div className="text-center">
            <Heading className="font-display text-[clamp(2rem,8vw,3rem)] leading-[1.02] text-[#0A0A0A] dark:text-white">
              {TESTIMONIAL_BANNER.title}{" "}
              <span className="text-[#E30613] dark:text-white">
                {TESTIMONIAL_BANNER.accentTitle}
              </span>
            </Heading>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-neutral-700 dark:text-white/75">
              {TESTIMONIAL_BANNER.subtitle}
            </p>
          </div>

          <div className="mt-10 grid justify-items-center gap-6 sm:grid-cols-2">
            {TESTIMONIALS.map((item, idx) => (
              <TestimonialFlipCard
                key={item.id}
                item={item}
                flipped={flippedIndex === idx}
                onToggle={() =>
                  setFlippedIndex((prev) => (prev === idx ? null : idx))
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
