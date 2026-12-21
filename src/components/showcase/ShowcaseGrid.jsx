import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchX, RotateCcw, Sparkles, Layers } from 'lucide-react';
import { ShowcaseCard } from './ShowcaseCard';
import { showcaseDemos } from '../../data/showcaseData';

export function filterShowcaseDemos(demos, { activeIndustry = 'all', activeVibe = 'All', searchQuery = '' }) {
  return demos.filter((demo) => {
    if (activeIndustry !== 'all' && demo.industry !== activeIndustry) {
      return false;
    }

    if (activeVibe !== 'All') {
      const matchesVibe =
        demo.vibe === activeVibe ||
        (Array.isArray(demo.vibeTags) && demo.vibeTags.includes(activeVibe));
      if (!matchesVibe) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = demo.title.toLowerCase().includes(q);
      const matchTagline = demo.tagline.toLowerCase().includes(q);
      const matchDesc = demo.description.toLowerCase().includes(q);
      const matchIndustry = (demo.industryLabel || '').toLowerCase().includes(q);
      const matchVibe = (demo.vibe || '').toLowerCase().includes(q);
      const matchTags = (demo.tags || []).some((t) => t.toLowerCase().includes(q));
      const matchChips = (demo.featureChips || demo.features || []).some((f) =>
        f.toLowerCase().includes(q)
      );

      if (!matchTitle && !matchTagline && !matchDesc && !matchIndustry && !matchVibe && !matchTags && !matchChips) {
        return false;
      }
    }

    return true;
  });
}

export function ShowcaseGrid({
  activeIndustry = 'all',
  activeVibe = 'All',
  searchQuery = '',
  onOpenModal,
  onResetFilters,
}) {
  const filteredDemos = useMemo(
    () => filterShowcaseDemos(showcaseDemos, { activeIndustry, activeVibe, searchQuery }),
    [activeIndustry, activeVibe, searchQuery]
  );

  const isDefaultView =
    activeIndustry === 'all' && activeVibe === 'All' && !searchQuery.trim();

  const flagshipDemos = useMemo(
    () => filteredDemos.filter((d) => d.featured),
    [filteredDemos]
  );
  const archiveDemos = useMemo(
    () => filteredDemos.filter((d) => !d.featured),
    [filteredDemos]
  );

  if (filteredDemos.length === 0) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 rounded-3xl text-center space-y-4 ed-mono ed-glass-card">
        <SearchX className="w-12 h-12 text-white/45 mx-auto" />
        <div className="text-white font-bold text-lg">No Mini-Sites Match Filters</div>
        <p className="text-xs text-white/60">
          Try clearing a vibe pill or adjusting your industry filter or search query.
        </p>
        {typeof onResetFilters === 'function' && (
          <button
            type="button"
            onClick={onResetFilters}
            style={{
              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
              color: 'var(--ed-navy-deep, #070B16)',
            }}
            className="min-h-[44px] px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    );
  }

  const renderCardGrid = (items) => (
    <motion.div
      layout
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
    >
      <AnimatePresence mode="popLayout">
        {items.map((demo, idx) => (
          <motion.div
            key={demo.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              duration: 0.28,
              delay: Math.min(idx * 0.02, 0.18),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 flex"
          >
            <ShowcaseCard demo={demo} onOpenModal={onOpenModal} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-10">
      {isDefaultView ? (
        <>
          {/* Section 1: Flagship Interactive Studios (Top 12) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[var(--ed-accent,#38BDF8)]/15 border border-[var(--ed-accent,#38BDF8)]/40 flex items-center justify-center text-[var(--ed-accent,#38BDF8)]">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="ed-serif text-xl sm:text-2xl font-bold text-white leading-tight">
                    Flagship Interactive Studios
                  </h2>
                  <p className="text-[11px] sm:text-xs text-white/60 ed-mono">
                    Full multi-flow mini-apps with persistent state, calculators &amp; custom SVG art
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] ed-mono text-[var(--ed-ice,#B9D8F2)] font-bold">
                {flagshipDemos.length} Featured
              </span>
            </div>

            {renderCardGrid(flagshipDemos)}
          </div>

          {/* Section 2: More Interactive Apps & Archive Templates */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white/80">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="ed-serif text-xl sm:text-2xl font-bold text-white leading-tight">
                    Interactive Apps &amp; Template Archive
                  </h2>
                  <p className="text-[11px] sm:text-xs text-white/60 ed-mono">
                    Additional React mini-apps, standalone interactive builds &amp; industry templates
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] ed-mono text-white/75 font-bold">
                {archiveDemos.length} Sites
              </span>
            </div>

            {renderCardGrid(archiveDemos)}
          </div>
        </>
      ) : (
        renderCardGrid(filteredDemos)
      )}
    </section>
  );
}

export default ShowcaseGrid;
