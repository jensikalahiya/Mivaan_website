import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Moon,
  Phone,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "@/lib/theme-context";

const FooterLayingStage = lazy(
  () => import("@/components/three/FooterLayingStage"),
);

export const LOGO_ASSETS = {
  mark: "/PNG/only-logo.png",
  lockupLight: "/PNG/light-side-logo.png",
  lockupDark: "/PNG/black-side-logo.png",
  stackedLight: "/PNG/light-logo.png",
  stackedDark: "/PNG/black-logo.png",
  wordmarkLight: "/PNG/name-light-logo.png",
  wordmarkDark: "/PNG/name-black-logo.png",
} as const;

/* ------------------------------- Site link ------------------------------- */
/** Routes "/#section" and "/page" hrefs through the SPA router so they work from any page. */
export function SiteLink({
  href,
  children,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
}) {
  if (!href.startsWith("/")) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  const [path, hash] = href.split("#");
  return (
    <Link to={(path || "/") as "/"} hash={hash} {...rest}>
      {children}
    </Link>
  );
}

/* ------------------------------ Reveal helper ------------------------------ */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: As = "div",
  onPointerEnter,
  onPointerLeave,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: React.ElementType;
  onPointerEnter?: React.PointerEventHandler<HTMLElement>;
  onPointerLeave?: React.PointerEventHandler<HTMLElement>;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <As
      ref={ref}
      style={{ animationDelay: `${delay}ms` }}
      className={`${shown ? "animate-fade-up" : "opacity-0"} ${className}`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </As>
  );
}

/* --------------------------------- Logo ---------------------------------- */
export function Logo({
  className = "",
  imageClassName = "h-10 sm:h-11",
  forceLight = false,
}: {
  className?: string;
  imageClassName?: string;
  forceLight?: boolean;
}) {
  return (
    <SiteLink
      href="/"
      aria-label="MIVAAN home"
      className={`inline-flex items-center group ${className}`}
    >
      {forceLight ? (
        <img
          src={LOGO_ASSETS.lockupLight}
          alt="MIVAAN Digital Solutions"
          decoding="async"
          className={`${imageClassName} w-auto max-w-[185px] object-contain transition duration-500 group-hover:scale-[1.03]`}
        />
      ) : (
        <>
          <img
            src={LOGO_ASSETS.lockupDark}
            alt="MIVAAN Digital Solutions"
            decoding="async"
            className={`${imageClassName} w-auto max-w-[185px] object-contain transition duration-500 group-hover:scale-[1.03] dark:hidden`}
          />
          <img
            src={LOGO_ASSETS.lockupLight}
            alt="MIVAAN Digital Solutions"
            decoding="async"
            className={`${imageClassName} hidden w-auto max-w-[185px] object-contain transition duration-500 group-hover:scale-[1.03] dark:block`}
          />
        </>
      )}
    </SiteLink>
  );
}

