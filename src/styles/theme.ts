import type { Theme } from "@/lib/theme-context";

/**
 * Exact MIVAAN brand hex palette extracted from the existing codebase and styles.css.
 * Three.js materials, studio Lightformers, and shaders read strictly from these values.
 */
export const BRAND_HEX = {
  red950: "#98040D",
  red800: "#B1050F",
  red700: "#CA0511",
  red600: "#E30613",
  red500: "#F90A18",
  red400: "#F9232F",
  red300: "#FA3C47",
  redBright: "#FF3B28",
  white: "#FFFFFF",
  offWhite: "#FAFAFA",
  softTint: "#FFF5F5",
  silver: "#D8D8D8",
  mutedLight: "#B3B3B3",
  black: "#000000",
  ink: "#0A0A0A",
  obsidian: "#111111",
  charcoal: "#1C1C1C",
  crimsonDeep: "#7C0000",
  crimsonMid: "#AE0000",
  crimsonVivid: "#DC1818",
} as const;

export interface ScenePalette {
  canvasTint: string;
  primaryAccent: string;
  brightAccent: string;
  deepAccent: string;
  metalBase: string;
  glassTint: string;
  clayBase: string;
  particlePrimary: string;
  particleSecondary: string;
  rimLight: string;
  fillLight: string;
}

/** Reads live CSS variables when available, falling back strictly to extracted brand hexes. */
export function readBrandCssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

/** Derives theme-locked Three.js material and lighting colors strictly from the brand palette. */
export function getScenePalette(theme: Theme): ScenePalette {
  const redPrimary = readBrandCssVar("--brand-red-600", BRAND_HEX.red600);
  const redBright = readBrandCssVar("--brand-red-400", BRAND_HEX.red400);
  const redDeep = readBrandCssVar("--brand-red-950", BRAND_HEX.red950);

  if (theme === "dark") {
    return {
      canvasTint: BRAND_HEX.black,
      primaryAccent: redPrimary,
      brightAccent: redBright,
      deepAccent: redDeep,
      metalBase: BRAND_HEX.obsidian,
      glassTint: BRAND_HEX.white,
      clayBase: BRAND_HEX.charcoal,
      particlePrimary: redPrimary,
      particleSecondary: BRAND_HEX.silver,
      rimLight: redBright,
      fillLight: BRAND_HEX.white,
    };
  }

  return {
    canvasTint: BRAND_HEX.white,
    primaryAccent: redPrimary,
    brightAccent: redBright,
    deepAccent: redDeep,
    metalBase: BRAND_HEX.offWhite,
    glassTint: BRAND_HEX.white,
    clayBase: BRAND_HEX.ink,
    particlePrimary: redPrimary,
    particleSecondary: BRAND_HEX.ink,
    rimLight: redPrimary,
    fillLight: BRAND_HEX.offWhite,
  };
}

/**
 * Editable animation timing & motion speed configuration.
 * Adjust these multipliers to customize global 3D motion & transition cadence.
 */
export const MOTION_CONFIG = {
  scrollScrubDuration: 0.45,
  morphSpeed: 1.0,
  particleDriftSpeed: 0.35,
  burstDecayRate: 2.2,
  magneticStrength: 0.28,
} as const;
