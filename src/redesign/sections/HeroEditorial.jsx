import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  FileText,
  Film,
  MessageCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import mediaManifest from '../data/mediaManifest.json';
import { magneticButtonProps } from '../utils/motionEffects';

const BASE = import.meta.env.BASE_URL || '/';
const buildBaseUrl = (relPath = '') =>
  `${BASE.endsWith('/') ? BASE : `${BASE}/`}${relPath.replace(/^\/+/, '')}`;

const encodeAssetUrl = (relPath = '') =>
  buildBaseUrl(relPath.split('/').map((seg) => encodeURIComponent(seg)).join('/'));

export function HeroEditorial({ profile }) {
  const heroRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const name = profile?.name || 'Roshan Panday';
  const whatsappNumber = profile?.contact?.whatsapp || '918700105930';

  const portraitSrc = encodeAssetUrl(mediaManifest.profile || 'assets/img/profile.webp');

  const { rowOne, rowTwo, miniCards } = useMemo(() => {
    const allThumbs = (mediaManifest.widescreen16x9 || []).map(encodeAssetUrl);
    const midpoint = Math.ceil(allThumbs.length / 2);
    const first = allThumbs.slice(0, midpoint);
    const second = allThumbs.slice(midpoint);

    const cardOne = allThumbs[1] || allThumbs[0] || '';
    const cardTwo = allThumbs[6] || allThumbs[2] || allThumbs[0] || '';

    return {
      rowOne: [...first, ...first],
      rowTwo: [...second, ...second],
      miniCards: [
        { src: cardOne, label: 'ESPORTS GFX', tag: '4K / 16:9' },
        { src: cardTwo, label: 'MOTION & AI', tag: 'LIVE BUILD' },
      ],
    };
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.ed-hero-stagger'),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        el.querySelectorAll('.ed-hero-chip'),
        { opacity: 0, scale: 0.88, y: 12 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.65,
          delay: 0.35,
          stagger: 0.1,
          ease: 'back.out(1.6)',
          clearProps: 'transform',
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const handlePortraitMove = (e) => {
    if (!portraitWrapRef.current) return;
    if (!window.matchMedia?.('(pointer: fine)').matches) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = portraitWrapRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    portraitWrapRef.current.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    portraitWrapRef.current.style.setProperty('--ry', `${(nx * 10).toFixed(2)}deg`);
    portraitWrapRef.current.style.setProperty('--px', `${(-nx * 18).toFixed(1)}px`);
    portraitWrapRef.current.style.setProperty('--py', `${(-ny * 14).toFixed(1)}px`);
  };

  const handlePortraitLeave = () => {
    if (!portraitWrapRef.current) return;
    portraitWrapRef.current.style.setProperty('--rx', '0deg');
    portraitWrapRef.current.style.setProperty('--ry', '0deg');
    portraitWrapRef.current.style.setProperty('--px', '0px');
    portraitWrapRef.current.style.setProperty('--py', '0px');
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(el, { offset: -20, duration: 1.0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="ed-hero" ref={heroRef} className="ed-hero">
      {/* Layer 1: Theme-Tinted Surface + Radial Depth Glow */}
      <div className="ed-hero-glow" aria-hidden="true" />

      {/* Layer 2: Vivid Angled 3D-Perspective Floating Gallery Wall */}
      <div className="ed-marquee-layer" aria-hidden="true">
        <div className="ed-marquee-3d-plane">
          <div className="ed-marquee-track">
            {rowOne.map((src, idx) => (
              <div key={`r1-${idx}`} className="ed-marquee-card">
                <img src={src} alt="" loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
          <div className="ed-marquee-track ed-marquee-track--reverse">
            {rowTwo.map((src, idx) => (
              <div key={`r2-${idx}`} className="ed-marquee-card">
                <img src={src} alt="" loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Directional Vignette Scrim — Protects left text column while letting right gallery wall shine */}
      <div className="ed-hero-scrim" aria-hidden="true" />

      {/* Foreground Above-the-Fold 2-Column Grid with Nav Clearance */}
      <div className="ed-hero-stage relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column — Headline, Jewel Chips, Intro & Magnetic CTAs */}
          <div className="lg:col-span-7 text-left min-w-0">
            <div className="ed-hero-stagger inline-flex items-center gap-2 rounded-full border border-white/25 bg-[var(--ed-navy)]/85 backdrop-blur-xl px-3.5 py-1.5 mb-5 max-w-full shadow-[0_8px_24px_rgba(3,6,15,0.5),inset_0_1px_0_rgba(255,255,255,0.18)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ed-accent)] shadow-[0_0_12px_var(--ed-accent)] shrink-0 animate-pulse" />
              <span className="ed-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-white/95 truncate">
                NEW DELHI · MCA · FULL-STACK &amp; AI ARCHITECT · FUTURE COUNSEL
              </span>
            </div>

            <h1 className="ed-hero-stagger ed-serif text-[clamp(2.2rem,8.2vw,4.7rem)] leading-[1.03] tracking-[-0.025em] font-bold text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
              Where Code,{' '}
              <em className="italic font-bold ed-hero-gradient-text">AI &amp; Strategy</em>{' '}
              Converge.
            </h1>

            <p className="ed-hero-stagger mt-4 lg:mt-5 text-[14.5px] sm:text-[15.5px] lg:text-[1.03rem] text-[#F1F5F9]/88 leading-[1.68] max-w-xl font-normal">
              I&rsquo;m Roshan Panday — an MCA graduate, solo System Architect, motion &amp; GFX
              designer, and pursuing LL.B. (Hons.). From interactive WebGL platforms and local AI
              companions to esports graphics and complete digital brands, I engineer systems
              where technical depth meets unmistakable craft.
            </p>

            {/* Jewel Frosted Proof Chips */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="ed-hero-chip ed-stat-chip">
                <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent)] drop-shadow-[0_0_8px_var(--ed-accent)]" />
                <span>20+ Shipped</span>
              </span>
              <span className="ed-hero-chip ed-stat-chip">
                <Film className="w-3.5 h-3.5 text-[var(--ed-accent-2)] drop-shadow-[0_0_8px_var(--ed-accent-2)]" />
                <span>AI · GFX · Motion</span>
              </span>
              <span className="ed-hero-chip ed-stat-chip">
                <Trophy className="w-3.5 h-3.5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
                <span>HoK Top-10 Esports</span>
              </span>
            </div>

            {/* Magnetic Primary CTA Row */}
            <div className="ed-hero-stagger mt-6 lg:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to="/work"
                {...magneticButtonProps(6)}
                className="ed-btn-hero-primary ed-magnetic-btn ed-cta-shimmer no-underline active:scale-[0.97]"
              >
                <span>Explore Work</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => scrollToSection('ed-services')}
                {...magneticButtonProps(5)}
                className="ed-btn-hero-glass ed-magnetic-btn ed-cta-shimmer active:scale-[0.97]"
              >
                <FileText className="w-4 h-4 text-[var(--ed-accent)]" />
                <span>Services &amp; Bill</span>
              </button>

              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                {...magneticButtonProps(5)}
                className="ed-btn-hero-wa ed-magnetic-btn ed-cta-shimmer no-underline active:scale-[0.97]"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Unclipped Scroll Cue */}
            <button
              type="button"
              onClick={() => scrollToSection('ed-manifesto')}
              className="ed-hero-stagger mt-6 lg:mt-8 inline-flex items-center gap-3 text-white/80 hover:text-[var(--ed-accent)] transition-colors bg-transparent border-0 p-0 cursor-pointer group"
            >
              <span className="ed-mono text-[10px] uppercase tracking-[0.2em]">
                01 / Scroll to explore
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/30 group-hover:border-[var(--ed-accent)] group-hover:shadow-[0_0_16px_var(--ed-spotlight)] transition-all">
                <ArrowDownRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </span>
            </button>
          </div>

          {/* Right Column — Cinematic Reactive Portrait Studio Chamber */}
          <div className="lg:col-span-5 ed-hero-portrait-col lg:pr-4">
            <div
              ref={portraitWrapRef}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              className="relative w-full max-w-[400px] xl:max-w-[430px] flex flex-col items-center"
            >
              {/* Floating GFX Mini-Card 1 (Desktop only, opposite parallax, outside portrait) */}
              {miniCards[0]?.src && (
                <div
                  className="ed-hero-gfx-float ed-hero-gfx-float--one hidden lg:flex"
                  aria-hidden="true"
                >
                  <div className="w-28 aspect-[16/9] rounded-lg overflow-hidden border border-white/25 shadow-lg">
                    <img
                      src={miniCards[0].src}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
                    <span className="ed-mono text-[8.5px] font-bold tracking-[0.14em] text-white/90">
                      {miniCards[0].label}
                    </span>
                    <span className="ed-mono text-[8px] text-[var(--ed-accent)]">
                      {miniCards[0].tag}
                    </span>
                  </div>
                </div>
              )}

              {/* Floating GFX Mini-Card 2 (Desktop only, opposite parallax, outside portrait) */}
              {miniCards[1]?.src && (
                <div
                  className="ed-hero-gfx-float ed-hero-gfx-float--two hidden lg:flex"
                  aria-hidden="true"
                >
                  <div className="w-28 aspect-[16/9] rounded-lg overflow-hidden border border-white/25 shadow-lg">
                    <img
                      src={miniCards[1].src}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
                    <span className="ed-mono text-[8.5px] font-bold tracking-[0.14em] text-white/90">
                      {miniCards[1].label}
                    </span>
                    <span className="ed-mono text-[8px] text-[var(--ed-accent-2)]">
                      {miniCards[1].tag}
                    </span>
                  </div>
                </div>
              )}

              {/* ROSA AI READY Pill tucked cleanly outside the top-left arch curve */}
              <div className="ed-hero-chip hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#050914]/90 px-3 py-1.5 backdrop-blur-xl shadow-[0_12px_28px_rgba(3,6,15,0.75)] absolute -top-2 -left-4 z-20 ed-float-slow">
                <Bot className="w-3.5 h-3.5 text-[var(--ed-accent)]" />
                <span className="ed-mono text-[9.5px] uppercase tracking-[0.14em] text-white/95">
                  ROSA AI Ready
                </span>
              </div>

              {/* 3D Tilt Studio Portrait Chamber */}
              <div className="ed-hero-portrait-3d relative w-full flex justify-center">
                {/* Dual-tone volumetric rim blooms behind left & right shoulder edges */}
                <div className="ed-portrait-rim-left" aria-hidden="true" />
                <div className="ed-portrait-rim-right" aria-hidden="true" />
                <div className="ed-hero-portrait-rim" aria-hidden="true" />

                {/* Animated rotating conic-gradient neon halo ring + #050914 Studio Glass Chamber */}
                <div className="ed-hero-portrait-arch ed-portrait-halo-frame">
                  <div className="ed-portrait-halo-ring" aria-hidden="true" />
                  <div className="ed-hero-portrait-chamber">
                    <img
                      src={portraitSrc}
                      alt={`${name} portrait`}
                      loading="eager"
                      decoding="async"
                      className="ed-hero-portrait-img"
                    />
                    <div className="ed-hero-portrait-blend" aria-hidden="true" />
                    <div className="ed-portrait-specular-sweep" aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Pulsing Emerald Availability Pill centered cleanly BELOW the portrait base */}
              <div className="mt-4 z-20 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/35 bg-[#050914]/92 px-4 py-1.5 backdrop-blur-xl shadow-[0_14px_34px_rgba(3,6,15,0.75),0_0_20px_rgba(16,185,129,0.18)]">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)] animate-pulse" />
                <span className="ed-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.14em] text-white/95">
                  Available for Select Projects
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroEditorial;
