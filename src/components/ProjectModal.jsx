import React, { useEffect, useRef } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { X, ExternalLink, Code2, CheckCircle2 } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import { motion, AnimatePresence } from 'framer-motion';
import { FALLBACK_IMAGES, getProjectImage } from '../utils/fallbackImages';

export function ProjectModal() {
  const { selectedProject, setSelectedProject } = usePortfolioStore();
  const bodyRef = useRef(null);

  // Escape key close
  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e) => { if (e.key === 'Escape') setSelectedProject(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject, setSelectedProject]);

  // Lock body scroll while open
  useEffect(() => {
    if (!selectedProject) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [selectedProject]);

  const imgSrc = getProjectImage(selectedProject);

  return (
    <AnimatePresence>
      {selectedProject && (
        /* ── BACKDROP ── */
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[99998] flex items-end sm:items-center justify-center"
          style={{
            background: 'rgba(0,0,0,0.82)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '0',
          }}
          onClick={() => setSelectedProject(null)}
        >
          {/* ── MODAL CARD ── */}
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full flex flex-col"
            style={{
              maxWidth: '860px',
              maxHeight: '92dvh',
              height: 'auto',
              margin: '0 auto',
              background: 'rgba(8,8,20,0.98)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '28px 28px 0 0',
              boxShadow: '0 -20px 80px rgba(0,0,0,0.8), 0 0 40px rgba(0,212,255,0.1)',
              overflow: 'hidden',
            }}
          >
            {/* ── STICKY CLOSE BUTTON ── */}
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-4 right-4 z-30 flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/70 border border-white/20 text-white text-xs font-bold hover:bg-red-500/80 hover:border-red-400 transition-all cursor-pointer backdrop-blur-md shadow-lg"
              style={{ backdropFilter: 'blur(10px)' }}
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Close</span>
            </button>

            {/* ── HEADER IMAGE (fixed height, never overflows) ── */}
            <div className="relative shrink-0 w-full overflow-hidden" style={{ height: 'clamp(160px, 28vh, 260px)' }}>
              <img
                src={imgSrc}
                alt={selectedProject.title}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = FALLBACK_IMAGES[selectedProject.tag] || FALLBACK_IMAGES.default;
                }}
              />
              {/* Gradient overlay so text is always readable */}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,8,20,1) 0%, rgba(8,8,20,0.5) 40%, transparent 100%)' }} />

              {/* Badges row */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span
                  className="px-3 py-1 rounded-full text-[11px] font-mono font-bold text-black"
                  style={{ backgroundColor: 'var(--accent, #00d4ff)' }}
                >
                  {selectedProject.status}
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-black/70 border border-white/20 text-white backdrop-blur-md">
                  {selectedProject.tag}
                </span>
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-4 left-5 right-14 text-left">
                <h3 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight drop-shadow-lg">
                  {selectedProject.title}
                </h3>
              </div>
            </div>

            {/* ── SCROLLABLE BODY ── */}
            <div
              ref={bodyRef}
              className="flex-1 overflow-y-auto"
              style={{ overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}
            >
              <div className="p-5 sm:p-8 space-y-6">

                {/* Description */}
                <p className="text-base text-gray-200 leading-relaxed">
                  {selectedProject.desc}
                </p>

                {/* Challenge / Solution grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl space-y-2" style={{ background: 'rgba(255,0,110,0.05)', border: '1px solid rgba(255,0,110,0.2)' }}>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: '#ff6b6b' }}>
                      [ THE CHALLENGE ]
                    </span>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {selectedProject.challenge || 'High performance requirements with custom architecture constraints.'}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl space-y-2" style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)' }}>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: 'var(--accent, #00d4ff)' }}>
                      [ ARCHITECTURE SOLUTION ]
                    </span>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {selectedProject.solution || 'Engineered custom stack with zero bloat and optimized response pipelines.'}
                    </p>
                  </div>
                </div>

                {/* Key Highlights */}
                {selectedProject.features && selectedProject.features.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest">Key Technical Highlights</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedProject.features.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#00ff88' }} />
                          <span className="text-xs font-mono text-gray-200">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tech Stack */}
                {selectedProject.tech && selectedProject.tech.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest">Technologies Used</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.tech.map((t, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 rounded-lg text-xs font-mono"
                          style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)', color: 'var(--accent, #00d4ff)' }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                  {selectedProject.link && selectedProject.link !== '#' && (
                    <a
                      href={selectedProject.link}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 text-black shadow-lg hover:brightness-110 transition-all"
                      style={{ background: 'linear-gradient(135deg, var(--accent, #00d4ff), #0066ff)' }}
                    >
                      Live Project <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {selectedProject.github && (
                    <a
                      href={selectedProject.github}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2 border border-white/15 transition-all"
                    >
                      <Code2 className="w-4 h-4" />
                      GitHub Repo
                    </a>
                  )}
                  <button
                    onClick={() => setSelectedProject(null)}
                    className="ml-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-xs font-mono cursor-pointer transition-all"
                  >
                    Close
                  </button>
                </div>

                {/* Bottom safe-area padding for mobile */}
                <div className="h-4" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
