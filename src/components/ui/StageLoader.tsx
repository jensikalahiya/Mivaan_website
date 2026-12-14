/**
 * Minimal, non-blocking Suspense loading indicators for lazy routes, sections, and 3D stages.
 */
export function StageLoader({
  label = "Loading 3D scene",
  className = "h-full min-h-[260px] w-full",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`pointer-events-none flex items-center justify-center ${className}`}
    >
      <div className="inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-600 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-black/70 dark:text-white/75">
        <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#E30613]/25 border-t-[#E30613]" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function SectionSkeleton({
  minHeight = "min-h-[60svh]",
}: {
  minHeight?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`w-full bg-white transition-colors duration-300 dark:bg-black ${minHeight}`}
    />
  );
}

export function PageRouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="flex min-h-[72svh] items-center justify-center bg-white transition-colors duration-300 dark:bg-black"
    >
      <StageLoader label="Loading page" className="min-h-0 w-auto" />
    </div>
  );
}
