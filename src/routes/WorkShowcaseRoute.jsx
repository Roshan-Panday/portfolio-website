import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Layers, Sparkles } from 'lucide-react';
import { ShowcaseHero } from '../components/showcase/ShowcaseHero';
import { ShowcaseFilterBar } from '../components/showcase/ShowcaseFilterBar';
import { ShowcaseGrid, filterShowcaseDemos } from '../components/showcase/ShowcaseGrid';
import { DemoStageShell } from '../components/showcase/DemoStageShell';
import { showcaseDemos } from '../data/showcaseData';

export function WorkShowcaseRoute({ isEditorial = true, onSwitchToClassic, onSwitchToEditorial }) {
  const [activeIndustry, setActiveIndustry] = useState('all');
  const [activeVibe, setActiveVibe] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalDemo, setActiveModalDemo] = useState(null);

  useEffect(() => {
    document.title = 'Interactive Work Showcase | Roshan Panday Portfolio';
  }, []);

  const filteredCount = useMemo(
    () => filterShowcaseDemos(showcaseDemos, { activeIndustry, activeVibe, searchQuery }).length,
    [activeIndustry, activeVibe, searchQuery]
  );

  const handleResetFilters = () => {
    setActiveIndustry('all');
    setActiveVibe('All');
    setSearchQuery('');
  };

  return (
    <div
      className={isEditorial ? 'ed-subpage-shell min-h-screen pb-28 overflow-x-hidden' : 'min-h-screen text-white pb-20 overflow-x-hidden'}
      style={{
        paddingTop: isEditorial ? 'calc(var(--editorial-nav-h, 92px) + 12px)' : '72px',
        ...(isEditorial ? { color: 'var(--ed-ice-soft, #E3EFFB)' } : { backgroundColor: 'var(--bg)' }),
      }}
    >
      {/* Sleek Compact Sub-Bar Toolbar */}
      {isEditorial && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mb-2">
          <div className="inline-flex sm:flex items-center justify-between gap-2 w-full px-3 py-1.5 rounded-full border border-white/10 bg-[#070B16]/55 backdrop-blur-md overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/"
                onClick={() => onSwitchToEditorial?.()}
                className="min-h-[34px] px-2.5 py-1 rounded-full hover:bg-white/10 text-[10.5px] ed-mono uppercase tracking-[0.14em] text-[var(--ed-ice-soft,#E3EFFB)] inline-flex items-center gap-1.5 no-underline whitespace-nowrap transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
                <span>Home</span>
              </Link>
              <span className="text-white/20 text-xs" aria-hidden="true">/</span>
              <Link
                to="/playground"
                className="min-h-[34px] px-2.5 py-1 rounded-full hover:bg-white/10 text-[10.5px] ed-mono uppercase tracking-[0.14em] text-white/80 hover:text-white inline-flex items-center gap-1.5 no-underline whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3 h-3 text-[var(--ed-accent-2,#B9D8F2)]" />
                <span>Playground</span>
              </Link>
              <Link
                to="/studio"
                className="min-h-[34px] px-2.5 py-1 rounded-full hover:bg-white/10 text-[10.5px] ed-mono uppercase tracking-[0.14em] text-white/80 hover:text-white hidden sm:inline-flex items-center gap-1.5 no-underline whitespace-nowrap transition-colors"
              >
                <ImageIcon className="w-3 h-3 text-[var(--ed-accent,#38BDF8)]" />
                <span>Studio</span>
              </Link>
            </div>

            {typeof onSwitchToClassic === 'function' && (
              <button
                type="button"
                onClick={onSwitchToClassic}
                className="min-h-[34px] px-2.5 py-1 rounded-full hover:bg-white/10 text-[10px] ed-mono uppercase tracking-[0.14em] text-white/75 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Layers className="w-3 h-3 text-[var(--ed-ice,#B9D8F2)]" />
                <span>Classic</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Hero Banner */}
      <ShowcaseHero />

      {/* Industry + Vibe Filter Pills & Live Search */}
      <ShowcaseFilterBar
        activeIndustry={activeIndustry}
        setActiveIndustry={setActiveIndustry}
        activeVibe={activeVibe}
        setActiveVibe={setActiveVibe}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredCount={filteredCount}
      />

      {/* Grid of Art-Directed Showcase Cards */}
      <ShowcaseGrid
        activeIndustry={activeIndustry}
        activeVibe={activeVibe}
        searchQuery={searchQuery}
        onOpenModal={(demo) => setActiveModalDemo(demo)}
        onResetFilters={handleResetFilters}
      />

      {/* Reusable Viewport-Aware Demo Runner */}
      {activeModalDemo && (
        <DemoStageShell
          activeDemo={activeModalDemo}
          onClose={() => setActiveModalDemo(null)}
          onSelectDemo={(demo) => setActiveModalDemo(demo)}
        />
      )}
    </div>
  );
}

export default WorkShowcaseRoute;
