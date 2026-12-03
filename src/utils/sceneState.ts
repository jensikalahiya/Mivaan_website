export type CursorIntent = "default" | "link" | "cta" | "canvas" | "card";

export interface SceneControlState {
  /** Normalized whole-page scroll progress (0..1) driven by Lenis/ScrollTrigger. */
  scrollProgress: number;
  /** Progress (0..1) specifically through the Hero "dive into object -> becomes screen" sequence. */
  portalDiveProgress: number;
  /** True when currently viewing "/", enabling the opening Hero Monolith Portal Dive. */
  isHomeRoute: boolean;
  /** Scroll velocity for subtle velocity-reactive tilt/distortion. */
  scrollVelocity: number;
  /** Currently focused Expertise / Service index (0..4) for reactive 3D material shift. */
  activeServiceIndex: number;
  /** Current active section tag displayed in the optical Portal HUD. */
  activePortalTag: string;
  /** Normalized pointer coordinates (-1..1). */
  pointerX: number;
  /** Normalized pointer coordinates (-1..1). */
  pointerY: number;
  /** Trigger intensity for radial morph burst + particle scatter on click. */
  burstEnergy: number;
  /** Current hovered cursor intent for the magnetic CustomCursor. */
  cursorIntent: CursorIntent;
  /** Optional micro label shown next to the custom cursor on special targets. */
  cursorLabel: string;
}

/** Shared mutable 60fps bridge read directly inside R3F useFrame without React re-renders. */
export const sceneState: SceneControlState = {
  scrollProgress: 0,
  portalDiveProgress: 0,
  isHomeRoute: true,
  scrollVelocity: 0,
  activeServiceIndex: 0,
  activePortalTag: "00 // PORTAL",
  pointerX: 0,
  pointerY: 0,
  burstEnergy: 0,
  cursorIntent: "default",
  cursorLabel: "",
};

type CursorListener = () => void;
const cursorListeners = new Set<CursorListener>();

type HudListener = () => void;
const hudListeners = new Set<HudListener>();

export function triggerSceneBurst(strength = 1) {
  sceneState.burstEnergy = Math.min(1.5, Math.max(sceneState.burstEnergy, strength));
}

export function setActiveServiceForScene(index: number) {
  sceneState.activeServiceIndex = index;
}

export function setPortalHUDTag(tag: string) {
  if (sceneState.activePortalTag === tag) return;
  sceneState.activePortalTag = tag;
  hudListeners.forEach((fn) => fn());
}

export function subscribePortalHUD(fn: HudListener) {
  hudListeners.add(fn);
  return () => {
    hudListeners.delete(fn);
  };
}

export function setCursorState(intent: CursorIntent, label = "") {
  if (sceneState.cursorIntent === intent && sceneState.cursorLabel === label) return;
  sceneState.cursorIntent = intent;
  sceneState.cursorLabel = label;
  cursorListeners.forEach((fn) => fn());
}

export function subscribeCursor(fn: CursorListener) {
  cursorListeners.add(fn);
  return () => {
    cursorListeners.delete(fn);
  };
}
