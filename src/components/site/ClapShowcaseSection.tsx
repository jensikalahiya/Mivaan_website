import { RotateCcw } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { ClapInteractionState } from "@/components/three/ClapChairStage";

const ClapChairStage = lazy(() => import("@/components/three/ClapChairStage"));

const CLAP_BEATS = [
  {
    code: "01 // AUDIT & BRIEF",
    title: "Standing ovation starts with sharp strategy.",
    text: "We diagnose your funnel leaks and clarify your positioning before shipping a single creative.",
  },
  {
    code: "02 // CLAP-WORTHY LAUNCH",
    title: "Built to convert, applauded by revenue.",
    text: "High-intent Meta & Google campaigns paired with responsive web builds engineered for real pipeline.",
  },
  {
    code: "03 // COMPOUNDING MOMENTUM",
    title: "Sit back while systems scale seamlessly.",
    text: "Continuous creative testing, optimization, and transparent reporting keep performance rising.",
  },
] as const;

/**
 * "Clap-Worthy" 3D showcase section pairing /assets/models/clap.fbx +
 * /assets/models/office_chair.glb. Plays Stand -> Clap -> Sit-Back-Down
 * automatically in real time once the user scrolls into view.
 */
export function ClapShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const interactionRef = useRef<ClapInteractionState>({
    pointerX: 0,
    pointerY: 0,
    burst: 0,
  });

  const [nearViewport, setNearViewport] = useState(false);
  const [triggered, setTriggered] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [beatIndex, setBeatIndex] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Preload Canvas slightly before arriving
    const preloadIo = new IntersectionObserver(
      ([entry]) => setNearViewport(entry.isIntersecting),
      { rootMargin: "450px 0px" },
    );
    preloadIo.observe(section);

    // Fire Stand -> Clap -> Sit animation cleanly when user reaches this section
    const playIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
        }
      },
      { threshold: 0.38 },
    );
    playIo.observe(section);

    return () => {
      preloadIo.disconnect();
      playIo.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    interactionRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    interactionRef.current.pointerY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    interactionRef.current.pointerX = 0;
    interactionRef.current.pointerY = 0;
  };

  const handleReplay = () => {
    interactionRef.current.burst = 1;
    setTriggered(true);
    setPlayCount((n) => n + 1);
  };

  const currentBeat = CLAP_BEATS[beatIndex] ?? CLAP_BEATS[0];

  return (
    <section
      id="clap-worthy"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100svh] items-center overflow-hidden border-t border-black/10 bg-white py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#0A0A0A] md:py-24"
    >
      {/* Architectural Vertical Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.42] dark:opacity-[0.28]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
          backgroundSize: "20% 100%",
        }}
      />

      {/* Ambient Crimson Stage Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_56%,rgba(227,6,19,0.14),transparent_54%)] dark:bg-[radial-gradient(circle_at_68%_56%,rgba(227,6,19,0.24),transparent_54%)]"
      />

      {/* Lazy-loaded 3D Character + Office Chair Stage */}
      <Suspense fallback={null}>
        <ClapChairStage
          interactionRef={interactionRef}
          active={nearViewport}
          triggered={triggered}
          playCount={playCount}
          onBeatChange={setBeatIndex}
        />
      </Suspense>

      {/* Left-aligned Editorial Narrative synced to real-time Clap -> Sit sequence */}
      <div className="page-shell relative z-10 flex min-h-[78svh] w-full flex-col justify-between gap-12">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#E30613]">
            ◆ Clap-Worthy Execution
          </span>
          <h2 className="font-display mt-3 text-[clamp(2rem,4.6vw,4.6rem)] leading-[0.98] text-[#0A0A0A] text-balance dark:text-white">
            Results Worth{" "}
            <span className="italic text-[#E30613]">Standing Up For.</span>
          </h2>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-md rounded-2xl border border-black/10 bg-white/85 p-5 backdrop-blur-xl transition-all duration-300 dark:border-white/15 dark:bg-[#111111]/85 sm:p-6">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-[#E30613]">
              <span>{currentBeat.code}</span>
              <span>0{beatIndex + 1} / 03</span>
            </div>
            <h3 className="font-display mt-3 text-xl text-[#0A0A0A] dark:text-white sm:text-2xl">
              {currentBeat.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-700 dark:text-[#D8D8D8]">
              {currentBeat.text}
            </p>

            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {CLAP_BEATS.map((beat, idx) => (
                  <span
                    key={beat.code}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === beatIndex
                        ? "w-8 bg-[#E30613]"
                        : "w-2.5 bg-black/15 dark:bg-white/20"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E30613]/35 bg-[#E30613]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E30613] transition hover:bg-[#E30613] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                Replay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
