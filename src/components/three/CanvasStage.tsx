import { Canvas } from "@react-three/fiber";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { getScenePalette } from "@/styles/theme";
import { SceneDirector } from "./SceneDirector";

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Lazy-loaded WebGL stage scoped directly behind the Hero sticky viewport.
 * Automatically pauses rendering when scrolled off-screen or when tab is hidden.
 */
export default function CanvasStage({
  active = true,
  className = "pointer-events-none absolute inset-0 z-[15] overflow-hidden transition-opacity duration-500",
}: {
  active?: boolean;
  className?: string;
}) {
  const { isMobile, isLowTier, prefersReducedMotion } = useDeviceProfile();
  const [hiddenTab, setHiddenTab] = useState(false);

  const palette = useMemo(() => getScenePalette("dark"), []);

  useEffect(() => {
    const onVisibility = () => {
      setHiddenTab(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const eventSource =
    typeof document !== "undefined" ? document.body : undefined;

  return (
    <WebGLErrorBoundary>
      <div
        aria-hidden="true"
        className={`${className} ${active ? "opacity-90" : "opacity-0"}`}
      >
        <Canvas
          dpr={[1, 1.5]}
          frameloop={
            hiddenTab || !active
              ? "never"
              : prefersReducedMotion
                ? "demand"
                : "always"
          }
          camera={{ position: [0, 0, 6.4], fov: 44, near: 0.1, far: 45 }}
          gl={{
            antialias: !isLowTier,
            alpha: true,
            powerPreference: "high-performance",
          }}
          eventSource={eventSource}
          eventPrefix="client"
        >
          <SceneDirector
            palette={palette}
            reducedMotion={prefersReducedMotion}
            lowDetail={isMobile || isLowTier}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
