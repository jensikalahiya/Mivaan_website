import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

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
}: {
  className?: string;
  imageClassName?: string;
}) {
  return (
    <SiteLink
      href="/"
      aria-label="MIVAAN home"
      className={`inline-flex items-center group ${className}`}
    >
      <img
        src={LOGO_ASSETS.lockupLight}
        alt="MIVAAN Digital Solutions"
        decoding="async"
        className={`${imageClassName} w-auto max-w-[185px] object-contain drop-shadow-[0_0_22px_rgba(227,6,19,0.22)] transition duration-500 group-hover:scale-[1.03]`}
      />
    </SiteLink>
  );
}

/* --------------------------------- Nav ---------------------------------- */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [
    ["Home", "/"],
    ["Services", "/services"],
    ["Work", "/work"],
    ["Pricing", "/pricing"],
    ["About", "/about"],
    ["Contact", "/contact"],
  ];
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-black/88 backdrop-blur-md border-b border-[#E30613]/40"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="page-shell flex items-center justify-between py-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-9">
          {links.map(([l, h]) => {
            const active = pathname === h;
            return (
              <SiteLink
                key={h}
                href={h}
                aria-current={active ? "page" : undefined}
                className={`relative text-sm transition-colors duration-300 after:absolute after:left-0 after:-bottom-1.5 after:h-px after:bg-[#E30613] after:transition-all after:duration-500 ${
                  active
                    ? "text-white after:w-full"
                    : "text-[#B3B3B3] hover:text-white after:w-0 hover:after:w-full"
                }`}
              >
                {l}
              </SiteLink>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <SiteLink
            href="/contact"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_40px_-10px_#E30613] hover:shadow-[0_0_60px_-5px_#E30613] hover:scale-[1.03] transition-all duration-300"
          >
            Get a Quote
            <span aria-hidden>→</span>
          </SiteLink>
          <button
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden grid h-10 w-10 place-items-center rounded-md border border-white/15"
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 top-0 h-px w-full bg-white transition-all ${
                  open ? "translate-y-1.5 rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 bottom-0 h-px w-full bg-white transition-all ${
                  open ? "-translate-y-1 -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>
      {/* Mobile drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-500 ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        } bg-black/95 border-t border-white/10`}
      >
        <div className="px-6 py-6 flex flex-col gap-4">
          {links.map(([l, h]) => (
            <SiteLink
              key={h}
              href={h}
              onClick={() => setOpen(false)}
              className="text-lg font-display text-white"
            >
              {l}
            </SiteLink>
          ))}
          <SiteLink
            href="/contact"
            onClick={() => setOpen(false)}
            aria-label="Get a Quote"
            className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-[0px] font-medium text-white after:text-sm after:content-[\'Get_a_Quote\']"
          >
            Start a Project →
          </SiteLink>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------- Contact -------------------------------- */
export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const [sent, setSent] = useState(false);
  const Heading = headingLevel;
  return (
    <section id="contact" className="relative overflow-hidden bg-[#0A0A0A] py-16 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[120vw] max-w-[800px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(227,6,19,0.16),transparent_70%)]"
      />
      <div className="page-shell relative">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
                ◆ Let's build
              </span>
              <Heading className="font-display mt-4 text-[clamp(1.5rem,4.0vw,4.0rem)] text-white text-balance">
                Let's discuss
                <br />
                <span className="text-[#E30613]">your Problems!</span>
              </Heading>
              <p className="mt-6 text-[#B3B3B3] leading-relaxed max-w-md">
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
                  className="flex flex-col gap-2 border-t border-white/10 pt-5 sm:flex-row sm:items-start sm:gap-6"
                >
                  <span className="w-20 shrink-0 text-xs uppercase tracking-[0.25em] text-[#B3B3B3]">
                    {k}
                  </span>
                  {href ? (
                    <a
                      href={href}
                      target={k === "Studio" ? "_blank" : undefined}
                      rel={k === "Studio" ? "noreferrer" : undefined}
                      className="break-words text-white underline-offset-4 transition-colors hover:text-[#E30613] hover:underline"
                    >
                      {v}
                    </a>
                  ) : (
                    <span className="break-words text-white">{v}</span>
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
              className="space-y-6 rounded-2xl border border-white/10 bg-[#060606]/90 p-5 sm:p-8 md:p-10"
            >
              {[
                ["Name", "name", "text", "Your full name"],
                ["Email", "email", "email", "you@company.com"],
                ["Company", "company", "text", "Optional"],
              ].map(([l, n, t, p]) => (
                <div key={n}>
                  <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">
                    {l}
                  </label>
                  <input
                    type={t}
                    name={n}
                    placeholder={p}
                    required={n !== "company"}
                    className="mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">
                  Budget
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["< 10k", "10–30k", "30–80k", "80k+"].map((b) => (
                    <label key={b} className="cursor-pointer">
                      <input type="radio" name="budget" className="peer sr-only" />
                      <span className="inline-block rounded-full border border-white/20 px-3 py-1.5 text-sm text-[#B3B3B3] transition peer-checked:border-[#E30613] peer-checked:bg-[#E30613] peer-checked:text-white sm:px-4">
                        {b}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-[#B3B3B3] sm:tracking-[0.25em]">
                  Project
                </label>
                <textarea
                  name="project"
                  rows={4}
                  placeholder="A few lines about what you want to build…"
                  className="mt-2 w-full bg-transparent border-b border-white/15 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#E30613] transition-colors resize-none"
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
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#060606] pb-10 pt-14 md:pb-14 md:pt-20">
      <div className="page-shell">
        <div className="mb-10 flex flex-col gap-6 border-b border-white/10 pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:pb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E30613]">
              MIVAAN Digital Solutions
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#B3B3B3]">
              Strategy, design and campaigns that give ambitious brands a clearer route to growth.
            </p>
          </div>
          <SiteLink
            href="/contact"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:border-[#E30613] hover:bg-[#E30613]"
          >
            Start a conversation
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </SiteLink>
        </div>
        <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.8fr_1.45fr_0.7fr] lg:gap-12">
          <div>
            <Logo imageClassName="h-10 sm:h-11" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#B3B3B3] sm:mt-6">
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
                    className="text-sm text-white/80 transition-colors hover:text-white"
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
                    className="group flex min-w-0 items-start gap-3 text-sm text-white/80 transition-colors hover:text-white"
                    target={label === "Address" ? "_blank" : undefined}
                    rel={label === "Address" ? "noreferrer" : undefined}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-[#E30613] transition-colors group-hover:border-[#E30613]/60 group-hover:bg-[#E30613] group-hover:text-white">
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
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 transition-colors hover:border-[#E30613]/60 hover:bg-[#E30613] hover:text-white"
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-[#E30613]/50 to-transparent" />

        <div className="mt-8 flex flex-col items-start justify-between gap-4 pt-6 text-xs text-[#B3B3B3] sm:flex-row sm:flex-wrap sm:items-center">
          <span>© {new Date().getFullYear()} MIVAAN Digital Solutions. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SiteLink href="/about" className="hover:text-white transition-colors">
              About MIVAAN
            </SiteLink>
            <SiteLink href="/contact" className="hover:text-white transition-colors">
              Get in touch
            </SiteLink>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E30613] animate-pulse-red" />
              Available for projects
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-18 select-none pb-2 text-center md:mt-16"
        >
          <span className="font-display block w-full bg-[linear-gradient(180deg,#FF3B28_0%,#E30613_48%,#8C0810_100%)] bg-clip-text text-[clamp(4.4rem,18.2vw,18.5rem)] leading-[0.95] tracking-[-0.02em] text-transparent">
            MIVAAN
          </span>
        </div>
      </div>
    </footer>
  );
}
