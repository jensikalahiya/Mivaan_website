import { ArrowRight, BarChart3, Globe2, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./growth.css";

const steps = [
  { title: "Get seen", detail: "Strategy and websites that put you on the map.", icon: Globe2 },
  { title: "Build trust", detail: "Distinctive design that makes your brand memorable.", icon: Sparkles },
  { title: "Grow smarter", detail: "Campaigns and conversion-focused experiences.", icon: BarChart3 },
];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };

export function PushDeskSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const travel = Math.max(1, section.offsetHeight - section.firstElementChild!.clientHeight);
      const bounds = section.getBoundingClientRect();
      const p = motion.matches ? 1 : clamp(-bounds.top / travel);
      const entry = motion.matches ? 1 : smooth(1 - Math.max(0, bounds.top) / (window.innerHeight * .6));
      section.style.setProperty("--growth-entry", String(entry));
      document.body.classList.toggle("in-growth", bounds.top <= 1 && bounds.bottom > window.innerHeight * .5);
      section.style.setProperty("--growth-progress", String(p));
      section.style.setProperty("--growth-first", String(0.68 + 0.32 * smooth(p / 0.36)));
      section.style.setProperty("--growth-second", String(0.52 + 0.48 * smooth((p - 0.17) / 0.48)));
      section.style.setProperty("--growth-third", String(0.45 + 0.55 * smooth((p - 0.4) / 0.5)));
      const next = Math.min(2, Math.floor(p * 3));
      if (next !== activeRef.current) { activeRef.current = next; setActiveStep(next); }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    motion.addEventListener("change", schedule);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      document.body.classList.remove("in-growth");
    };
  }, []);

  return (
    <section ref={sectionRef} id="push-desk" className="growth-section" aria-labelledby="growth-heading">
      <div className="growth-stage">
        <div className="growth-inner">
          <div className="growth-copy">
            <p className="growth-eyebrow"><span /> Our approach</p>
            <h2 id="growth-heading">We push<br />{" "}your <em>growth.</em></h2>
            <p className="growth-description">We bring strategy, creativity and technology together to turn attention into real business growth.</p>
          </div>
          <div className="growth-visual" aria-hidden="true">
            <div className="growth-scene-grid" />
            <div className="growth-orbit" />
            <div className="growth-floor" />
            <div className="growth-platform"><span /></div>
            <div className="growth-character"><img src="/images/mivaan-seated.png" alt="" loading="eager" draggable={false} /></div>
            <div className="growth-columns">
              {steps.map((step, index) => <div className={`growth-column growth-column-${index + 1}${activeStep === index ? " is-active" : ""}`} key={step.title}>
                <div className="growth-column-solid"><span className="growth-column-top" /><span className="growth-column-side" /><span className="growth-column-front"><step.icon /></span></div>
                <span className="growth-column-caption">{["Visibility", "Trust", "Growth"][index]}</span>
              </div>)}
            </div>
          </div>
          <div className="growth-details">
            <ol className="growth-steps" aria-label="How we drive growth">
              {steps.map((step, index) => <li key={step.title} className={activeStep === index ? "is-active" : ""} aria-current={activeStep === index ? "step" : undefined}>
                <step.icon aria-hidden="true" />
                <div><strong>{step.title}</strong><p>{step.detail}</p></div>
              </li>)}
            </ol>
            <a className="growth-cta" href="#services">Explore our services <ArrowRight aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
