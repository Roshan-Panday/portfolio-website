import React, { useState, useEffect, useCallback } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Award, GraduationCap, ShieldCheck, Maximize2, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, ExternalLink, Download, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

const DEFAULT_CERTIFICATES = [
  { id: 'c1', title: 'MCA Degree', category: 'DEGREE', desc: 'Master of Computer Applications — AI & Database Architecture.', src: './assets/img/certificates/degree-mca.webp', aspectRatio: 'ar32' },
  { id: 'c2', title: 'BCA Degree', category: 'DEGREE', desc: 'Bachelor of Computer Applications.', src: './assets/img/certificates/degree-bca.webp', aspectRatio: 'ar32' },
  { id: 'c3', title: 'Cybersecurity Intro', category: 'CISCO', desc: 'Network defense & threat identification certification.', src: './assets/img/certificates/cisco-cybersecurity.webp', aspectRatio: 'ar32' },
  { id: 'c4', title: 'Threat Management', category: 'CISCO', desc: 'Advanced threat detection certification.', src: './assets/img/certificates/cisco-threat-mgmt.webp', aspectRatio: 'ar32' },
  { id: 'c5', title: 'Networking Basics', category: 'CISCO', desc: 'Core routing, IP protocol, network architecture.', src: './assets/img/certificates/cisco-networking.webp', aspectRatio: 'ar32' },
  { id: 'c6', title: 'Hardware Engineering', category: 'CISCO', desc: 'System assembly, diagnostics, hardware maintenance.', src: './assets/img/certificates/cisco-hardware.webp', aspectRatio: 'ar32' },
  { id: 'c7', title: 'IIT Madras Cert', category: 'PROFESSIONAL', desc: 'Technical standard validation from IIT Madras.', src: './assets/img/certificates/cert-iitm.webp', aspectRatio: 'ar32' },
  { id: 'c8', title: 'Merit Award', category: 'AWARD', desc: 'Bharat Vikas recognition for science & technical education.', src: './assets/img/certificates/cert-bharat-vikas.webp', aspectRatio: 'ar32' }
];

