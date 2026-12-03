import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { LaptopScrollState } from "@/components/three/LaptopOnStoneStage";

const LaptopOnStoneStage = lazy(
  () => import("@/components/three/LaptopOnStoneStage"),
);

const TRUSTED_BRANDS = [
  { name: "Vini", src: "/clients/vini.png" },
  { name: "Boyer Construction", src: "/clients/boyer.png" },
  { name: "Sodiva", src: "/clients/sodiva.png" },
  { name: "Socredo", src: "/clients/socredo.png" },
  { name: "Banque de Tahiti", src: "/clients/banque-de-tahiti.png" },
  { name: "Brasserie de Tahiti", src: "/clients/brasserie-de-tahiti.png" },
  { name: "Motulink", src: "/clients/motulink.png" },
  { name: "Mobil", src: "/clients/mobil.png" },
  { name: "EDT", src: "/clients/edt.png" },
  { name: "Air Moana", src: "/clients/air-moana.png" },
  { name: "Super U", src: "/clients/super-u.png" },
  { name: "Fare Rata", src: "/clients/fare-rata.png" },
] as const;

/**
 * Scroll-driven Laptop-on-Stone -> Zoom-Into-Screen showcase section.
 * Uses user-supplied /assets/models/stone.glb and /assets/models/laptop.glb,
 * zooming straight into the laptop display to reveal MIVAAN client partners inside.
 */
export function LaptopShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const screenBackdropRef = useRef<HTMLDivElement | null>(null);
  const insideUiRef = useRef<HTMLDivElement | null>(null);
  const scrollStateRef = useRef<LaptopScrollState>({
    progress: 0,
    pointerX: 0,
    pointerY: 0,
    burst: 0,
  });

  const [inView, setInView] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const intro = introRef.current;
    const backdrop = screenBackdropRef.current;
    const insideUi = insideUiRef.current;
    if (!section || !intro || !backdrop || !insideUi) return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "450px 0px" },
    );
    io.observe(section);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) {
      intro.style.opacity = "0";
      backdrop.style.opacity = "1";
      insideUi.style.opacity = "1";
      scrollStateRef.current.progress = 1;
      return () => io.disconnect();
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = stModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              onUpdate: (self) => {
                scrollStateRef.current.progress = self.progress;
              },
            },
          });

          // 1. Fade out outer editorial intro heading before zooming into laptop screen
          tl.fromTo(
            intro,
            { opacity: 1, y: 0 },
            { opacity: 0, y: -36, ease: "power2.in", duration: 0.34 },
            0.05,
          );

          // 2. As camera punches into display bezel, crossfade dark crimson-aurora screen backdrop
          tl.fromTo(
            backdrop,
            { opacity: 0 },
            { opacity: 1, ease: "power1.inOut", duration: 0.25 },
            0.55,
          );

          // 3. Inside-the-Screen "In Good Company" UI enters cleanly inside display
          tl.fromTo(
            insideUi,
            { opacity: 0, scale: 0.94, y: 24 },
            { opacity: 1, scale: 1, y: 0, ease: "power2.out", duration: 0.3 },
            0.66,
          );
        }, section);

        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      io.disconnect();
      cleanup?.();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    scrollStateRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    scrollStateRef.current.pointerY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    scrollStateRef.current.pointerX = 0;
    scrollStateRef.current.pointerY = 0;
  };

  return (
    <section
      id="laptop-showcase"
      ref={sectionRef}
      onClick={() => {
        scrollStateRef.current.burst = 1;
      }}
      className="relative h-[280svh] bg-white transition-colors duration-300 dark:bg-[#0A0A0A]"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden"
      >
        {/* Subtle vertical architectural grid lines behind the outside stone + laptop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.3]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(128,128,128,0.14) 1px, transparent 1px)",
            backgroundSize: "20% 100%",
          }}
        />

        {/* Lazy-loaded Stone + Laptop 3D Canvas */}
        <Suspense fallback={null}>
          <LaptopOnStoneStage scrollRef={scrollStateRef} active={inView} />
        </Suspense>

        {/* Outer Layer (before zooming into screen) */}
        <div
          ref={introRef}
          className="page-shell pointer-events-none relative z-10 flex h-full w-full flex-col justify-between pb-10 pt-24 md:pt-28"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
              ◆ Inside Our System
            </span>
            <h2 className="font-display mt-3 text-[clamp(1.8rem,4.2vw,4rem)] leading-[1.02] text-[#0A0A0A] text-balance dark:text-white">
              Your brand, built to sell.{" "}
              <span className="text-[#E30613]">
                Open it up and see who already trusts us.
              </span>
            </h2>
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3]">
            <span>SCROLL INTO SCREEN</span>
            <span className="h-px w-16 bg-[#E30613]/60" />
          </div>
        </div>

        {/* Dark Crimson-Aurora Full-Screen Portal Backdrop once inside the Laptop */}
        <div
          ref={screenBackdropRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[#050507]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(227,6,19,0.28),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(124,0,0,0.35),transparent_55%)]" />
        </div>

        {/* Inside-the-Screen Content Layer: "In Good Company." */}
        <div
          ref={insideUiRef}
          style={{ opacity: 0 }}
          className="page-shell relative z-20 flex h-full w-full flex-col justify-center py-16"
        >
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E30613]/45 bg-[#E30613]/15 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#F9232F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613]" />
              Inside the Workspace · 32+ Partner Brands
            </span>
            <h2 className="font-display mt-5 text-[clamp(2.25rem,5.4vw,5.25rem)] leading-[0.98] text-white">
              In Good <span className="italic text-[#E30613]">Company.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#B3B3B3] sm:text-base">
              Ambitious businesses across healthcare, finance, retail, and digital
              commerce scaling inside MIVAAN&apos;s growth architecture.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03] py-6 backdrop-blur-md">
            <div className="group flex overflow-hidden py-1">
              <ul className="flex w-max shrink-0 animate-marquee-clients items-center group-hover:[animation-play-state:paused]">
                {[...TRUSTED_BRANDS, ...TRUSTED_BRANDS].map((logo, idx) => (
                  <li
                    key={`${logo.name}-${idx}`}
                    className="flex shrink-0 items-center justify-center px-7 sm:px-10"
                  >
                    <img
                      src={logo.src}
                      alt={idx < TRUSTED_BRANDS.length ? logo.name : ""}
                      aria-hidden={idx >= TRUSTED_BRANDS.length}
                      loading="lazy"
                      decoding="async"
                      className="h-12 w-28 object-contain invert opacity-80 transition-opacity hover:opacity-100 sm:h-14 sm:w-32"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
