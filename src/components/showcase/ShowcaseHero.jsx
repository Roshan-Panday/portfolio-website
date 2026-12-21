import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Code2, Layers, Cpu, Compass } from 'lucide-react';
import { showcaseDemos } from '../../data/showcaseData';
import { spotlightTiltProps } from '../../redesign/utils/motionEffects';

export function ShowcaseHero() {
  const stats = useMemo(() => {
    const total = showcaseDemos.length;
    const industries = new Set(showcaseDemos.map((d) => d.industry || d.category)).size;
    const reactTemplates = showcaseDemos.filter((d) => d.previewType === 'component').length;
    const standaloneHtml = total - reactTemplates;
    return { total, industries, reactTemplates, standaloneHtml };
  }, []);

  const statCards = [
    { label: 'Total Demos', value: `${stats.total} Sites`, icon: Layers, accent: 'var(--ed-ice-soft, #E3EFFB)' },
    { label: 'React Mini-Apps', value: `${stats.reactTemplates} Apps`, icon: Cpu, accent: 'var(--ed-accent-2, #B9D8F2)' },
    { label: 'Standalone HTML', value: `${stats.standaloneHtml} Builds`, icon: Code2, accent: 'var(--ed-accent, #38BDF8)' },
    { label: 'Industries', value: `${stats.industries} Verticals`, icon: Compass, accent: 'var(--ed-accent-3, #818CF8)' },
  ];

  return (
    <section className="relative pt-3 pb-5 sm:pt-5 sm:pb-7 px-3 sm:px-6 lg:px-8 overflow-hidden text-center">
      {/* Theme-synced Radial Ambient Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] max-w-[95vw] h-[260px] blur-[110px] pointer-events-none rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, var(--ed-orb-1, rgba(56, 189, 248, 0.34)) 0%, var(--ed-orb-2, rgba(185, 216, 242, 0.28)) 55%, transparent 80%)',
        }}
      />

      <div className="max-w-4xl mx-auto relative z-10 space-y-3.5 sm:space-y-4">
        {/* Dynamic Count Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] sm:text-xs ed-mono backdrop-blur-md shadow-inner"
          style={{
            backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.65))',
            borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.35))',
            color: 'var(--ed-ice, #B9D8F2)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)] animate-pulse" />
          <span>{stats.total} INTERACTIVE WORK SHOWCASE MINI-SITES</span>
        </motion.div>

        {/* Hero Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="ed-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08] overflow-visible"
        >
          Interactive Work <br className="sm:hidden" />
          <span className="ed-accent-text italic font-normal inline-block pr-3 sm:pr-4 pb-1 -mr-2">
            Showcase &amp; Mini-Sites
          </span>
        </motion.h1>

        {/* Concise Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="text-xs sm:text-base max-w-2xl mx-auto leading-relaxed font-sans"
          style={{ color: 'rgba(227, 239, 251, 0.78)' }}
        >
          Live responsive demos spanning{' '}
          <strong style={{ color: 'var(--ed-accent, #38BDF8)' }} className="font-semibold">
            Hospitality &amp; Food
          </strong>
          ,{' '}
          <strong style={{ color: 'var(--ed-accent-2, #B9D8F2)' }} className="font-semibold">
            Booking Systems
          </strong>
          , and{' '}
          <strong style={{ color: 'var(--ed-ice-soft, #E3EFFB)' }} className="font-semibold">
            Viewport-Tested Sandboxes
          </strong>
          .
        </motion.p>

        {/* Compact Stat Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 pt-2 max-w-3xl mx-auto ed-mono text-xs">
          {statCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.1 + idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                {...spotlightTiltProps(3.5)}
                className="ed-glass-card ed-spotlight-card px-3.5 py-3 rounded-2xl space-y-1 text-left"
              >
                <span
                  className="text-[9.5px] uppercase font-semibold tracking-wider flex items-center gap-1.5"
                  style={{ color: 'rgba(227, 239, 251, 0.65)' }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: card.accent }} />
                  {card.label}
                </span>
                <span className="block text-base sm:text-xl font-extrabold" style={{ color: card.accent }}>
                  {card.value}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ShowcaseHero;
