import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import './hero.css';

const cardNames = [
  'eatmeltemi', 'kairostime', 'obsidianrow', 'frannys', 'aurelia', 'blndtger',
  'simplesolutionsmd', 'twilightcomix', 'blackwick', 'meridian', 'keel', 'crest',
  'lumen', 'alderstone', 'halcyon', 'canalhouse', 'seve', 'veine', 'bb', 'kelvin',
  'propowerwash', 'tidewell', 'airloom', 'monolith',
];

export default function MivaanHero({ onContact, reduced = false }) {
  const video = useRef(null);
  const loadedCards = useRef(new Set());
  const [ready, setReady] = useState(false);
  const [cardsReady, setCardsReady] = useState(false);
  const shuffledCards = useMemo(() => {
    const cards = [...cardNames];
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }, []);
  const orbitCards = shuffledCards.slice(0, 12);

  const markCardLoaded = (name) => {
    loadedCards.current.add(name);
    if (loadedCards.current.size >= orbitCards.length) setCardsReady(true);
  };

  useEffect(() => {
    const fallback = window.setTimeout(() => setReady(true), 1400);
    return () => window.clearTimeout(fallback);
  }, []);

  return (
    <section className="hero mivaan-hero" id="home" aria-label="MIVAAN Digital Solutions">
      <div className={`hero-stage mivaan-hstage${ready ? ' ready' : ''}${cardsReady ? ' cards-ready' : ''}`}>
        <div className="mivaan-hbg" aria-hidden="true">
          <video ref={video} autoPlay muted playsInline loop preload="auto" poster="/images/reference/hero-bg.webp" onCanPlay={() => setReady(true)}>
            <source src="/videos/reference/hero.mp4" type="video/mp4" />
          </video>
          <img className="mivaan-video-poster" src="/images/reference/hero-bg.webp" alt="" />
        </div>
        <div className="mivaan-hwhite" />
        <div className="mivaan-hglow" />
        <div className="mivaan-wheel" aria-hidden="true">
          <div className="mivaan-hero-rig">
            <div className="mivaan-hero-spin">
            {orbitCards.map((name, index) => {
              // Place every shuffled preview on a complete orbit, starting at 12 o'clock.
              const angle = (index / orbitCards.length) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + Math.cos(angle) * 39;
              const y = 43 + Math.sin(angle) * 34;
              const tilt = (angle * 180) / Math.PI + 90;
              const depth = 0;
              return (
                <div className="mivaan-hero-card" key={name} style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(30 - Math.sin(angle) * 12), '--depth': `${depth}px`, '--tilt': `${tilt}deg` }}>
                  <img src={`/images/reference/ring/${name}.webp`} alt="" loading="eager" onLoad={() => markCardLoaded(name)} onError={() => markCardLoaded(name)} />
                </div>
              );
            })}
            </div>
          </div>
        </div>
        <div className="mivaan-astro" aria-hidden="true">
          <img src="/images/mivaan-mascot-earth.png" alt="" fetchPriority="high" />
        </div>
        <div className="mivaan-fog" />
        <div className="hero-top mivaan-hero-top">
          <span><i className="hero-bar" /> INDEPENDENT MINDS. EXTRAORDINARY IMPACT.</span>
          <span> SURAT, INDIA · WORKING EVERYWHERE</span>
        </div>
        <div className="hero-copy mivaan-hcopy">
          <div className="mivaan-hwrap">
            <h1 className="hero-title">
              <span><i>Small business.</i></span>
              <span><i>Big main character</i></span>
              <span><i><em>energy.</em></i></span>
            </h1>
            <div className="mivaan-side">
              <p>We build brands, websites and marketing that make people stop, remember you, and choose you.</p>
              <div className="hero-actions">
                <button className="button pill-btn" onClick={onContact}>Make your next big move <ArrowRight size={16} /></button>
                <a className="button-outline" href="#work"><span className="play-ring"><Play size={11} fill="currentColor" /></span> See the work</a>
              </div>
            </div>
          </div>
        </div>
        <div className="mivaan-scrollcue"><span>SCROLL TO DISCOVER</span><i aria-hidden="true" /></div>
      </div>
    </section>
  );
}
