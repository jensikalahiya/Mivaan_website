import { ArrowRight, BarChart3, HeartHandshake, Layers, MapPin, Sparkles, Target, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./growth.css";

const achievements = [
  [120, "+", "Projects shipped"], [32, "", "Brands scaled"],
  [4, "x", "Average ROAS lift"], [98, "%", "Client retention"],
] as const;
const achievementIcons = [Layers, TrendingUp, BarChart3, HeartHandshake] as const;

export function PushDeskSection() {
  const statsRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLElement>(null);
  const [mascotVisible, setMascotVisible] = useState(false);
  const [counts, setCounts] = useState<number[]>(()=>achievements.map(([value])=>value));
  useEffect(() => {
    const stats = statsRef.current;
    if (!stats || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(stats.querySelectorAll<HTMLElement>(".about-story-stat"));
    const frames = cards.map(() => 0);
    const started = cards.map(() => false);
    let observer: IntersectionObserver | null = null;

    const updateCount = (index: number, next: number) => {
      setCounts(previous => previous[index] === next ? previous : previous.map((value, i) => i === index ? next : value));
    };
    const reset = () => {
      observer?.disconnect();
      frames.forEach(frame => cancelAnimationFrame(frame));
      frames.fill(0);
      started.fill(false);
    };
    const configure = () => {
      reset();
      if (reduced.matches) {
        setCounts(achievements.map(([value]) => value));
        return;
      }
      setCounts(achievements.map(() => 0));
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const index = cards.indexOf(entry.target as HTMLElement);
          if (index < 0) continue;
          if (!entry.isIntersecting) {
            cancelAnimationFrame(frames[index]);
            frames[index] = 0;
            started[index] = false;
            updateCount(index, 0);
            continue;
          }
          if (entry.intersectionRatio < .65 || started[index]) continue;
          started[index] = true;
          const start = performance.now() + index * 85;
          const duration = 1600;
          const tick = (now: number) => {
            const progress = Math.max(0, Math.min(1, (now - start) / duration));
            updateCount(index, Math.round(achievements[index][0] * (1 - Math.pow(1 - progress, 2))));
            frames[index] = progress < 1 ? requestAnimationFrame(tick) : 0;
          };
          frames[index] = requestAnimationFrame(tick);
        }
      }, { threshold: [0, .65], rootMargin: "-90px 0px -28px 0px" });
      cards.forEach(card => observer?.observe(card));
    };
    configure();
    reduced.addEventListener("change", configure);
    return () => { reset(); reduced.removeEventListener("change", configure); };
  }, []);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return;
    if (!("IntersectionObserver" in window)) {
      visual.dataset.inView = "true";
      setMascotVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visual.dataset.inView = String(entry.isIntersecting);
      setMascotVisible(entry.isIntersecting);
    }, { threshold: .1 });
    observer.observe(visual);
    return () => observer.disconnect();
  }, []);
  return <section id="push-desk" className="about-story" aria-labelledby="about-heading">
    <div className="about-story-stage">
      <div className="about-story-inner">
        <div className="about-story-copy">
          <p className="about-story-kicker"><span /> About MIVAAN</p>
          <h2 id="about-heading">Different minds.<br /><em>One bold vision.</em></h2>
          <p className="about-story-intro">We are a Surat-based digital marketing and web studio. We bring creative thinking, technology and strategy together to help ambitious businesses build a stronger brand and connect with the right customers.</p>
          <div className="about-story-values">
            <article><div className="about-story-icon"><Sparkles size={22} /></div><div><h3>Our expertise</h3><p>Creative design, websites and marketing campaigns working as one connected team.</p></div></article>
            <article><div className="about-story-icon"><Target size={22} /></div><div><h3>Our mission</h3><p>Make thoughtful, effective digital solutions accessible to businesses of every size.</p></div></article>
          </div>
          <a className="about-story-cta" href="#work">Explore our work <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
        <figure ref={visualRef} className="about-story-visual">
          <div className="about-story-grid" aria-hidden="true" />
          <div className="about-story-halo" aria-hidden="true" />
          <div className="about-story-orbit" aria-hidden="true" />
          <div className="about-story-orbit-inner" aria-hidden="true" />
          <div className="about-story-podium" aria-hidden="true" />
          <picture>
            {mascotVisible && <source media="(prefers-reduced-motion: no-preference)" srcSet="/images/mivaan-about-cute-wink.gif" />}
            <img className="about-story-mascot" src="/images/mivaan-about-cute.png" alt="MIVAAN's friendly robot mascot holding the red MIVAAN logo" loading="eager" draggable={false} />
          </picture>
          <div ref={statsRef} className="about-story-stats" aria-label="MIVAAN achievements">
            {achievements.map(([value,suffix,label],index)=>{
              const Icon = achievementIcons[index];
              return <div key={label} className="about-story-stat">
                <div className="about-stat-icon" aria-hidden="true"><Icon size={20} /></div>
                <div className="about-stat-copy">
                  <strong aria-label={`${value}${suffix}`}><span aria-hidden="true">{counts[index]}{suffix}</span></strong>
                  <span>{label}</span>
                </div>
              </div>;
            })}
          </div>
          <figcaption className="about-story-location"><MapPin size={17} aria-hidden="true" /><span><strong>Made in Surat.</strong><small>Working everywhere.</small></span></figcaption>
        </figure>

      </div>
    </div>
    <span id="about" className="about-story-anchor" aria-hidden="true" />
  </section>;
}
