import { SiteLink } from "@/components/site/chrome";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface ProjectItem {
  id: string;
  num: string;
  title: string;
  client: string;
  period: string;
  metric: string;
  summary: string;
  tags: string[];
  primaryImage: string;
  secondaryImage: string;
  folderBg: string;
  tabBg: string;
  folderFill: string;
}

const PROJECTS: ProjectItem[] = [
  {
    id: "healthcare-website-system",
    num: "01",
    title: "Healthcare Website System",
    client: "Healthcare",
    period: "Website + SEO",
    metric: "Patient enquiry flow",
    summary:
      "Built for patient enquiries with clear service paths, practitioner credibility, and fast mobile booking journeys.",
    tags: ["Website Design", "SEO Architecture", "Lead Flow"],
    primaryImage: "/website-design-3D.png",
    secondaryImage: "/website-design.png",
    folderBg:
      "linear-gradient(145deg, #E30613 0%, #B1050F 55%, #78040A 100%)",
    tabBg: "#E30613",
    folderFill: "#E30613",
  },
  {
    id: "real-estate-lead-page",
    num: "02",
    title: "Real Estate Lead Page",
    client: "Real Estate",
    period: "Landing Page",
    metric: "Property lead capture",
    summary:
      "Designed for property leads with offer-first copy, interactive floor-plan highlights, and zero-friction contact actions.",
    tags: ["Landing Page", "Conversion Copy", "Lead Capture"],
    primaryImage: "/landing-page-design-3D.png",
    secondaryImage: "/landing-page-design.png",
    folderBg:
      "linear-gradient(145deg, #CA0511 0%, #98040D 58%, #620309 100%)",
    tabBg: "#CA0511",
    folderFill: "#CA0511",
  },
  {
    id: "social-brand-kit",
    num: "03",
    title: "Social Brand Kit",
    client: "Branding",
    period: "Social Kit",
    metric: "Campaign-ready assets",
    summary:
      "Reusable campaign creatives, editorial post templates, and high-contrast promotional assets built for daily velocity.",
    tags: ["Brand System", "Ad Creatives", "Social Kits"],
    primaryImage: "/graphic-design-3D.png",
    secondaryImage: "/graphic-design.png",
    folderBg:
      "linear-gradient(145deg, #E81622 0%, #B60610 55%, #72040B 100%)",
    tabBg: "#E81622",
    folderFill: "#E81622",
  },
  {
    id: "meta-ads-campaign",
    num: "04",
    title: "Meta Ads Campaign",
    client: "Performance",
    period: "Meta Ads",
    metric: "Audience testing system",
    summary:
      "Structured audience testing, thumb-stopping campaign visuals, and a multi-step retargeting funnel engineered for ROAS.",
    tags: ["Meta Ads", "Funnel Strategy", "Retargeting"],
    primaryImage: "/Digital-marketing-3D.png",
    secondaryImage: "/digital-marketing.png",
    folderBg:
      "linear-gradient(145deg, #BE0611 0%, #8E040C 58%, #560308 100%)",
    tabBg: "#BE0611",
    folderFill: "#BE0611",
  },
  {
    id: "ecommerce-growth-build",
    num: "05",
    title: "E-commerce Growth Build",
    client: "E-commerce",
    period: "Website + Campaign",
    metric: "Storefront growth loop",
    summary:
      "Storefront UX and product-page conversion upgrades paired with paid acquisition and dynamic retargeting.",
    tags: ["Storefront UX", "Paid Traffic", "CRO"],
    primaryImage: "/social-media-management-3D.png",
    secondaryImage: "/social-media-management.png",
    folderBg:
      "linear-gradient(145deg, #E30613 0%, #A8050E 58%, #6C0309 100%)",
    tabBg: "#E30613",
    folderFill: "#E30613",
  },
  {
    id: "local-business-growth-story",
    num: "06",
    title: "Local Business Growth Story",
    client: "Local Business",
    period: "Full Growth System",
    metric: "Repeat enquiry engine",
    summary:
      "A sharper brand positioning, conversion-focused website, and repeatable enquiry pipeline built for predictable monthly leads.",
    tags: ["Positioning", "Website", "Growth Ops"],
    primaryImage: "/hero-growth-pulse-3d.png",
    secondaryImage: "/hero-growth-reactor-3d.png",
    folderBg:
      "linear-gradient(145deg, #D40612 0%, #9C040E 58%, #600309 100%)",
    tabBg: "#D40612",
    folderFill: "#D40612",
  },
];

