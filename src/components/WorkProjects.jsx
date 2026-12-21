import React, { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { ProjectModal } from './ProjectModal';
import { ExternalLink, Sparkles, Layers, ArrowUpRight, Zap, Code2 } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import { getProjectImage } from '../utils/fallbackImages';
import { ProjectSlider } from './ProjectSlider';

export function WorkProjects() {
  const { data, setSelectedProject } = usePortfolioStore();
  const [filter, setFilter] = useState('ALL');

  const projects = data?.projects || [];

  const filterOptions = ['ALL', 'PRODUCTION', 'ENTERPRISE', 'PROTOTYPE', 'TOOLKIT', 'ACTIVE'];

  const filteredProjects = filter === 'ALL'
    ? projects
    : projects.filter((p) => p.status === filter);

  // Agency card (ID 12 or agencyCard === true)
  const agencyCard = projects.find((p) => p.agencyCard || p.id === 12);
  const otherProjects = filteredProjects.filter((p) => !p.agencyCard && p.id !== 12);

  return (
    <section id="collection" className="relative py-24 bg-[var(--bg,#020209)] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-[var(--secondary,#7b00ff)]/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 left-0 w-[500px] h-[500px] bg-[var(--accent,#00d4ff)]/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 text-left">
          <div className="space-y-3">
            <div className="sec-overline text-[var(--accent,#00d4ff)] font-mono text-xs tracking-widest uppercase">
              SELECTED WORK & DEPLOYMENTS [14 PROJECTS]
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Featured Systems & <span className="gradient-text-pink">Engineering Work</span>
            </h2>
            <p className="text-gray-400 max-w-xl text-sm sm:text-base">
              A collection of production platforms, offline AI avatars, custom game engines, and solo freelance web builds.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 bg-[#020209] p-1.5 rounded-2xl border border-white/10">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono tracking-wider transition-all cursor-pointer ${
                  filter === opt
                    ? 'bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-white font-bold shadow-[0_0_12px_rgba(0,212,255,0.4)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* HERO AGENCY FEATURED CARD: IGNITE Node (Rebranded Solo Agency) */}
        {agencyCard && (filter === 'ALL' || filter === 'ACTIVE') && (
          <div
            onClick={() => setSelectedProject(agencyCard)}
            className="mb-14 relative group rounded-3xl bg-gradient-to-r from-[#0a0a20] via-[#120a2a] to-[#0a0a20] border-2 border-[#7b00ff]/50 hover:border-[#00d4ff] p-8 sm:p-12 overflow-hidden shadow-[0_0_40px_rgba(123,0,255,0.25)] hover:shadow-[0_0_60px_rgba(0,212,255,0.4)] transition-all cursor-pointer text-left"
          >
            {/* Background glowing orb */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#ff006e]/20 via-[#7b00ff]/20 to-transparent blur-3xl group-hover:opacity-100 transition-opacity" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-gradient-to-r from-[#7b00ff] to-[#ff006e] text-white tracking-widest uppercase">
                    FEATURED PORTFOLIO
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88]">
                    FOUNDED & OPERATED BY ROSHAN PANDAY
                  </span>
                </div>

                <h3 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight group-hover:text-[#00d4ff] transition-colors">
                  {agencyCard.title}
                </h3>

                <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
                  {agencyCard.desc}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {agencyCard.tech?.map((t, i) => (
                    <span key={i} className="px-3 py-1 rounded-lg bg-white/10 border border-white/10 text-xs font-mono text-gray-200">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="pt-3 flex items-center gap-3 text-sm font-mono text-[#00d4ff] font-bold">
                  <span>Click to view solo agency architecture details</span>
                  <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border border-white/20 aspect-video shadow-2xl"
                  style={{ background: 'linear-gradient(135deg, #0a0a2a 0%, #1a0050 100%)' }}
                >
                  {/* Gradient placeholder always visible */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-2 opacity-30">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-[#7b00ff]/40 border border-[#7b00ff]/40 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-[#7b00ff]" />
                      </div>
                      <p className="text-[10px] font-mono text-[#7b00ff] uppercase tracking-wider">Portfolio Studio</p>
                    </div>
                  </div>
                  <img
                    src={getProjectImage(agencyCard)}
                    alt={agencyCard.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <span className="text-xs font-mono text-[#00ff88] font-bold">
                      SOLO FREELANCE STUDIO ENGINE
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* HORIZONTAL SWIPER FOR OTHER PROJECTS */}
        <ProjectSlider projects={otherProjects} />

      </div>

      {/* Embedded Project Details Modal */}
      <ProjectModal />
    </section>
  );
}