/* --------------------------------- Nav ---------------------------------- */
export function Nav() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const links = [
    ["Home", "/"],
    ["Services", "/services"],
    ["Work", "/work"],
    ["Pricing", "/pricing"],
    ["About", "/about"],
    ["Contact", "/contact"],
  ] as const;

  const socials = [
    ["Instagram", "https://www.instagram.com/mivaandigitalsolution?igsh=aXF1dTNkNnJ4ZXJi"],
    ["Facebook", "https://www.facebook.com/profile.php?id=61590979620794"],
  ] as const;

  const activeLabel =
    links.find(([, href]) => href === pathname)?.[0] ?? "Home";

  return (
    <>
      {/* Sticky top-left floating logo tab */}
      {/* <div className="fixed left-4 top-0 z-40 sm:left-8">
        <div className="inline-flex items-center rounded-b-2xl border-x border-b border-white/10 bg-[#0A0A0A]/95 px-4 py-2.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.55)] backdrop-blur-md sm:px-5 sm:py-3">
          <Logo forceLight imageClassName="h-8 sm:h-9" />
        </div>
      </div> */}

      {/* Floating bottom-center pill menu with left mark logo + right theme button (Desktop & Mobile) */}
      <div
        ref={menuRef}
        className="fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-end gap-2 sm:gap-2.5"
      >
        <SiteLink
          href="/"
          aria-label="MIVAAN home"
          onClick={() => setOpen(false)}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white/95 shadow-[0_18px_45px_rgba(0,0,0,0.14)] backdrop-blur-md transition-all duration-300 hover:scale-[1.04] hover:border-[#E30613]/50 dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)] dark:hover:border-[#E30613]/60"
        >
          <img
            src={LOGO_ASSETS.mark}
            alt="MIVAAN"
            decoding="async"
            className="h-8 w-8 object-contain"
          />
        </SiteLink>

        <div className={open ? "w-[min(320px,calc(100vw-8.25rem))]" : ""}>
          {open && (
            <div
              role="dialog"
              aria-label="Site navigation"
              className="rounded-[28px] border border-black/10 bg-white/85 p-2.5 text-[#111111] shadow-[0_30px_90px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition-colors duration-300 dark:border-white/15 dark:bg-[#1C1C1C]/82 dark:text-white dark:shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
            >
              <div className="px-4 pb-4 pt-3">
                <span className="text-xs font-medium text-black/50 dark:text-white/55">
                  Menu
                </span>
                <nav className="mt-3 flex flex-col gap-1.5">
                  {links.map(([label, href]) => {
                    const active = pathname === href;
                    return (
                      <SiteLink
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`w-fit text-[17px] font-semibold tracking-[-0.01em] transition-colors duration-200 ${
                          active
                            ? "text-[#111111] dark:text-white"
                            : "text-[#111111]/75 hover:text-[#111111] dark:text-white/80 dark:hover:text-white"
                        }`}
                      >
                        {label}
                      </SiteLink>
                    );
                  })}
                </nav>

                <div className="my-5 h-px bg-black/10 dark:bg-white/15" />

                <div className="text-xs font-medium text-black/50 dark:text-white/55">
                  Social
                </div>
                <div className="mt-3 flex flex-col gap-1.5">
                  {socials.map(([label, href]) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setOpen(false)}
                      className="w-fit text-[15px] font-medium text-[#111111]/85 transition-colors duration-200 hover:text-[#111111] dark:text-white/90 dark:hover:text-white"
                    >
                      {label}
                    </a>
                  ))}
                </div>

                <SiteLink
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="mt-6 flex w-full items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#E30613] dark:bg-white dark:text-[#111111] dark:hover:bg-white/90"
                >
                  Get a Quote
                </SiteLink>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-full items-center justify-between rounded-full border border-black/10 bg-black/[0.04] pl-5 pr-1.5 text-[#111111] transition-colors hover:bg-black/[0.07] dark:border-white/10 dark:bg-[#141414] dark:text-white dark:hover:bg-[#191919]"
              >
                <span className="text-sm font-medium text-[#111111] dark:text-white">
                  Menu
                </span>
                <span className="flex items-center gap-3">
                  <span aria-hidden="true" className="relative block h-3.5 w-3.5">
                    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 rotate-45 bg-[#111111]/85 dark:bg-white/85" />
                    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 -rotate-45 bg-[#111111]/85 dark:bg-white/85" />
                  </span>
                  <span className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-[#111111]">
                    Close
                  </span>
                </span>
              </button>
            </div>
          )}

          {!open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open navigation menu"
              className="flex h-11 min-w-[200px] items-center justify-between gap-4 rounded-full border border-black/10 bg-white/95 pl-4 pr-1.5 text-[#111111] shadow-[0_18px_45px_rgba(0,0,0,0.14)] backdrop-blur-md transition-transform duration-300 hover:scale-[1.02] dark:border-white/10 dark:bg-[#1A1A1A] dark:text-white dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)] sm:min-w-[236px] sm:gap-6 sm:pl-5"
            >
              <span className="text-sm font-medium text-[#111111] dark:text-white">
                Menu
              </span>
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className="flex w-5 flex-col gap-[4px]">
                  <span className="h-px w-full bg-[#111111]/85 dark:bg-white/85" />
                  <span className="h-px w-full bg-[#111111]/85 dark:bg-white/85" />
                  <span className="h-px w-full bg-[#111111]/85 dark:bg-white/85" />
                </span>
                <span className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-[#111111]">
                  {activeLabel}
                </span>
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to white theme" : "Switch to black theme"}
          title={isDark ? "Switch to white theme" : "Switch to black theme"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white/95 text-[#111111] shadow-[0_18px_45px_rgba(0,0,0,0.14)] backdrop-blur-md transition-all duration-300 hover:scale-[1.04] hover:border-[#E30613]/50 hover:text-[#E30613] dark:border-white/10 dark:bg-[#1A1A1A] dark:text-white dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)] dark:hover:border-[#E30613]/60 dark:hover:text-[#F9232F]"
        >
          {isDark ? (
            <Sun className="h-4 w-4" aria-hidden />
          ) : (
            <Moon className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>
    </>
  );
}

/* -------------------------------- Contact -------------------------------- */
export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const [sent, setSent] = useState(false);
  const Heading = headingLevel;
  return (
    <section id="contact" className="relative overflow-hidden bg-white py-16 transition-colors duration-300 dark:bg-[#0A0A0A] md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[120vw] max-w-[800px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(227,6,19,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(227,6,19,0.16),transparent_70%)]"
      />
      <div className="page-shell relative">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#E30613] dark:text-[#F9232F]">
                ◆ Let's build
              </span>
              <Heading className="font-display mt-4 text-[clamp(1.5rem,4.0vw,4.0rem)] text-[#0A0A0A] text-balance dark:text-white">
                Let's discuss
                <br />
                <span className="text-[#E30613]">your Problems!</span>
              </Heading>
              <p className="mt-6 max-w-md leading-relaxed text-neutral-600 dark:text-[#B3B3B3]">
                Tell us about your team, your ambitions and your timeline. We reply within one
                business day.
              </p>
            </Reveal>

            <Reveal delay={120} className="mt-10 space-y-5 md:mt-12">
              {[
                ["Email", "mivaanmarketing@gmail.com", "mailto:mivaanmarketing@gmail.com"],
                ["Mobile", "9712962862 / 9067853260", "tel:+919712962862"],
                [
                  "Studio",
                  "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510",
                  "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510",
                ],
                ["Hours", "Mon - Fri · 9am to 6pm IST"],
              ].map(([k, v, href]) => (
                <div
                  key={k}
                  className="flex flex-col gap-2 border-t border-black/10 pt-5 dark:border-white/10 sm:flex-row sm:items-start sm:gap-6"
                >
                  <span className="w-20 shrink-0 text-xs uppercase tracking-[0.25em] text-neutral-500 dark:text-[#737373]">
                    {k}
                  </span>
                  {href ? (
                    <a
                      href={href}
                      target={k === "Studio" ? "_blank" : undefined}
                      rel={k === "Studio" ? "noreferrer" : undefined}
                      className="break-words text-[#0A0A0A] underline-offset-4 transition-colors hover:text-[#E30613] hover:underline dark:text-white"
                    >
                      {v}
                    </a>
                  ) : (
                    <span className="break-words text-[#0A0A0A] dark:text-white">{v}</span>
                  )}
                </div>
              ))}
            </Reveal>
          </div>

          <Reveal delay={200}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-6 rounded-2xl border border-black/10 bg-[#FAFAFA] p-5 transition-colors duration-300 dark:border-white/10 dark:bg-[#101010] sm:p-8 md:p-10"
            >
              {[
                ["Name", "name", "text", "Your full name"],
                ["Email", "email", "email", "you@company.com"],
                ["Company", "company", "text", "Optional"],
              ].map(([l, n, t, p]) => (
                <div key={n}>
                  <label className="text-xs uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3] sm:tracking-[0.25em]">
                    {l}
                  </label>
                  <input
                    type={t}
                    name={n}
                    placeholder={p}
                    required={n !== "company"}
                    className="mt-2 w-full bg-transparent border-b border-black/15 py-3 text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none focus:border-[#E30613] transition-colors dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3] sm:tracking-[0.25em]">
                  Budget
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["< 10k", "10–30k", "30–80k", "80k+"].map((b) => (
                    <label key={b} className="cursor-pointer">
                      <input type="radio" name="budget" className="peer sr-only" />
                      <span className="inline-block rounded-full border border-black/15 px-3 py-1.5 text-sm text-neutral-700 transition peer-checked:border-[#E30613] peer-checked:bg-[#E30613] peer-checked:text-white dark:border-white/15 dark:text-[#B3B3B3] sm:px-4">
                        {b}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-neutral-600 dark:text-[#B3B3B3] sm:tracking-[0.25em]">
                  Project
                </label>
                <textarea
                  name="project"
                  rows={4}
                  placeholder="A few lines about what you want to build…"
                  className="mt-2 w-full bg-transparent border-b border-black/15 py-3 text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none focus:border-[#E30613] transition-colors resize-none dark:border-white/15 dark:text-white dark:placeholder:text-[#555]"
                />
              </div>
              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#E30613] px-7 py-4 text-sm font-medium text-white shadow-[0_0_60px_-15px_#E30613] hover:shadow-[0_0_80px_-5px_#E30613] transition-all"
              >
                {sent ? "Message sent ✓" : "Send Inquiry"}
                {!sent && (
                  <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                )}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Footer -------------------------------- */
export function Footer() {
  const studioLinks = [
    ["Services", "/services"],
    ["Work", "/work"],
    ["Pricing", "/pricing"],
    ["About", "/about"],
  ];
  const contactItems: Array<{
    label: string;
    value: string;
    href: string;
    icon: LucideIcon;
  }> = [
    {
      label: "Email",
      value: "mivaanmarketing@gmail.com",
      href: "mailto:mivaanmarketing@gmail.com",
      icon: Mail,
    },
    {
      label: "Mobile",
      value: "9712962862 / 9067853260",
      href: "tel:+919712962862",
      icon: Phone,
    },
    {
      label: "Address",
      value:
        "304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510",
      href: "https://www.google.com/maps/search/?api=1&query=304%2C%20Oberon%20Business%20Hub%2C%20Near%20Monarch%20Circle%2C%20Pal%20Gam%2C%20Adajan%2C%20Surat%2C%20Gujarat%20394510",
      icon: MapPin,
    },
  ];
  const socialItems: Array<{
    label: string;
    href: string;
    icon: LucideIcon;
  }> = [
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61590979620794",
      icon: Facebook,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/mivaandigitalsolution?igsh=aXF1dTNkNnJ4ZXJi",
      icon: Instagram,
    },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-black/10 bg-white pb-24 pt-14 transition-colors duration-300 dark:border-white/10 dark:bg-black md:pb-28 md:pt-20">
      <div className="page-shell">
        <div className="mb-10 flex flex-col gap-6 border-b border-black/10 pb-8 dark:border-white/10 sm:mb-12 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:pb-10">
          <div className="lg:max-w-md lg:shrink-0">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">
              MIVAAN Digital Solutions
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3]">
              Strategy, design and campaigns that give ambitious brands a clearer route to growth.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="order-3 -mb-8 h-[116px] w-full sm:h-[132px] lg:order-2 lg:-mb-10 lg:h-[144px] lg:min-w-[260px] lg:flex-1" />
            }
          >
            <FooterLayingStage className="order-3 -mb-8 h-[116px] w-full sm:h-[132px] lg:order-2 lg:-mb-10 lg:h-[144px] lg:min-w-[260px] lg:flex-1" />
          </Suspense>
          <SiteLink
            href="/contact"
            className="order-2 group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-black/20 px-5 py-3 text-sm font-medium text-[#0A0A0A] transition hover:border-[#E30613] hover:bg-[#E30613] hover:text-white dark:border-white/20 dark:text-white lg:order-3"
          >
            Start a conversation
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </SiteLink>
        </div>
        <div className="grid gap-12 border-b border-black/10 pb-12 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.8fr_1.45fr_0.7fr] lg:gap-12">
          <div>
            <Logo imageClassName="h-10 sm:h-11" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-600 dark:text-[#B3B3B3] sm:mt-6">
              MIVAAN is a growth-focused digital partner for brands ready to turn attention into a
              meaningful pipeline.
            </p>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">
              Explore
            </div>
            <ul className="mt-5 space-y-3 sm:mt-6">
              {studioLinks.map(([item, href]) => (
                <li key={item}>
                  <SiteLink
                    href={href}
                    className="text-sm text-neutral-700 transition-colors hover:text-[#0A0A0A] dark:text-[#D8D8D8] dark:hover:text-white"
                  >
                    {item}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">
              Contact
            </div>
            <ul className="mt-5 space-y-4 sm:mt-6">
              {contactItems.map(({ label, value, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="group flex min-w-0 items-start gap-3 text-sm text-neutral-700 transition-colors hover:text-[#0A0A0A] dark:text-[#D8D8D8] dark:hover:text-white"
                    target={label === "Address" ? "_blank" : undefined}
                    rel={label === "Address" ? "noreferrer" : undefined}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-[#E30613] transition-colors group-hover:border-[#E30613]/60 group-hover:bg-[#E30613] group-hover:text-white dark:border-white/10 dark:bg-white/[0.03]">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 break-words pt-1.5">{value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">
              Connect
            </div>
            <div className="mt-5 flex flex-wrap gap-3 sm:mt-6">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={label}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-neutral-700 transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] hover:text-white dark:border-white/10 dark:bg-white/[0.03] dark:text-[#D8D8D8]"
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>

          <div className="relative overflow-hidden  px-6 py-8   ">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0,transparent_72%)]"
          />
          <img
            src={LOGO_ASSETS.wordmarkDark}
            alt="MIVAAN Digital Solutions"
            loading="lazy"
            decoding="async"
            className="relative z-10 mx-auto block h-auto w-full max-w-4xl object-contain opacity-95 dark:hidden"
          />
          <img
            src={LOGO_ASSETS.wordmarkLight}
            alt="MIVAAN Digital Solutions"
            loading="lazy"
            decoding="async"
            className="relative z-10 mx-auto hidden h-auto w-full max-w-4xl object-contain opacity-95 dark:block"
          />
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-[#E30613]/50 to-transparent" />

        <div className="mt-8 flex flex-col items-start justify-between gap-4 pt-6 text-xs text-neutral-600 dark:text-[#737373] sm:flex-row sm:flex-wrap sm:items-center">
          <span>© {new Date().getFullYear()} MIVAAN Digital Solutions. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SiteLink href="/about" className="transition-colors hover:text-[#0A0A0A] dark:hover:text-white">
              About MIVAAN
            </SiteLink>
            <SiteLink href="/contact" className="transition-colors hover:text-[#0A0A0A] dark:hover:text-white">
              Get in touch
            </SiteLink>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" />
              Available for projects
            </span>
          </div>
        </div>

      
      </div>
    </footer>
  );
}
