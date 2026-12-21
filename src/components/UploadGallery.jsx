import React from 'react';
import { motion } from 'framer-motion';
import { Upload, ZoomIn, UploadCloud, FolderOpen } from 'lucide-react';
import { useUploadGallery, getBentoClass } from '../hooks/useUploadGallery';
import { MediaModal } from './MediaModal';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function UploadGallery() {
  const { uploadItems, loading } = useUploadGallery();
  const { setSelectedMedia } = usePortfolioStore();

  return (
    <>
      <section
        id="upload-gallery"
        className="relative py-20 border-t border-white/5 overflow-hidden"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        {/* Ambient glow */}
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-[var(--secondary,#7b00ff)]/8 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* ── Header ── */}
          <div className="mb-12 space-y-3 text-left">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] uppercase" style={{ color: 'var(--accent, #00d4ff)' }}>
              <Upload className="w-3.5 h-3.5" />
              Creative Archive
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-none">
              Creative{' '}
              <span className="gradient-text-full">Upload Gallery</span>
            </h2>
            <p className="text-gray-400 max-w-lg text-sm sm:text-base leading-relaxed">
              Your creative media archive — drop images into the upload folder and they appear here automatically, arranged by aspect ratio.
            </p>
          </div>

          {/* ── Loading Skeletons ── */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className={`rounded-2xl bg-white/5 animate-pulse ${i % 3 === 0 ? 'md:col-span-2 aspect-video' : 'aspect-square'}`}
                />
              ))}
            </div>
          )}

          {/* ── Empty State ── */}
          {!loading && uploadItems.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 px-6 rounded-3xl text-center border"
              style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
                style={{
                  background: 'rgba(0,212,255,0.08)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  color: 'var(--accent, #00d4ff)',
                }}
              >
                <UploadCloud className="w-10 h-10" />
              </div>

              <h3 className="text-xl font-bold text-white mb-2">Gallery is empty</h3>
              <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-8">
                Add your images to the gallery by placing them in the upload folder. They'll appear here automatically — perfectly arranged by shape.
              </p>

              {/* How-to steps */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                {[
                  { step: '1', icon: <FolderOpen className="w-4 h-4" />, label: 'Drop image into upload folder' },
                  { step: '2', icon: <Upload className="w-4 h-4" />, label: 'Add filename to manifest.json' },
                  { step: '3', icon: <ZoomIn className="w-4 h-4" />, label: 'Refresh — image appears here!' },
                ].map(({ step, icon, label }) => (
                  <div
                    key={step}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-left"
                    style={{ background: 'var(--surface-alt)', borderColor: 'var(--border)' }}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold font-mono"
                      style={{ background: 'var(--accent, #00d4ff)', color: '#000' }}
                    >
                      {step}
                    </div>
                    <div style={{ color: 'var(--accent, #00d4ff)' }}>{icon}</div>
                    <span className="text-xs text-gray-300 font-mono">{label}</span>
                  </div>
                ))}
              </div>

              {/* Aspect ratio hints */}
              <div className="flex flex-wrap justify-center gap-2">
                {['Square 1:1', 'Wide 16:9', 'Portrait 9:16', 'Banner 55:9'].map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1.5 rounded-full text-xs font-mono text-gray-400"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Bento Grid ── */}
          {!loading && uploadItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {uploadItems.map((img, i) => {
                const aspectClass = img.aspectClass || getBentoClass(img.ratio);
                const imgSrc = img.src || img.imgUrl;
                return (
                  <motion.div
                    key={img.id}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    onClick={() => setSelectedMedia(img)}
                    className={`relative group rounded-2xl overflow-hidden border hover:border-[var(--accent,#00d4ff)]/50 cursor-pointer transition-all duration-300 shadow-lg ${aspectClass}`}
                    style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
                  >
                    <img
                      src={imgSrc}
                      alt={img.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.onerror = null; e.target.style.opacity = '0'; }}
                    />
                    {/* Hover Overlay */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-left"
                      style={{ background: 'linear-gradient(to top, var(--card-bg) 0%, transparent 100%)' }}
                    >
                      <span className="text-[10px] font-mono uppercase tracking-wider block mb-0.5" style={{ color: 'var(--accent, #00d4ff)' }}>
                        Upload
                      </span>
                      <p className="text-white text-xs font-semibold truncate capitalize">{img.title}</p>
                      <span className="text-[10px] font-mono mt-1 flex items-center gap-1" style={{ color: 'var(--accent, #00d4ff)' }}>
                        <ZoomIn className="w-3 h-3" /> Click to expand
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

        </div>
      </section>

      {/* Full-screen media viewer */}
      <MediaModal />
    </>
  );
}

export default UploadGallery;