function FolderCornerFillet({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 26 26"
      className="h-[26px] w-[26px] shrink-0 rotate-180"
    >
      <path d="M 26 0 L 0 0 C 14.365 0 26 11.635 26 26 Z" fill={color} />
    </svg>
  );
}

function ProjectFolderCard({
  project,
  onSelect,
  compact = false,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  compact?: boolean;
}) {
  return (
    <article
      onClick={() => onSelect(project)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(project);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View project ${project.title}`}
      className={`group relative w-full cursor-pointer select-none overflow-hidden [contain:layout_paint] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
        compact ? "min-h-[340px]" : "h-[480px] xl:h-[530px]"
      }`}
    >
      {/* Peeking document / mockup cards tucked into the top-right pocket */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-4 top-0 z-0 overflow-visible sm:right-7 ${
          compact
            ? "left-[44%] h-[160px]"
            : "left-[36%] h-[280px] xl:left-[35%]"
        }`}
      >
        <div className="absolute right-0 top-2 h-[145px] w-[72%] origin-bottom-right rotate-[-4deg] overflow-hidden rounded-[20px] border border-white/25 bg-[#0A0A0A] shadow-xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-3 group-hover:rotate-[-1.5deg] sm:h-[180px] lg:top-3 lg:h-[220px] lg:rounded-[24px]">
          <img
            src={project.secondaryImage}
            alt=""
            decoding="async"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-white/10" />
        </div>

        <div className="absolute left-0 top-5 h-[165px] w-[78%] origin-bottom-left rotate-[3deg] overflow-hidden rounded-[20px] border border-white/30 bg-[#111111] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-5 group-hover:rotate-[0.5deg] sm:h-[205px] lg:top-6 lg:h-[260px] lg:rounded-[24px]">
          <img
            src={project.primaryImage}
            alt=""
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-white/10" />
        </div>
      </div>

      {/* Physical folder tab + concave fillet + folder body */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
        {/* Top tab row */}
        <div className="flex w-full items-end pt-2">
          <div
            className="relative flex h-[44px] w-[48%] items-center gap-2.5 rounded-tl-[22px] rounded-tr-[22px] px-5 sm:w-[38%] sm:px-7 lg:h-[52px] lg:w-[33%] lg:rounded-tl-[30px] lg:rounded-tr-[30px]"
            style={{ backgroundColor: project.tabBg }}
          >
            <span className="font-display text-xs tracking-[0.18em] text-white/90 sm:text-sm">
              {project.num}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/60" />
            <span className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 sm:text-xs">
              {project.client}
            </span>
          </div>
          <div className="-ml-px mb-0 flex items-end">
            <FolderCornerFillet color={project.folderFill} />
          </div>
        </div>

        {/* Folder front face (solid gradient, zero runtime backdrop-blur for 60fps 3D scroll) */}
        <div
          className="relative flex-1 overflow-hidden rounded-b-[24px] rounded-tr-[24px] border border-white/20 shadow-[0_-14px_36px_-12px_rgba(0,0,0,0.85)] lg:rounded-b-[32px] lg:rounded-tr-[32px]"
          style={{ background: project.folderBg }}
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/45 via-white/20 to-transparent" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_90%,rgba(0,0,0,0.38),transparent_55%)]"
          />
        </div>
      </div>

      {/* Folder foreground content */}
      <div
        className={`relative z-20 flex h-full flex-col justify-between ${
          compact
            ? "px-5 pb-6 pt-[76px] sm:px-8 sm:pb-8 sm:pt-[86px]"
            : "px-8 pb-10 pt-[92px] lg:px-14 lg:pb-12 lg:pt-[108px]"
        }`}
      >
        <div className="max-w-2xl">
          <h3
            className={`font-display text-white text-balance transition-transform duration-300 group-hover:translate-x-1 ${
              compact
                ? "text-2xl sm:text-4xl"
                : "text-3xl lg:text-5xl xl:text-[3.35rem]"
            }`}
          >
            {project.title}
          </h3>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/90 sm:mt-5 sm:text-sm">
            <span className="font-medium">{project.client}</span>
            <span aria-hidden className="h-3.5 w-px bg-white/40" />
            <span className="text-white/85">{project.period}</span>
            <span aria-hidden className="h-3.5 w-px bg-white/40" />
            <span className="rounded-full bg-black/25 px-3 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/95">
              {project.metric}
            </span>
          </div>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {project.summary}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="border border-white/30 bg-black/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.09em] text-white sm:px-3.5 sm:py-2 sm:text-xs"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-3 border border-white/35 bg-black/25 px-4 py-2.5 text-xs font-medium text-white transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black sm:px-5 sm:py-3 sm:text-sm">
            View project
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProjectsShowcase({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndexRef = useRef(0);
  const scrollTriggerRef = useRef<{ start: number; end: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cancelled = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let gsapApi: (typeof import("gsap"))["gsap"] | null = null;
    let ScrollTriggerApi: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"] | null = null;
    let cleanupTimeline: (() => void) | null = null;
    let lastDesktop = desktopQuery.matches;

    const resetCards = () => {
      cardRefs.current.forEach((el) => {
        if (!el || !gsapApi) return;
        gsapApi.set(el, { clearProps: "transform,opacity,visibility" });
      });
    };

    const destroyAnimation = () => {
      cleanupTimeline?.();
      cleanupTimeline = null;
      scrollTriggerRef.current = null;
      resetCards();
    };

    const buildTimeline = () => {
      destroyAnimation();
      if (!gsapApi || !ScrollTriggerApi) return;

      if (!desktopQuery.matches || motionQuery.matches) {
        activeIndexRef.current = 0;
        setActiveIndex(0);
        return;
      }

      const cards = cardRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      if (cards.length < 2) return;

      ScrollTriggerApi.config({ ignoreMobileResize: true });

      cards.forEach((card, index) => {
        if (index === 0) {
          gsapApi?.set(card, {
            transformPerspective: 2800,
            y: 0,
            scale: 1,
            rotateX: 0,
            autoAlpha: 1,
            force3D: true,
            zIndex: 1,
          });
        } else {
          gsapApi?.set(card, {
            transformPerspective: 2800,
            y: 620,
            scale: 0.94,
            rotateX: -52,
            autoAlpha: 1,
            force3D: true,
            zIndex: index + 1,
          });
        }
      });

      const steps = cards.length - 1;
      const scrollDistance = () => Math.round(window.innerHeight * steps * 0.56);

      const tl = gsapApi.timeline({
        defaults: { ease: "power1.out", duration: 1 },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${scrollDistance()}`,
          pin,
          pinSpacing: true,
          scrub: 0.28,
          fastScrollEnd: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.max(0, Math.round(self.progress * steps)),
            );
            if (idx !== activeIndexRef.current) {
              activeIndexRef.current = idx;
              setActiveIndex(idx);
            }
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      for (let i = 1; i < cards.length; i += 1) {
        const position = i - 1;
        tl.to(
          cards[i],
          {
            y: Math.min(i * 10, 32),
            scale: 1,
            rotateX: 0,
            force3D: true,
            duration: 1,
          },
          position,
        );

        // Keep at most 2 previous layers visible behind the incoming folder so GPU compositing stays fast
        for (let prev = 0; prev < i; prev += 1) {
          const depth = i - prev;
          tl.to(
            cards[prev],
            {
              y: -Math.min(depth, 3) * 14,
              scale: Math.max(0.9, 1 - depth * 0.026),
              autoAlpha: depth >= 3 ? 0 : 1 - depth * 0.12,
              force3D: true,
              duration: 1,
            },
            position,
          );
        }
      }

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
        ScrollTriggerApi?.refresh();
        resizeTimer = null;
      }, 120);
    };

    const handleMotionChange = () => {
      buildTimeline();
    };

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

  const jumpToProject = (index: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const progress = PROJECTS.length > 1 ? index / (PROJECTS.length - 1) : 0;
    const targetY = st.start + (st.end - st.start) * progress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-white text-[#0A0A0A] transition-colors duration-300 dark:bg-black dark:text-white"
    >
      {/* Pure radial-gradient glow (zero CSS blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_18%,rgba(227,6,19,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_60%_45%_at_50%_18%,rgba(227,6,19,0.16),transparent_70%)]"
      />

      <div
        ref={pinRef}
        className="relative z-10 py-16 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:py-20"
      >
        <div className="page-shell flex w-full flex-col lg:flex-1 lg:justify-between">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613] dark:text-[#F9232F]">
                ◆ Portfolio / Selected Work
              </span>
              <Heading className="font-display mt-3 max-w-5xl text-[clamp(2rem,4.5vw,4.5rem)] text-[#0A0A0A] text-balance dark:text-white">
                Discover our{" "}
                <span className="italic text-[#E30613]">projects.</span>
              </Heading>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div className="hidden items-center gap-2 lg:flex">
                {PROJECTS.map((project, index) => {
                  const isActive = activeIndex === index;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => jumpToProject(index)}
                      aria-label={`Jump to project ${project.num}: ${project.title}`}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200 ${
                        isActive
                          ? "border-[#E30613] bg-[#E30613] text-white"
                          : "border-black/15 bg-black/[0.03] text-neutral-700 hover:border-black/35 hover:text-[#0A0A0A] dark:border-white/15 dark:bg-white/[0.03] dark:text-white/75 dark:hover:border-white/40 dark:hover:text-white"
                      }`}
                    >
                      {project.num}
                    </button>
                  );
                })}
              </div>

              <SiteLink
                href="/contact"
                className="text-sm text-neutral-600 transition-colors hover:text-[#0A0A0A] dark:text-[#B3B3B3] dark:hover:text-white"
              >
                Let's discuss your Problems!
                <ArrowUpRight className="ml-1.5 inline h-4 w-4" aria-hidden />
              </SiteLink>
            </div>
          </div>

          {/* Desktop: 3D stacked folder stage */}
          <div
            className="relative mt-10 hidden h-[540px] w-full items-center justify-center lg:flex xl:h-[580px]"
            style={{ perspective: "2800px" }}
          >
            {PROJECTS.map((project, index) => (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className="absolute inset-x-0 top-6 origin-bottom transform-gpu [backface-visibility:hidden] will-change-transform"
              >
                <ProjectFolderCard
                  project={project}
                  onSelect={setSelectedProject}
                />
              </div>
            ))}
          </div>

          {/* Mobile / Tablet: vertical stack of folder cards */}
          <div className="mt-10 grid gap-6 lg:hidden">
            {PROJECTS.map((project) => (
              <ProjectFolderCard
                key={project.id}
                project={project}
                onSelect={setSelectedProject}
                compact
              />
            ))}
          </div>

          {/* Bottom status rail on desktop */}
          <div className="mt-8 hidden items-center justify-between border-t border-black/10 pt-5 text-xs uppercase tracking-[0.22em] text-neutral-600 dark:border-white/10 dark:text-[#8E8E8E] lg:flex">
            <span>
              Project {PROJECTS[activeIndex]?.num ?? "01"} / 0{PROJECTS.length} —{" "}
              <span className="text-[#0A0A0A] dark:text-white">{PROJECTS[activeIndex]?.title}</span>
            </span>
            <span>Scroll to flip folders · Click any folder to inspect</span>
          </div>
        </div>
      </div>

      {/* Project quick-view dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
      >
        <DialogContent className="max-w-2xl overflow-hidden border-black/15 bg-white p-0 text-[#0A0A0A] dark:border-white/15 dark:bg-[#0B0B0B] dark:text-white">
          {selectedProject && (
            <div>
              <div className="relative h-60 w-full overflow-hidden border-b border-black/10 bg-black dark:border-white/10 sm:h-72">
                <img
                  src={selectedProject.primaryImage}
                  alt={selectedProject.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute left-6 top-5 flex items-center gap-2 rounded-full border border-[#E30613]/40 bg-black/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F9232F]">
                  <span>{selectedProject.num}</span>
                  <span>·</span>
                  <span>{selectedProject.client}</span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <DialogHeader className="text-left">
                  <div className="text-xs uppercase tracking-[0.2em] text-[#E30613] dark:text-[#F9232F]">
                    {selectedProject.period} · {selectedProject.metric}
                  </div>
                  <DialogTitle className="font-display mt-2 text-2xl text-[#0A0A0A] dark:text-white sm:text-3xl">
                    {selectedProject.title}
                  </DialogTitle>
                  <DialogDescription className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3] sm:text-base">
                    {selectedProject.summary}
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6 flex flex-wrap gap-2">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-black/15 bg-black/[0.03] px-3 py-1 text-xs text-neutral-800 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="text-xs uppercase tracking-[0.2em] text-neutral-600 transition-colors hover:text-[#0A0A0A] dark:text-[#B3B3B3] dark:hover:text-white"
                  >
                    Close preview
                  </button>
                  <SiteLink
                    href="/contact"
                    onClick={() => setSelectedProject(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E30613] px-6 py-3 text-sm font-medium text-white shadow-[0_0_40px_-10px_#E30613] transition hover:scale-[1.03]"
                  >
                    Start a similar project
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </SiteLink>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
