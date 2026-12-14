import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioSwipeCommand } from "@/components/three/PortfolioSwipeStage";
import { StageLoader } from "@/components/ui/StageLoader";
import { PORTFOLIO_GALLERY } from "@/lib/projects";

const PortfolioSwipeStage = lazy(
  () => import("@/components/three/PortfolioSwipeStage"),
);

/**
 * Editorial "Selected Work." Showcase featuring giant headline typography behind the
 * standing 3D executive's head while 12 non-overlapping curved portfolio websites
 * orbit in sync with her wipe.fbx hand gesture.
 */
export function PortfolioSwipeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [stageMounted, setStageMounted] = useState(false);
  const [command, setCommand] = useState<PortfolioSwipeCommand>({
    seq: 0,
    targetIndex: 0,
    dir: 1,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setStageMounted(true);
      },
      { rootMargin: "420px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const triggerWipeTo = useCallback((nextIndex: number) => {
    setCommand((prev) => ({
      seq: prev.seq + 1,
      targetIndex: nextIndex,
      dir: 1,
    }));
  }, []);

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="relative overflow-hidden bg-white transition-colors duration-300 dark:bg-black"
    >
      {/* Subtle architectural vertical grid columns */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.3] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(128,128,128,0.16) 1px, transparent 1px)",
          backgroundSize: "20% 100%",
        }}
      />

      {/* Unified Viewport Container: Headline Behind Head + Full-Width 3D Canvas */}
      <div className="pointer-events-none relative w-full">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[17%] z-[1] flex -translate-y-1/2 justify-center px-4 text-center"
        >
          <h2 className="font-display select-none text-[clamp(3.2rem,8.4vw,9.2rem)] font-medium leading-[0.95] tracking-[-0.05em] text-[#0A0A0A] dark:text-white">
            Selected <span className="text-[#E30613]">Work.</span>
          </h2>
        </div>

        <div className="relative z-10">
          {stageMounted ? (
            <Suspense
              fallback={
                <StageLoader
                  label="Loading 3D portfolio"
                  className="h-[86svh] min-h-[580px] w-full"
                />
              }
            >
              <PortfolioSwipeStage
                active={inView}
                items={PORTFOLIO_GALLERY}
                command={command}
                onSelectCard={triggerWipeTo}
              />
            </Suspense>
          ) : (
            <div className="h-[86svh] min-h-[580px] w-full" />
          )}
        </div>
      </div>
    </section>
  );
}
