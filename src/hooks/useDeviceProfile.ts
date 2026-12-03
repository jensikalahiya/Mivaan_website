import { useEffect, useState } from "react";

export interface DeviceProfile {
  isMobile: boolean;
  isLowTier: boolean;
  prefersReducedMotion: boolean;
  isTouch: boolean;
}

function getInitialProfile(): DeviceProfile {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isLowTier: false,
      prefersReducedMotion: false,
      isTouch: false,
    };
  }

  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch =
    window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const mem =
    typeof navigator !== "undefined" && "deviceMemory" in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4)
      : 4;
  const isLowTier = cores <= 4 || mem <= 4 || isMobile;

  return { isMobile, isLowTier, prefersReducedMotion, isTouch };
}

/**
 * Detects viewport tier, coarse pointer/touch input, hardware tier, and reduced-motion
 * preferences to scale Three.js segment counts, particle budgets, and cursor behavior.
 */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(getInitialProfile);

  useEffect(() => {
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touchMq = window.matchMedia("(pointer: coarse)");

    const update = () => setProfile(getInitialProfile());
    mobileMq.addEventListener("change", update);
    motionMq.addEventListener("change", update);
    touchMq.addEventListener("change", update);

    return () => {
      mobileMq.removeEventListener("change", update);
      motionMq.removeEventListener("change", update);
      touchMq.removeEventListener("change", update);
    };
  }, []);

  return profile;
}
