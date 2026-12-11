import { Hand } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface StudioNotebookProps {
  name: string;
  needs: string[];
  budget: string;
  notes: string;
  email: string;
  phone: string;
  notebookDate: string;
  sent: boolean;
  activeStep: number;
  onJumpStep: (step: number) => void;
}

const RING_TOPS_PCT = [15.34, 25.14, 34.95, 66.1, 75.9, 85.7] as const;

export function StudioNotebook({
  name,
  needs,
  budget,
  notes,
  email,
  phone,
  notebookDate,
  sent,
  activeStep,
  onJumpStep,
}: StudioNotebookProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheetRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const shadeRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);

  // Angles for [0: Front Cover, 1: Frosted Vellum, 2: Live Note Sheet]
  // Open on left = -180deg; flat on right = 0deg.
  const anglesRef = useRef<[number, number, number]>([-180, -180, 0]);
  const targetsRef = useRef<[number, number, number]>([-180, -180, 0]);
  const rafRef = useRef<number | null>(null);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    lastTime: number;
    vx: number;
    activeIdx: number | null;
    startAngle: number;
    hasDragged: boolean;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [pageState, setPageState] = useState<[boolean, boolean, boolean]>([true, true, false]);
  const [stampActive, setStampActive] = useState(false);

  const applySheetVisuals = useCallback((idx: number, angle: number) => {
    const el = sheetRefs.current[idx];
    const shadeEl = shadeRefs.current[idx];
    if (!el) return;

    const clamped = Math.max(-180, Math.min(0, angle));
    const isFlipped = clamped < -90;
    const zIndex = isFlipped ? 100 + idx * 10 : 130 - idx * 10;

    el.style.transform = `var(--tl) rotateY(${clamped.toFixed(2)}deg)`;
    el.style.zIndex = String(zIndex);

    if (isFlipped) {
      el.classList.add("is-f");
    } else {
      el.classList.remove("is-f");
    }

    if (shadeEl) {
      const lift = Math.sin((-clamped / 180) * Math.PI);
      shadeEl.style.opacity = (lift * 0.85).toFixed(3);
    }
  }, []);

  const syncPageState = useCallback(() => {
    const next: [boolean, boolean, boolean] = [
      targetsRef.current[0] < -90,
      targetsRef.current[1] < -90,
      targetsRef.current[2] < -90,
    ];
    setPageState((prev) =>
      prev[0] === next[0] && prev[1] === next[1] && prev[2] === next[2] ? prev : next,
    );
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      let moving = false;
      const dragIdx = dragRef.current?.activeIdx ?? null;

      for (let i = 0; i < 3; i++) {
        if (i === dragIdx) {
          applySheetVisuals(i, anglesRef.current[i]);
          moving = true;
          continue;
        }
        const curr = anglesRef.current[i];
        const target = targetsRef.current[i];
        const diff = target - curr;
        if (Math.abs(diff) > 0.08) {
          anglesRef.current[i] = curr + diff * 0.16;
          applySheetVisuals(i, anglesRef.current[i]);
          moving = true;
        } else if (curr !== target) {
          anglesRef.current[i] = target;
          applySheetVisuals(i, target);
        }
      }

      if (moving || dragRef.current !== null) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applySheetVisuals]);

  // Initialize exact open state on mount
  useEffect(() => {
    for (let i = 0; i < 3; i++) {
      applySheetVisuals(i, anglesRef.current[i]);
    }
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applySheetVisuals]);

  // Post-submit choreographed animation: Stamp Note -> Close Vellum -> Close Hardcover -> Settle Tilt
  useEffect(() => {
    const timers: number[] = [];
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (sent) {
      setStampActive(true);

      if (motionMq.matches) {
        targetsRef.current = [0, 0, 0];
        anglesRef.current = [0, 0, 0];
        for (let i = 0; i < 3; i++) applySheetVisuals(i, 0);
        syncPageState();
        if (frameRef.current) {
          frameRef.current.style.setProperty("--rot", "-2deg");
          frameRef.current.style.setProperty("--sc", "0.985");
        }
        return;
      }

      // 1. Ensure note sheet is visible face-up
      targetsRef.current[2] = 0;
      startLoop();

      // 2. Sweep frosted vellum sheet smoothly over the stamped note
      timers.push(
        window.setTimeout(() => {
          targetsRef.current[1] = 0;
          syncPageState();
          startLoop();
        }, 460),
      );

      // 3. Swing embossed dark cover shut over the vellum
      timers.push(
        window.setTimeout(() => {
          targetsRef.current[0] = 0;
          syncPageState();
          startLoop();
        }, 820),
      );

      // 4. Gently settle the closed diary with editorial tilt
      timers.push(
        window.setTimeout(() => {
          if (frameRef.current) {
            frameRef.current.style.setProperty("--rot", "-2.4deg");
            frameRef.current.style.setProperty("--sc", "0.985");
            frameRef.current.style.setProperty("--sh", "-2%");
          }
        }, 1150),
      );
    } else {
      setStampActive(false);
      if (frameRef.current) {
        frameRef.current.style.setProperty("--rot", "0deg");
        frameRef.current.style.setProperty("--sc", "1");
        frameRef.current.style.setProperty("--sh", "0%");
      }
      targetsRef.current = [-180, -180, 0];
      syncPageState();
      if (motionMq.matches) {
        anglesRef.current = [-180, -180, 0];
        for (let i = 0; i < 3; i++) applySheetVisuals(i, anglesRef.current[i]);
      } else {
        startLoop();
      }
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [sent, applySheetVisuals, startLoop, syncPageState]);

  const prevStepRef = useRef(activeStep);

  // If user closed cover/vellum manually and then advances/changes wizard step, reopen to Note
  useEffect(() => {
    if (prevStepRef.current !== activeStep) {
      prevStepRef.current = activeStep;
      if (!sent) {
        dragRef.current = null;
        setIsDragging(false);
        targetsRef.current = [-180, -180, 0];
        syncPageState();
        startLoop();
      }
    }
  }, [activeStep, sent, syncPageState, startLoop]);

  const handleGlobalMove = useCallback(
    (e: PointerEvent) => {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage || drag.pointerId !== e.pointerId) return;

      const dxTotal = e.clientX - drag.startX;

      if (!drag.hasDragged && Math.abs(dxTotal) > 6) {
        let chosen: number | null = null;
        if (dxTotal > 0) {
          for (let i = 2; i >= 0; i--) {
            if (anglesRef.current[i] < -90) {
              chosen = i;
              break;
            }
          }
        } else {
          for (let i = 0; i < 3; i++) {
            if (anglesRef.current[i] >= -90) {
              chosen = i;
              break;
            }
          }
        }

        if (chosen === null) return;

        drag.hasDragged = true;
        drag.activeIdx = chosen;
        drag.startAngle = anglesRef.current[chosen];
        setIsDragging(true);
        setHasInteracted(true);
        startLoop();
      }

      if (drag.hasDragged && drag.activeIdx !== null) {
        const now = performance.now();
        const dt = Math.max(8, now - drag.lastTime);
        drag.vx = (e.clientX - drag.lastX) / dt;
        drag.lastX = e.clientX;
        drag.lastTime = now;

        const span = Math.max(180, stage.clientWidth * 0.46);
        const nextAngle = Math.max(-180, Math.min(0, drag.startAngle + (dxTotal / span) * 180));
        anglesRef.current[drag.activeIdx] = nextAngle;
        applySheetVisuals(drag.activeIdx, nextAngle);
      }
    },
    [applySheetVisuals, startLoop],
  );

  const handleGlobalUp = useCallback(
    (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      window.removeEventListener("pointermove", handleGlobalMove);
      window.removeEventListener("pointerup", handleGlobalUp);
      window.removeEventListener("pointercancel", handleGlobalUp);

      if (drag.hasDragged && drag.activeIdx !== null) {
        const idx = drag.activeIdx;
        const currAngle = anglesRef.current[idx];
        let targetAngle = currAngle < -90 ? -180 : 0;

        if (drag.vx < -0.25) {
          targetAngle = -180;
        } else if (drag.vx > 0.25) {
          targetAngle = 0;
        }

        targetsRef.current[idx] = targetAngle;
        if (targetAngle === -180) {
          for (let j = 0; j < idx; j++) targetsRef.current[j] = -180;
        } else {
          for (let j = idx + 1; j < 3; j++) targetsRef.current[j] = 0;
        }

        syncPageState();
      }

      dragRef.current = null;
      setIsDragging(false);
      startLoop();
    },
    [handleGlobalMove, syncPageState, startLoop],
  );

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", handleGlobalMove);
      window.removeEventListener("pointerup", handleGlobalUp);
      window.removeEventListener("pointercancel", handleGlobalUp);
    };
  }, [handleGlobalMove, handleGlobalUp]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const stage = stageRef.current;
    if (!stage) return;

    window.removeEventListener("pointermove", handleGlobalMove);
    window.removeEventListener("pointerup", handleGlobalUp);
    window.removeEventListener("pointercancel", handleGlobalUp);

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      activeIdx: null,
      startAngle: 0,
      hasDragged: false,
    };

    window.addEventListener("pointermove", handleGlobalMove);
    window.addEventListener("pointerup", handleGlobalUp);
    window.addEventListener("pointercancel", handleGlobalUp);
  };

  const setPresetSpread = (preset: "closed" | "vellum" | "note" | "back") => {
    dragRef.current = null;
    setIsDragging(false);
    setHasInteracted(true);
    if (preset === "closed") targetsRef.current = [0, 0, 0];
    if (preset === "vellum") targetsRef.current = [-180, 0, 0];
    if (preset === "note") targetsRef.current = [-180, -180, 0];
    if (preset === "back") targetsRef.current = [-180, -180, -180];
    syncPageState();
    startLoop();
  };

  const displayNameUpper = name.trim() ? name.trim().toUpperCase() : "YOU";
  const vellumFontSize =
    displayNameUpper.length <= 5
      ? 280
      : displayNameUpper.length <= 9
        ? 210
        : displayNameUpper.length <= 13
          ? 160
          : 124;

  return (
    <div className="relative mx-auto max-w-[580px] lg:max-w-none">
      <div ref={frameRef} className="snb-frame">
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          className={`snb-stage ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
          {/* 1. Back half of the 6 metallic rings (behind covers & sheets) */}
          {RING_TOPS_PCT.map((topPct, idx) => (
            <div
              key={`rb-${idx}`}
              aria-hidden="true"
              className="snb-layer pointer-events-none"
              style={{
                left: "calc(729 * var(--k))",
                top: `calc(${(topPct / 100) * 1540 - 11} * var(--k))`,
                width: "calc(182 * var(--k))",
                height: "calc(22 * var(--k))",
                zIndex: 5,
                borderRadius: "9999px",
                background: "linear-gradient(90deg, #3c3a35 0%, #24221f 50%, #3c3a35 100%)",
                opacity: 0.72,
              }}
            />
          ))}

          {/* 2. Dark Hard Back Cover */}
          <div
            aria-hidden="true"
            className="snb-layer"
            style={{
              left: "calc(840 * var(--k))",
              top: "calc(90 * var(--k))",
              width: "calc(990 * var(--k))",
              height: "calc(1380 * var(--k))",
              borderRadius: "calc(22 * var(--k))",
              transform: "var(--tl)",
              transformOrigin: "calc(-20 * var(--k)) 50%",
              zIndex: 10,
              background: "linear-gradient(145deg, #272522 0%, #191815 48%, #100f0d 100%)",
              boxShadow:
                "calc(14 * var(--k)) calc(26 * var(--k)) calc(44 * var(--k)) rgba(12,12,11,0.38)",
            }}
          />

          {/* 3. Stacked Paper Block Edge */}
          <div aria-hidden="true" className="snb-layer snb-edge" style={{ zIndex: 20 }} />

          {/* 4. Fixed Base Sheet Underneath (Revealed when Note Sheet is dragged left) */}
          <div
            className="snb-layer snb-sh"
            style={{
              left: "calc(848 * var(--k))",
              top: "calc(128 * var(--k))",
              width: "calc(940 * var(--k))",
              height: "calc(1300 * var(--k))",
              borderRadius: "calc(14 * var(--k))",
              ["--ox" as string]: "calc(-28 * var(--k))",
              transform: "var(--tl)",
              zIndex: 30,
            }}
          >
            <div className="rf rf-punched snb-paper-bg text-[#0C0C0B]">
              <div
                style={{
                  padding:
                    "calc(56 * var(--k)) calc(62 * var(--k)) calc(56 * var(--k)) calc(192 * var(--k))",
                }}
              >
                <div
                  className="flex items-center justify-between border-b border-[#0C0C0B]/15 pb-[18px] font-medium uppercase tracking-[0.18em] text-[#0C0C0B]/55"
                  style={{ fontSize: "calc(24 * var(--k))" }}
                >
                  <span>MIVAAN STUDIO</span>
                  <span>21.17° N</span>
                </div>

                <div
                  className="font-display mt-[4%] uppercase leading-[0.9] text-[#0C0C0B]"
                  style={{ fontSize: "calc(84 * var(--k))" }}
                >
                  Direct
                  <br />
                  Studio
                  <span className="text-[#E30613]">.</span>
                </div>

                <div
                  className="mt-[6%] space-y-[4%] font-medium text-[#0C0C0B]"
                  style={{ fontSize: "calc(32 * var(--k))", lineHeight: "1.45" }}
                >
                  <div>
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(22 * var(--k))" }}
                    >
                      Email
                    </div>
                    mivaanmarketing@gmail.com
                  </div>
                  <div>
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(22 * var(--k))" }}
                    >
                      Phone
                    </div>
                    +91 97129 62862 · +91 90678 53260
                  </div>
                  <div>
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(22 * var(--k))" }}
                    >
                      Office
                    </div>
                    304, Oberon Business Hub, Adajan, Surat
                  </div>
                </div>

                <div
                  className="mt-[8%] font-semibold uppercase tracking-[0.16em] text-[#E30613]"
                  style={{ fontSize: "calc(23 * var(--k))" }}
                >
                  Drag right to return to note →
                </div>
              </div>
            </div>
          </div>

          {/* 5. Draggable Page #2: Live Cream Ruled Note Sheet */}
          <div
            ref={(el) => {
              sheetRefs.current[2] = el;
            }}
            className="snb-layer snb-sh"
            style={{
              left: "calc(848 * var(--k))",
              top: "calc(128 * var(--k))",
              width: "calc(940 * var(--k))",
              height: "calc(1300 * var(--k))",
              borderRadius: "calc(14 * var(--k))",
              ["--ox" as string]: "calc(-28 * var(--k))",
            }}
          >
            {/* Front Face (Cream Ruled Live Sheet) */}
            <div className="rf rf-punched rf1 snb-paper-bg text-[#0C0C0B]">
              <div
                style={{
                  padding:
                    "calc(54 * var(--k)) calc(58 * var(--k)) calc(52 * var(--k)) calc(192 * var(--k))",
                }}
              >
                <div
                  className="flex items-center justify-between border-b border-[#0C0C0B]/12 pb-[10px] font-medium uppercase tracking-[0.18em] text-[#0C0C0B]/55"
                  style={{ fontSize: "calc(24 * var(--k))" }}
                >
                  <span>Note for MIVAAN</span>
                  <span className="tabular-nums">{notebookDate}</span>
                </div>

                <div style={{ marginTop: "calc(36 * var(--k))" }}>
                  <button
                    type="button"
                    onClick={() => !sent && !isDragging && onJumpStep(1)}
                    className="group block text-left focus:outline-none"
                  >
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45 group-hover:text-[#E30613]"
                      style={{ fontSize: "calc(22 * var(--k))" }}
                    >
                      New story by
                    </div>
                    <div
                      className="font-display break-words uppercase leading-[0.94] text-[#0C0C0B]"
                      style={{
                        fontSize: "calc(86 * var(--k))",
                        marginTop: "calc(6 * var(--k))",
                      }}
                    >
                      {displayNameUpper}
                    </div>
                  </button>
                </div>

                <div
                  style={{
                    marginTop: "calc(34 * var(--k))",
                    display: "flex",
                    flexDirection: "column",
                    gap: "calc(26 * var(--k))",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => !sent && !isDragging && onJumpStep(2)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(21 * var(--k))" }}
                    >
                      Project
                    </div>
                    <div
                      className="font-medium text-[#0C0C0B]"
                      style={{
                        fontSize: "calc(31 * var(--k))",
                        lineHeight: "calc(54 * var(--k))",
                      }}
                    >
                      {needs.length > 0 ? (
                        needs.join(", ")
                      ) : (
                        <span className="text-[#0C0C0B]/35">Choose services in the brief...</span>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => !sent && !isDragging && onJumpStep(3)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(21 * var(--k))" }}
                    >
                      Budget
                    </div>
                    <div
                      className="font-medium text-[#0C0C0B]"
                      style={{
                        fontSize: "calc(31 * var(--k))",
                        lineHeight: "calc(54 * var(--k))",
                      }}
                    >
                      {budget || <span className="text-[#0C0C0B]/35">Pending selection</span>}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => !sent && !isDragging && onJumpStep(4)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(21 * var(--k))" }}
                    >
                      Notes
                    </div>
                    <p
                      className="line-clamp-3 text-[#0C0C0B]/85"
                      style={{
                        fontSize: "calc(30 * var(--k))",
                        lineHeight: "calc(52 * var(--k))",
                        minHeight: "calc(104 * var(--k))",
                      }}
                    >
                      {notes.trim() || (
                        <span className="text-[#0C0C0B]/35">
                          Your brief notes appear live as you write...
                        </span>
                      )}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => !sent && !isDragging && onJumpStep(5)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <div
                      className="font-bold uppercase tracking-[0.18em] text-[#0C0C0B]/45"
                      style={{ fontSize: "calc(21 * var(--k))" }}
                    >
                      Reply to
                    </div>
                    <div
                      className="truncate font-medium text-[#0C0C0B]"
                      style={{
                        fontSize: "calc(31 * var(--k))",
                        lineHeight: "calc(54 * var(--k))",
                      }}
                    >
                      {email.trim() ? (
                        <>
                          {email.trim()}
                          {phone.trim() ? ` · ${phone.trim()}` : ""}
                        </>
                      ) : (
                        <span className="text-[#0C0C0B]/35">you@company.com</span>
                      )}
                    </div>
                  </button>
                </div>
              </div>

              {/* Post-Submit Rubber Stamp */}
              {stampActive && (
                <div
                  className="pointer-events-none absolute -rotate-12 border-[3px] border-[#E30613] px-3 py-1.5 text-center text-[#E30613] transition-transform duration-300"
                  style={{
                    right: "calc(72 * var(--k))",
                    bottom: "calc(90 * var(--k))",
                    borderRadius: "calc(8 * var(--k))",
                    backgroundColor: "rgba(244, 240, 231, 0.85)",
                  }}
                >
                  <div
                    className="font-display font-black uppercase leading-none"
                    style={{ fontSize: "calc(40 * var(--k))" }}
                  >
                    RECEIVED
                  </div>
                  <div
                    className="mt-1 font-bold uppercase tracking-[0.2em]"
                    style={{ fontSize: "calc(16 * var(--k))" }}
                  >
                    MIVAAN · {notebookDate}
                  </div>
                </div>
              )}
            </div>

            {/* Back Face of Note Sheet (Shown mirrored when dragged left) */}
            <div className="rf rf-punched rb2 snb-paper-bg text-[#0C0C0B]">
              <div
                className="flex h-full flex-col justify-between opacity-25"
                style={{
                  padding: "calc(80 * var(--k)) calc(180 * var(--k))",
                }}
              >
                <div
                  className="font-display uppercase [transform:scaleX(-1)]"
                  style={{ fontSize: "calc(64 * var(--k))" }}
                >
                  {displayNameUpper}
                </div>
                <div
                  className="font-medium uppercase tracking-[0.18em] [transform:scaleX(-1)]"
                  style={{ fontSize: "calc(22 * var(--k))" }}
                >
                  MIVAAN ARCHIVE · {notebookDate}
                </div>
              </div>
            </div>

            <div
              ref={(el) => {
                shadeRefs.current[2] = el;
              }}
              className="rs"
            />
          </div>

          {/* 6. Draggable Page #1: Frosted Translucent Vellum Divider Sheet */}
          <div
            ref={(el) => {
              sheetRefs.current[1] = el;
            }}
            className="snb-layer snb-sh"
            style={{
              left: "calc(848 * var(--k))",
              top: "calc(128 * var(--k))",
              width: "calc(940 * var(--k))",
              height: "calc(1300 * var(--k))",
              borderRadius: "calc(14 * var(--k))",
              ["--ox" as string]: "calc(-28 * var(--k))",
            }}
          >
            <div className="rf rf-punched rf1 snb-vellum-glass">
              <span
                className="snb-vellum-word"
                style={{ ["--fs" as string]: String(vellumFontSize) }}
              >
                {displayNameUpper}
              </span>
            </div>
            <div className="rf rf-punched rb2 snb-vellum-glass">
              <span
                className="snb-vellum-word"
                style={{ ["--fs" as string]: String(vellumFontSize) }}
              >
                {displayNameUpper}
              </span>
            </div>
            <div
              ref={(el) => {
                shadeRefs.current[1] = el;
              }}
              className="rs"
            />
          </div>

          {/* 7. Draggable Page #0: Embossed Charcoal Hard Front Cover */}
          <div
            ref={(el) => {
              sheetRefs.current[0] = el;
            }}
            className="snb-layer snb-sh"
            style={{
              left: "calc(840 * var(--k))",
              top: "calc(90 * var(--k))",
              width: "calc(990 * var(--k))",
              height: "calc(1380 * var(--k))",
              borderRadius: "calc(22 * var(--k))",
              ["--ox" as string]: "calc(-20 * var(--k))",
            }}
          >
            {/* Front Cover Exterior (Visible when closed over book, e.g., after submit) */}
            <div
              className="rf rf1 text-[#F5F0E8]"
              style={{
                background: "linear-gradient(145deg, #24221F 0%, #161513 55%, #0D0C0B 100%)",
                boxShadow:
                  "inset 0 0 0 1px rgba(255,255,255,0.08), inset calc(18*var(--k)) 0 calc(28*var(--k)) rgba(0,0,0,0.45)",
              }}
            >
              <div
                className="flex h-full flex-col justify-between"
                style={{
                  padding:
                    "calc(96 * var(--k)) calc(84 * var(--k)) calc(96 * var(--k)) calc(176 * var(--k))",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-bold uppercase tracking-[0.26em] text-[#F5F0E8]/55"
                    style={{ fontSize: "calc(22 * var(--k))" }}
                  >
                    MIVAAN STUDIO
                  </span>
                  <span
                    className="rounded-full bg-[#E30613]"
                    style={{
                      width: "calc(16 * var(--k))",
                      height: "calc(16 * var(--k))",
                    }}
                  />
                </div>

                <div>
                  <div
                    className="bg-[#E30613]"
                    style={{
                      width: "calc(84 * var(--k))",
                      height: "calc(6 * var(--k))",
                      marginBottom: "calc(26 * var(--k))",
                    }}
                  />
                  <div
                    className="font-display font-black uppercase leading-[0.88] tracking-[-0.02em] text-[#F5F0E8]"
                    style={{ fontSize: "calc(108 * var(--k))" }}
                  >
                    Project
                    <br />
                    Dossier
                  </div>
                  <div
                    className="mt-3 font-medium uppercase tracking-[0.2em] text-[#F5F0E8]/60"
                    style={{ fontSize: "calc(24 * var(--k))" }}
                  >
                    {displayNameUpper} · {notebookDate}
                  </div>
                </div>

                <div
                  className="flex items-center justify-between border-t border-white/10 pt-4 font-medium uppercase tracking-[0.2em] text-[#F5F0E8]/45"
                  style={{ fontSize: "calc(20 * var(--k))" }}
                >
                  <span>{sent ? "DISPATCHED" : "OPEN BRIEF"}</span>
                  <span>← DRAG TO OPEN</span>
                </div>
              </div>
            </div>

            {/* Inside Lining of Front Cover (Visible on left when open) */}
            <div
              className="rf rb2 text-[#F5F0E8]"
              style={{
                background: "linear-gradient(135deg, #1D1B18 0%, #141311 65%, #0F0E0D 100%)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
              }}
            >
              <div
                className="flex h-full flex-col justify-between opacity-45"
                style={{ padding: "calc(80 * var(--k)) calc(140 * var(--k))" }}
              >
                <span
                  className="font-bold uppercase tracking-[0.24em]"
                  style={{ fontSize: "calc(20 * var(--k))" }}
                >
                  MIVAAN DIGITAL SOLUTIONS
                </span>
                <span
                  className="font-medium uppercase tracking-[0.22em]"
                  style={{ fontSize: "calc(18 * var(--k))" }}
                >
                  SURAT · INDIA
                </span>
              </div>
            </div>

            <div
              ref={(el) => {
                shadeRefs.current[0] = el;
              }}
              className="rs"
            />
          </div>

          {/* 8. Front Half of the 6 Metallic Double-Loop Rings (Over the spine) */}
          {RING_TOPS_PCT.map((topPct, idx) => (
            <div
              key={`rf-${idx}`}
              aria-hidden="true"
              className="snb-layer pointer-events-none"
              style={{
                left: "calc(729 * var(--k))",
                top: `calc(${(topPct / 100) * 1540 - 11} * var(--k))`,
                width: "calc(182 * var(--k))",
                height: "calc(22 * var(--k))",
                zIndex: 200,
                borderRadius: "9999px",
                background:
                  "linear-gradient(180deg, #faf8f4 0%, #c8c4bc 38%, #6d6a64 78%, #34322e 100%)",
                boxShadow:
                  "0 calc(5 * var(--k)) calc(10 * var(--k)) rgba(0,0,0,0.42), inset 0 calc(2 * var(--k)) calc(3 * var(--k)) rgba(255,255,255,0.85)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Subtle Interactive Drag Hint & Quick Page-Flip Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#0C0C0B]/65 dark:text-[#F5F0E8]/65">
        <span className="inline-flex items-center gap-2 font-medium">
          <Hand
            className={`h-3.5 w-3.5 text-[#E30613] ${hasInteracted ? "" : "animate-pulse"}`}
            aria-hidden
          />
          <span>
            {sent
              ? "Drag cover left to reopen your stamped note"
              : "Drag pages horizontally to flip"}
          </span>
        </span>

        <div className="flex items-center gap-1.5">
          {[
            { id: "closed" as const, label: "Cover", active: !pageState[0] },
            {
              id: "vellum" as const,
              label: "Vellum",
              active: pageState[0] && !pageState[1],
            },
            {
              id: "note" as const,
              label: "Note",
              active: pageState[0] && pageState[1] && !pageState[2],
            },
            {
              id: "back" as const,
              label: "Studio",
              active: pageState[2],
            },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setPresetSpread(btn.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                btn.active
                  ? "bg-[#0C0C0B] text-[#F5F0E8] dark:bg-[#F5F0E8] dark:text-[#0C0C0B]"
                  : "border border-[#0C0C0B]/15 text-[#0C0C0B]/70 hover:border-[#0C0C0B]/40 dark:border-white/15 dark:text-[#F5F0E8]/70"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
