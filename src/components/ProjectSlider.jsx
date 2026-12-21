import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import { getProjectImage } from '../utils/fallbackImages';
export function ProjectSlider({ projects }) {
  const { setSelectedProject } = usePortfolioStore();
  const sliderRef = useRef(null);

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -400, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full mt-12 group">
      
      {/* Navigation Buttons */}
      <button 
        onClick={scrollLeft}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-6 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-xl shadow-xl hover:bg-[#00d4ff] hover:text-black hover:scale-110 transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      <button 
        onClick={scrollRight}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-6 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-xl shadow-xl hover:bg-[#00d4ff] hover:text-black hover:scale-110 transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Horizontal Scrolling Track */}
      <div 
        ref={sliderRef}
        className="flex overflow-x-auto gap-6 sm:gap-8 pb-10 pt-4 px-4 sm:px-0 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {projects.map((project) => (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className="flex-none w-[85vw] sm:w-[400px] snap-center sm:snap-start group relative rounded-2xl bg-[#0a0a1a] border border-white/10 hover:border-[#00d4ff]/60 p-5 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(0,212,255,0.2)] flex flex-col justify-between cursor-pointer text-left"
          >
            <div>
              {/* Image Container with gradient placeholder */}
              <div className="relative h-56 w-full rounded-xl overflow-hidden mb-6"
                style={{ background: `linear-gradient(135deg, ${project.color || '#0a0a2e'}22, #0a0a1a)` }}
              >
                {/* Gradient placeholder visible while loading */}
                <div className="absolute inset-0 flex items-end p-3"
                  style={{ background: `linear-gradient(135deg, ${project.color || '#00d4ff'}18 0%, #050510 100%)` }}
                >
                  <span className="text-[10px] font-mono uppercase tracking-widest opacity-40" style={{ color: project.color || '#00d4ff' }}>
                    {project.tag}
                  </span>
                </div>
                <img
                  src={getProjectImage(project)}
                  alt={project.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#020209]/90 border border-white/20 text-[#00ff88] backdrop-blur-md shadow-lg">
                    {project.status}
                  </span>
                </div>
              </div>

              {/* Card Title & Tagline */}
              <div className="space-y-3">
                <div className="text-[11px] font-mono text-[#7b00ff] font-bold tracking-widest uppercase">
                  {project.tag}
                </div>
                <h3 className="text-2xl font-extrabold text-white group-hover:text-[#00d4ff] transition-colors leading-tight font-sans">
                  {project.title}
                </h3>
                <p className="text-sm text-gray-400 line-clamp-3 leading-relaxed">
                  {project.desc}
                </p>
              </div>
            </div>

            {/* Bottom Card Footer */}
            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {project.tech?.slice(0, 3).map((t, i) => (
                  <span key={i} className="text-[10px] font-mono text-gray-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
                    {t}
                  </span>
                ))}
              </div>

              <div className="text-xs font-bold font-mono text-[#00d4ff] flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                <span>View</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
