import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { aboutData } from '../../data';
import mediaManifest from '../data/mediaManifest.json';
import { spotlightTiltProps, subscribeMobileScroll } from '../utils/motionEffects';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL || '/';
const buildBaseUrl = (relPath = '') =>
  `${BASE.endsWith('/') ? BASE : `${BASE}/`}${relPath.replace(/^\/+/, '')}`;
const encodeAssetUrl = (relPath = '') =>
  buildBaseUrl(relPath.split('/').map((seg) => encodeURIComponent(seg)).join('/'));

export function ArchAndAbout({ profile, about }) {
  const containerRef = useRef(null);
  const manifestoStageRef = useRef(null);
  const archCardRef = useRef(null);
  const leftStatsRef = useRef(null);
  const rightStatsRef = useRef(null);
  const mobileStatsRef = useRef(null);
  const aboutStageRef = useRef(null);
  const aboutPortalRef = useRef(null);

  const rawMetrics = about?.metrics?.length >= 4 ? about.metrics.slice(0, 4) : aboutData.metrics.slice(0, 4);
  const metrics = rawMetrics.map((item) =>
    item?.label?.toLowerCase?.().includes('projects deployed') && item.value === '14+'
      ? { ...item, value: '20+' }
      : item
  );
  const leftMetrics = metrics.slice(0, 2);
  const rightMetrics = metrics.slice(2, 4);

  const philosophy = about?.heroBio?.philosophy || aboutData.heroBio.philosophy;
  const credentials = about?.credentials || aboutData.credentials;
  const workstation = about?.workstation || aboutData.workstation;
  const portraitSrc = encodeAssetUrl(mediaManifest.profile || 'assets/img/profile.webp');
  const name = profile?.name || aboutData.heroBio.name;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Count-up animation for numeric metric values (20+, < 50ms, 100%)
      const metricEls = containerRef.current?.querySelectorAll('[data-metric-val]') || [];
      metricEls.forEach((el) => {
        const rawText = el.getAttribute('data-metric-val') || '';
        const match = rawText.match(/^([^\d]*)(\d+)(.*)$/);
        if (!match) return;
        const [, prefix, numStr, suffix] = match;
        const target = parseInt(numStr, 10);
        if (Number.isNaN(target) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(obj.val)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = rawText;
          },
        });
      });

      // Desktop pinned arch shrink + reverse arch expansion
      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: manifestoStageRef.current,
            start: 'top top',
            end: '+=130%',
            scrub: 0.9,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          archCardRef.current,
          {
            scale: 1,
            borderRadius: '0px 0px 0px 0px',
            y: 0,
          },
          {
            scale: 0.44,
            borderRadius: '999px 999px 0px 0px',
            y: 12,
            ease: 'power2.inOut',
            duration: 1,
          },
          0
        );

        tl.fromTo(
          leftStatsRef.current?.querySelectorAll('.ed-stat-item') || [],
          { opacity: 0, x: -36 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.14,
            ease: 'power2.out',
            duration: 0.55,
          },
          0.32
        );

        tl.fromTo(
          rightStatsRef.current?.querySelectorAll('.ed-stat-item') || [],
          { opacity: 0, x: 36 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.14,
            ease: 'power2.out',
            duration: 0.55,
          },
          0.38
        );

        // Part B: Smooth reverse arch expansion into Warm Off-White About section
        gsap.fromTo(
          aboutPortalRef.current,
          {
            clipPath: 'inset(12% 22% 0% 22% round 999px 999px 0px 0px)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: aboutStageRef.current,
              start: 'top 88%',
              end: 'top 12%',
              scrub: 0.9,
            },
          }
        );

        // Gentle portrait parallax inside About arch
        gsap.fromTo(
          aboutStageRef.current?.querySelector('.ed-about-arch img'),
          { y: -18, scale: 1.06 },
          {
            y: 18,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: aboutStageRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        // Staggered entrance for the 4 crisp white About pillar cards
        gsap.fromTo(
          aboutStageRef.current?.querySelectorAll('.ed-about-pillar') || [],
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.09,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: aboutStageRef.current?.querySelector('.ed-about-pillars'),
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Mobile: smooth unpinned reveals without clipping
      mm.add('(max-width: 767px)', () => {
        gsap.fromTo(
          manifestoStageRef.current?.querySelectorAll('.ed-mobile-reveal') || [],
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: manifestoStageRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          aboutStageRef.current?.querySelectorAll('.ed-about-reveal') || [],
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: aboutStageRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Mobile-only (< 768px): bidirectional scroll-scrubbed arch depth & opposite-lane stat parallax
  useEffect(() => {
    const stage = manifestoStageRef.current;
    const archCard = archCardRef.current;
    if (!stage || !archCard || typeof window === 'undefined') return undefined;

    const unsub = subscribeMobileScroll(({ vh, tier }) => {
      if (tier === 'lite' || tier === 'reduced') {
        stage.style.setProperty('--arch-p', '1');
        stage.style.setProperty('--stat-shift', '0px');
        return;
      }

      const vy = (vh || window.innerHeight || 800) * 0.5;
      const rect = archCard.getBoundingClientRect();
      if (rect.height > 0) {
        const cy = rect.top + rect.height * 0.5;
        const norm = Math.min(1, Math.abs(cy - vy) / Math.max(1, vy * 1.35));
        const linear = 1 - norm;
        const smooth = linear * linear * (3 - 2 * linear);
        stage.style.setProperty('--arch-p', smooth.toFixed(4));
      }

      const statsEl = mobileStatsRef.current;
      if (statsEl) {
        const sRect = statsEl.getBoundingClientRect();
        if (sRect.height > 0) {
          const sCy = sRect.top + sRect.height * 0.5;
          const offset = Math.max(-1, Math.min(1, (sCy - vy) / Math.max(1, vy * 1.1)));
          const shift = offset * 10;
          stage.style.setProperty('--stat-shift', `${shift.toFixed(2)}px`);
        }
      }
    });

    return () => {
      unsub();
      stage.style.removeProperty('--arch-p');
      stage.style.removeProperty('--stat-shift');
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      {/* PART A — Arch Shrink & Metrics */}
      <section
        id="ed-manifesto"
        ref={manifestoStageRef}
        className="ed-manifesto-stage py-20 md:py-0 px-5 md:px-0"
      >
        {/* Flanking Metrics (Desktop Left) */}
        <div
          ref={leftStatsRef}
          className="hidden md:flex flex-col gap-12 absolute left-8 lg:left-16 xl:left-24 top-1/2 -translate-y-1/2 z-20 max-w-[230px]"
        >
          {leftMetrics.map((item) => (
            <div key={item.id} className="ed-stat-item">
              <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-ice)]/80 mb-2">
                Metric
              </div>
              <div
                data-metric-val={item.value}
                className="ed-serif text-4xl lg:text-5xl font-bold text-white leading-none tabular-nums drop-shadow-[0_2px_16px_var(--ed-spotlight)]"
              >
                {item.value}
              </div>
              <div className="mt-2 text-sm font-medium text-[var(--ed-ice-soft)]">
                {item.label}
              </div>
              <div className="mt-1 text-xs text-[var(--ed-ice-soft)]/62 leading-relaxed">
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Flanking Metrics (Desktop Right) */}
        <div
          ref={rightStatsRef}
          className="hidden md:flex flex-col gap-12 absolute right-8 lg:right-16 xl:right-24 top-1/2 -translate-y-1/2 z-20 max-w-[230px] text-right"
        >
          {rightMetrics.map((item) => (
            <div key={item.id} className="ed-stat-item">
              <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-ice)]/80 mb-2">
                Metric
              </div>
              <div
                data-metric-val={item.value}
                className="ed-serif text-4xl lg:text-5xl font-bold text-white leading-none tabular-nums drop-shadow-[0_2px_16px_var(--ed-spotlight)]"
              >
                {item.value}
              </div>
              <div className="mt-2 text-sm font-medium text-[var(--ed-ice-soft)]">
                {item.label}
              </div>
              <div className="mt-1 text-xs text-[var(--ed-ice-soft)]/62 leading-relaxed">
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Center Shrinking Arch Manifesto Card */}
        <div className="w-full flex flex-col items-center">
          <div
            ref={archCardRef}
            className="ed-arch-card px-7 sm:px-14 py-20 md:py-0 max-w-full"
          >
            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <div className="ed-mono text-[10px] sm:text-xs uppercase tracking-[0.26em] text-[var(--ed-ice-soft)]/88 mb-6">
                02 / Architectural Manifesto
              </div>
              <h2 className="ed-serif text-3xl sm:text-5xl lg:text-[4rem] leading-[1.08] font-bold text-white tracking-[-0.02em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                {[
                  { text: 'Performance', i: 0 },
                  { text: ' ', raw: true },
                  { text: 'is', i: 1 },
                  { text: ' ', raw: true },
                  { text: 'not', i: 2 },
                  { text: ' ', raw: true },
                  { text: 'an', i: 3 },
                  { text: ' ', raw: true },
                  { text: 'afterthought', i: 4, accent: true },
                  { text: '—it', i: 5 },
                  { text: ' ', raw: true },
                  { text: 'is', i: 6 },
                  { text: ' ', raw: true },
                  { text: 'the', i: 7 },
                  { text: ' ', raw: true },
                  { text: 'foundation', i: 8 },
                  { text: ' ', raw: true },
                  { text: 'of', i: 9 },
                  { text: ' ', raw: true },
                  { text: 'beauty.', i: 10 },
                ].map((tok, k) =>
                  tok.raw ? (
                    <React.Fragment key={k}> </React.Fragment>
                  ) : tok.accent ? (
                    <em
                      key={k}
                      className="italic font-bold ed-hero-gradient-text ed-manifesto-word"
                      style={{ '--w-i': tok.i }}
                    >
                      {tok.text}
                    </em>
                  ) : (
                    <span
                      key={k}
                      className="ed-manifesto-word"
                      style={{ '--w-i': tok.i }}
                    >
                      {tok.text}
                    </span>
                  )
                )}
              </h2>
              <p className="mt-6 sm:mt-8 text-sm sm:text-lg text-[var(--ed-ice-soft)]/90 max-w-xl mx-auto leading-relaxed font-light">
                {philosophy}
              </p>
            </div>
          </div>

          {/* Mobile Metrics Grid (shown cleanly beneath arch on < 768px) */}
          <div ref={mobileStatsRef} className="md:hidden w-full max-w-lg grid grid-cols-2 gap-4 mt-7">
            {metrics.map((item, idx) => (
              <div
                key={item.id}
                className="ed-mobile-stat-lane"
                style={{ '--stat-lane': idx % 2 === 0 ? 1 : -1 }}
              >
                <div className="ed-mobile-reveal ed-glass-card rounded-2xl p-5 h-full">
                  <div
                    data-metric-val={item.value}
                    className="ed-serif text-3xl font-bold text-[var(--ed-ice-soft)] leading-none tabular-nums"
                  >
                    {item.value}
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[var(--ed-accent)]">
                    {item.label}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--ed-ice-soft)]/68 leading-snug">
                    {item.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PART B — Reverse Arch Expansion into Warm Off-White About Section */}
      <section
        id="ed-about"
        ref={aboutStageRef}
        className="ed-about-stage"
      >
        <div ref={aboutPortalRef} className="ed-about-portal">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-36">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left Editorial Bio */}
              <div className="lg:col-span-7 ed-about-reveal">
                <div className="inline-flex items-center gap-2.5 ed-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#4A4F5C] mb-5">
                  <span className="h-px w-8 bg-[#111318]/40" />
                  03 / About the Architect
                </div>

                <h2 className="ed-serif text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] font-bold text-[#111318] tracking-[-0.02em]">
                  Engineering at the intersection of{' '}
                  <em className="italic font-normal text-[#1E3A5F]">code, design</em>{' '}
                  &amp; law.
                </h2>

                <p className="mt-6 text-base sm:text-lg text-[#4A4F5C] leading-relaxed max-w-2xl">
                  Built on a strong foundation in Computer Applications (BCA &amp; MCA), I
                  architect full-stack web systems, motion-rich interactive platforms, and
                  private local AI companions — engineered for speed, reliability, and
                  complete client ownership.
                </p>

                <p className="mt-4 text-sm sm:text-base text-[#111318]/82 leading-relaxed max-w-2xl">
                  Alongside software engineering, my visual craft spans animation, motion
                  edits, and esports &amp; community GFX design — producing tournament
                  banners, creator graphics, and promotional visuals for gaming communities
                  including Honor of Kings (India) and Gangstar: Mirage City. Currently
                  pursuing LL.B. (Hons.), I bring analytical precision and strategic clarity
                  to every digital system I build.
                </p>

                {/* Four Core Pillars — Crisp White Cards on Warm #F4F3EF */}
                <div className="ed-about-pillars mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {[
                    { k: '01', label: 'BCA & MCA', sub: 'CS & AI Systems' },
                    { k: '02', label: 'Full-Stack & AI', sub: 'WebGL & Local LLM' },
                    { k: '03', label: 'Motion & GFX', sub: 'Esports & Video' },
                    { k: '04', label: 'Law · LL.B.', sub: 'Pursuing Hons.' },
                  ].map((pillar) => (
                    <div
                      key={pillar.k}
                      {...spotlightTiltProps(3)}
                      className="ed-about-pillar ed-spotlight-card"
                    >
                      <div className="ed-mono text-[10px] font-semibold text-[#2D4D73] tracking-[0.18em]">
                        {pillar.k}
                      </div>
                      <div className="text-[13px] font-bold text-[#0B101E] mt-1 leading-snug">
                        {pillar.label}
                      </div>
                      <div className="text-[10.5px] text-[#4A4F5C] mt-0.5 leading-snug">
                        {pillar.sub}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Philosophy Quote */}
                <blockquote className="mt-8 border-l-2 border-[#111318] pl-5 py-1">
                  <p className="ed-serif italic text-xl sm:text-2xl text-[#111318]">
                    “{philosophy}”
                  </p>
                </blockquote>

                {/* Credentials & Hardware Strip */}
                <div className="mt-10 pt-8 border-t border-[#111318]/12 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#4A4F5C] mb-2.5">
                      Academic &amp; Security
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#111318]">
                      {credentials.map((cred) => (
                        <li key={cred.id} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#111318]/45 shrink-0" />
                          <span>{cred.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#4A4F5C] mb-2.5">
                      Workstation Rig
                    </div>
                    <div className="text-sm text-[#111318] font-medium">
                      {workstation.gpu}
                    </div>
                    <div className="mt-1 text-xs text-[#4A4F5C]">
                      {workstation.aiArchitecture}
                    </div>
                    <div className="mt-1 text-xs text-[#4A4F5C]">
                      {workstation.os}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Arched Portrait Frame */}
              <div className="lg:col-span-5 flex flex-col items-center lg:items-end ed-about-reveal">
                <div className="ed-about-arch">
                  <img src={portraitSrc} alt={`${name} — editorial portrait`} />
                </div>
                <div className="mt-4 w-full max-w-[420px] flex items-center justify-between text-[#4A4F5C]">
                  <span className="ed-mono text-[10px] uppercase tracking-[0.18em]">
                    {name}
                  </span>
                  <span className="ed-mono text-[10px] uppercase tracking-[0.18em]">
                    MCA · LL.B. (Hons.) · Architect
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
