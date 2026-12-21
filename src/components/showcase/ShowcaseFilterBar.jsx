import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Sparkles, SlidersHorizontal } from 'lucide-react';
import { showcaseDemos } from '../../data/showcaseData';

export const INDUSTRY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'hotels-stays', label: 'Hotels & Stays' },
  { id: 'food-bakery', label: 'Food & Bakery' },
  { id: 'booking-systems', label: 'Booking Systems' },
  { id: 'creator-fashion', label: 'Creator & Fashion' },
  { id: 'daily-tools', label: 'Daily Tools' },
  { id: 'frontend-labs', label: 'Frontend Labs' },
];

export const VIBE_FILTERS = [
  'All',
  'Luxury',
  'Premium',
  'Bold',
  'Professional',
  'Gen-Z',
  'Influencer',
  'Minimal',
];

export function ShowcaseFilterBar({
  activeIndustry,
  setActiveIndustry,
  activeVibe,
  setActiveVibe,
  searchQuery,
  setSearchQuery,
  filteredCount,
}) {
  const industryCounts = useMemo(() => {
    const map = { all: showcaseDemos.length };
    INDUSTRY_FILTERS.slice(1).forEach((ind) => {
      map[ind.id] = showcaseDemos.filter((d) => d.industry === ind.id).length;
    });
    return map;
  }, []);

  const vibeCounts = useMemo(() => {
    const map = { All: showcaseDemos.length };
    VIBE_FILTERS.slice(1).forEach((v) => {
      map[v] = showcaseDemos.filter(
        (d) =>
          d.vibe === v ||
          (Array.isArray(d.vibeTags) && d.vibeTags.includes(v))
      ).length;
    });
    return map;
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
      <div className="ed-glass-card p-3.5 sm:p-5 rounded-3xl space-y-3.5">
        {/* Top Row: Search + Dynamic Match Count */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[var(--ed-ice,#B9D8F2)]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${showcaseDemos.length} mini-sites by brand, industry, vibe, or feature...`}
              aria-label="Search showcase mini-sites"
              className="w-full min-h-[44px] border border-white/15 bg-[#060914]/75 rounded-2xl pl-10 pr-10 py-2 text-xs text-white placeholder-white/45 ed-mono focus:outline-none focus:border-[var(--ed-accent,#38BDF8)] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-white/55 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 ed-mono text-xs shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-white/85">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>
                Showing <strong className="text-white">{filteredCount}</strong> of{' '}
                <strong>{showcaseDemos.length}</strong>
              </span>
            </span>

            {(activeIndustry !== 'all' || activeVibe !== 'All' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveIndustry('all');
                  setActiveVibe('All');
                  setSearchQuery('');
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/85 text-[11px] border border-white/15 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Industry Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {INDUSTRY_FILTERS.map((tab) => {
            const isActive = activeIndustry === tab.id;
            const count = industryCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveIndustry(tab.id)}
                className={`relative min-h-[40px] px-3.5 py-2 rounded-full ed-mono text-[11px] font-bold transition-colors cursor-pointer border whitespace-nowrap overflow-hidden shrink-0 ${
                  isActive
                    ? 'border-transparent'
                    : 'bg-white/5 border-white/15 text-white/75 hover:text-white hover:border-white/30'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="showcase-industry-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'var(--ed-ice-soft, #E3EFFB)',
                      boxShadow: '0 0 20px var(--ed-spotlight, rgba(56, 189, 248, 0.32))',
                    }}
                  />
                )}
                <span
                  className="relative z-10 inline-flex items-center gap-1.5"
                  style={{
                    color: isActive ? 'var(--ed-navy-deep, #070B16)' : undefined,
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] ${
                      isActive ? 'bg-black/15 text-[#070B16]' : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Vibe Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-white/10 scrollbar-none">
          <span className="inline-flex items-center gap-1 text-[10px] ed-mono uppercase tracking-wider text-white/55 mr-1 shrink-0">
            <Sparkles className="w-3 h-3 text-[var(--ed-accent,#38BDF8)]" />
            Vibe:
          </span>
          {VIBE_FILTERS.map((vibe) => {
            const isActive = activeVibe === vibe;
            const count = vibeCounts[vibe] || 0;
            return (
              <button
                key={vibe}
                type="button"
                onClick={() => setActiveVibe(vibe)}
                className={`min-h-[34px] px-3 py-1 rounded-full ed-mono text-[10.5px] font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--ed-accent,#38BDF8)] text-[#070B16] border-transparent font-bold shadow'
                    : 'bg-white/[0.04] border-white/12 text-white/70 hover:text-white hover:border-white/25'
                }`}
              >
                {vibe}
                {vibe !== 'All' && (
                  <span className="ml-1 opacity-70 text-[9.5px]">({count})</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ShowcaseFilterBar;
