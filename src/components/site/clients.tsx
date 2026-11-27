import { useEffect, useRef, useState } from "react";

interface ClientLogo {
  name: string;
  src: string;
}

const ROW_ONE_LOGOS: ClientLogo[] = [
  { name: "Vini", src: "/clients/vini.png" },
  { name: "Boyer Construction", src: "/clients/boyer.png" },
  { name: "Sodiva", src: "/clients/sodiva.png" },
  { name: "Socredo", src: "/clients/socredo.png" },
  { name: "Banque de Tahiti", src: "/clients/banque-de-tahiti.png" },
  { name: "Brasserie de Tahiti", src: "/clients/brasserie-de-tahiti.png" },
  { name: "Motulink", src: "/clients/motulink.png" },
  { name: "Mobil", src: "/clients/mobil.png" },
  { name: "EDT", src: "/clients/edt.png" },
  { name: "CCC", src: "/clients/ccc.png" },
  { name: "OSB", src: "/clients/osb.png" },
  { name: "Anset", src: "/clients/anset.png" },
  { name: "Air Moana", src: "/clients/air-moana.png" },
  { name: "Fare Rata", src: "/clients/fare-rata.png" },
  { name: "Super U", src: "/clients/super-u.png" },
  { name: "ST R", src: "/clients/st-r.png" },
];

const ROW_TWO_LOGOS: ClientLogo[] = [
  { name: "CPS TFT", src: "/clients/cps-tft.png" },
  { name: "DGEE", src: "/clients/dgee.png" },
  { name: "DSI", src: "/clients/dsi.png" },
  { name: "DGAE", src: "/clients/dgae.png" },
  { name: "DTT", src: "/clients/dtt.png" },
  { name: "Puna", src: "/clients/puna.png" },
  { name: "OPH", src: "/clients/oph.png" },
  { name: "CAPL", src: "/clients/capl.png" },
  { name: "Faa'a", src: "/clients/faaa.png" },
  { name: "DRM", src: "/clients/drm.png" },
  { name: "DPAM", src: "/clients/dpam.png" },
  { name: "DICP", src: "/clients/dicp.png" },
  { name: "DCO", src: "/clients/dco.png" },
  { name: "Haut-Commissariat", src: "/clients/haut-commissariat.png" },
  { name: "DAF", src: "/clients/daf.png" },
  { name: "CPS", src: "/clients/cps.png" },
];

const HEADLINE_WORDS: Array<{ text: string; accent?: boolean }> = [
  { text: "They" },
  { text: "trust" },
  { text: "us.", accent: true },
];

function LogoMarqueeRow({
  logos,
  reverse = false,
}: {
  logos: ClientLogo[];
  reverse?: boolean;
}) {
  return (
    <div className="group flex overflow-hidden py-2">
      <ul
        className={`flex w-max shrink-0 items-center ${
          reverse ? "animate-marquee-reverse" : "animate-marquee-clients"
        } group-hover:[animation-play-state:paused]`}
      >
        {[...logos, ...logos].map((logo, index) => (
          <li
            key={`${logo.name}-${index}`}
            className="flex shrink-0 items-center justify-center px-7 sm:px-10 md:px-12"
          >
            <img
              src={logo.src}
              alt={index < logos.length ? logo.name : ""}
              aria-hidden={index >= logos.length}
              width={552}
              height={392}
              loading="lazy"
              decoding="async"
              className="h-[74px] w-[112px] object-contain opacity-65 invert brightness-110 contrast-110 transition-opacity duration-300 hover:opacity-100 sm:h-[88px] sm:w-[132px] md:h-[97px] md:w-[138px]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrustedClients() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="clients"
      ref={sectionRef}
      className="relative overflow-hidden border-y border-white/10 bg-[#050505] py-20 md:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_50%,rgba(227,6,19,0.09),transparent_72%)]"
      />

      <div className="page-shell relative z-10 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#F9232F]">
          ◆ Trusted Partners
        </span>

        <h2 className="font-display mt-4 text-center text-[clamp(2.25rem,5.2vw,5rem)] text-white">
          {HEADLINE_WORDS.map((word, index) => (
            <span
              key={word.text}
              style={{ transitionDelay: `${index * 90}ms` }}
              className={`mr-[0.24em] inline-block transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] last:mr-0 ${
                visible ? "translate-y-0 opacity-100" : "translate-y-7 opacity-0"
              } ${word.accent ? "italic text-[#E30613]" : "text-white"}`}
            >
              {word.text}
            </span>
          ))}
        </h2>
      </div>

      {/* Dual counter-scrolling logo rows with smooth horizontal edge fade mask */}
      <div
        className={`relative z-10 mt-12 flex flex-col gap-6 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] md:mt-16 md:gap-8 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
        style={{
          transitionDelay: "220ms",
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 4%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, rgba(0,0,0,0) 96%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 4%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, rgba(0,0,0,0) 96%)",
        }}
      >
        <LogoMarqueeRow logos={ROW_ONE_LOGOS} />
        <LogoMarqueeRow logos={ROW_TWO_LOGOS} reverse />
      </div>
    </section>
  );
}