export function Certificates() {
  const { data } = usePortfolioStore();
  const certificates = data?.certificates && data.certificates.length > 0 ? data.certificates : DEFAULT_CERTIFICATES;

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeCertIndex, setActiveCertIndex] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Dynamic Categories list
  const categories = ['ALL', ...Array.from(new Set(certificates.map((c) => c.category || 'OTHER')))];

  // Filtered certificates list
  const filteredCerts = activeCategory === 'ALL'
    ? certificates
    : certificates.filter((c) => c.category === activeCategory);

  const activeCert = activeCertIndex !== null ? filteredCerts[activeCertIndex] : null;

  const handlePrev = useCallback(() => {
    if (activeCertIndex === null) return;
    setZoomLevel(1);
    setActiveCertIndex((prev) => (prev > 0 ? prev - 1 : filteredCerts.length - 1));
  }, [activeCertIndex, filteredCerts.length]);

  const handleNext = useCallback(() => {
    if (activeCertIndex === null) return;
    setZoomLevel(1);
    setActiveCertIndex((prev) => (prev < filteredCerts.length - 1 ? prev + 1 : 0));
  }, [activeCertIndex, filteredCerts.length]);

  const handleClose = useCallback(() => {
    setActiveCertIndex(null);
    setZoomLevel(1);
  }, []);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (activeCertIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCertIndex, handleClose, handlePrev, handleNext]);

  return (
    <section id="certificates" className="relative py-24 bg-[#020209] overflow-hidden border-t border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#7b00ff]/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-left space-y-3 mb-12">
          <div className="sec-overline text-[#00d4ff] font-mono text-xs tracking-widest uppercase flex items-center gap-2">
            <Award className="w-4 h-4 text-[#00d4ff]" />
            <span>ACCREDITATIONS & DIPLOMAS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Verified Academic & <span className="gradient-text-blue">Industry Certificates</span>
          </h2>
          <p className="text-gray-400 max-w-2xl text-sm sm:text-base">
            Official degree documents, Cisco networking certifications, and merit awards validating technical mastery across computer applications and hardware architecture.
          </p>
        </div>

        {/* Filter Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-white/10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setActiveCertIndex(null);
              }}
              className={`px-4 py-2 rounded-xl font-mono text-xs tracking-wider transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-white font-bold shadow-[0_0_15px_rgba(0,212,255,0.4)]'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 4-Column Certificates Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredCerts.map((cert, index) => (
              <motion.div
                key={cert.id || index}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                onClick={() => {
                  setActiveCertIndex(index);
                  setZoomLevel(1);
                }}
                className="bg-[#0a0a1a] border border-white/10 hover:border-[#00d4ff]/50 rounded-2xl overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,212,255,0.25)] flex flex-col justify-between text-left"
              >
                {/* Image Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40">
                  <img
                    src={resolveAssetUrl(cert.src)}
                    alt={cert.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />

                  {/* Category Badge Top-Right */}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#7b00ff]/40 backdrop-blur-md text-[#00d4ff] border border-[#00d4ff]/40 uppercase tracking-wider shadow-md">
                    {cert.category}
                  </span>

                  {/* Hover Overlay Zoom Icon */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 backdrop-blur-xs">
                    <div className="p-3 rounded-full bg-[#00d4ff] text-black shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                      <Maximize2 className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-white tracking-wider">VIEW CERTIFICATE</span>
                  </div>
                </div>

                {/* Card Meta Content */}
                <div className="p-5 space-y-2 bg-[#0a0a1a]">
                  <h3 className="text-base font-bold text-white group-hover:text-[#00d4ff] transition-colors line-clamp-1">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-gray-400 font-mono line-clamp-2 leading-relaxed">
                    {cert.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Full-Screen Lightbox Modal */}
        <AnimatePresence>
          {activeCertIndex !== null && activeCert && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 z-[99998] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 select-none overflow-hidden"
            >
              {/* Modal Card Box */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-5xl w-full flex flex-col items-center justify-center"
              >
                {/* Top Action Header Bar */}
                <div className="w-full flex items-center justify-between p-4 bg-[#0a0a1a]/80 border border-white/10 rounded-2xl backdrop-blur-md mb-4 z-20">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#7b00ff]/40 text-[#00d4ff] border border-[#00d4ff]/40 uppercase">
                      {activeCert.category}
                    </span>
                    <span className="text-sm font-mono text-gray-300 font-bold truncate max-w-xs sm:max-w-md">
                      {activeCert.title}
                    </span>
                  </div>

                  {/* Zoom & Close Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
                      title="Zoom Out"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>

                    <span className="text-xs font-mono text-[#00d4ff] px-1 font-bold">
                      {Math.round(zoomLevel * 100)}%
                    </span>

                    <button
                      onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                      title="Zoom In"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setZoomLevel(1)}
                      title="Reset Zoom"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handleClose}
                      className="p-2.5 rounded-full bg-[#ff006e]/20 hover:bg-[#ff006e] text-white border border-[#ff006e]/40 transition-all cursor-pointer ml-2"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Main Lightbox Display Stage */}
                <div className="relative w-full max-h-[65vh] flex items-center justify-center overflow-auto rounded-2xl border border-white/10 bg-black/60 p-2">
                  <motion.img
                    key={activeCert.id}
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: zoomLevel, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    src={resolveAssetUrl(activeCert.src)}
                    alt={activeCert.title}
                    loading="lazy"
                    className="max-h-[60vh] max-w-full object-contain rounded-lg shadow-2xl transition-transform duration-200"
                  />
                </div>

                {/* Left Navigation Arrow */}
                <button
                  onClick={handlePrev}
                  className="absolute left-2 sm:-left-12 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-black/70 hover:bg-[#00d4ff] text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer z-30"
                  title="Previous Certificate (Left Arrow)"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                {/* Right Navigation Arrow */}
                <button
                  onClick={handleNext}
                  className="absolute right-2 sm:-right-12 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-black/70 hover:bg-[#00d4ff] text-white hover:text-black border border-white/20 transition-all shadow-xl cursor-pointer z-30"
                  title="Next Certificate (Right Arrow)"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                {/* Bottom Metadata Drawer Bar */}
                <div className="w-full mt-4 p-5 rounded-2xl bg-[#0a0a1a]/90 border border-[#00d4ff]/30 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#00d4ff]" />
                      <span>{activeCert.title}</span>
                    </h4>
                    <p className="text-xs text-gray-300 font-mono max-w-2xl">
                      {activeCert.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={resolveAssetUrl(activeCert.src)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold border border-white/20 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Full</span>
                    </a>

                    <a
                      href={resolveAssetUrl(activeCert.src)}
                      download={`Certificate_${activeCert.title.replace(/\s+/g, '_')}.jpg`}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-white font-mono text-xs font-bold flex items-center gap-2 shadow-lg hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>

                {/* Index Counter Indicator */}
                <div className="mt-2 text-center text-xs font-mono text-gray-400">
                  Certificate {activeCertIndex + 1} of {filteredCerts.length} (Use Arrow Keys to Navigate, Esc to Close)
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}

export default Certificates;
