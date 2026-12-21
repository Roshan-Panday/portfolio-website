import React, { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { MediaModal } from './MediaModal';
import { Image as ImageIcon, Eye } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function GalleryPreview() {
  const { data, setSelectedMedia } = usePortfolioStore();
  const [filter, setFilter] = useState('ALL');

  const galleryItems = data?.gallery || [];
  const certItems = data?.certificates || [];
  const studioItems = data?.studioAssets || [];
  const combined = [...galleryItems, ...certItems, ...studioItems];

  const filterOptions = ['ALL', 'Thumbnails', 'Discord Banners', 'Brand Identities', 'Comics', 'Certifications'];

  const filteredMedia = filter === 'ALL'
    ? combined
    : combined.filter((m) => m.category === filter || (filter === 'Certifications' && m.category === 'DEGREE') || (filter === 'Certifications' && m.category === 'CISCO'));

  const getAspectClass = (item) => {
    if (item.aspectClass) return item.aspectClass;
    switch (item.aspectRatio) {
      case 'ar169': return 'aspect-[16/9] md:col-span-2';
      case 'ar916': return 'aspect-[9/16] row-span-2';
      case 'ar41': return 'aspect-[4/1] md:col-span-3';
      case 'ar559': return 'aspect-[55/9] md:col-span-3';
      case 'ar32': return 'aspect-[3/2]';
      case 'ar11': return 'aspect-square';
      default: return 'aspect-[16/9]';
    }
  };

  return (
    <section id="archive" className="relative py-24 bg-[#060312] overflow-hidden border-t border-white/5">
      {/* Glow background accent */}
      <div className="absolute top-1/2 left-10 w-96 h-96 bg-[#00d4ff]/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-left">
          <div className="space-y-3">
            <div className="sec-overline text-[#00d4ff] font-mono text-xs tracking-widest uppercase">
              GALLERY, GRAPHICS & CREATIVE ARCHIVE
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Visual Design & <span className="gradient-text-blue">Creative Archive</span>
            </h2>
            <p className="text-gray-400 max-w-lg text-sm sm:text-base">
              A responsive masonry bento grid showcasing YouTube thumbnails, brand logos, discord banners, uploaded assets, and academic credentials.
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
                    ? 'bg-[#00d4ff] text-black font-bold shadow-[0_0_12px_rgba(0,212,255,0.5)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Bento Masonry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((item) => {
            const aspectClass = getAspectClass(item);
            const imgSrc = resolveAssetUrl(item.src || item.imgUrl);
            return (
              <div
                key={item.id}
                onClick={() => setSelectedMedia(item)}
                className={`relative group rounded-2xl overflow-hidden bg-[#0a0a1a] border border-white/10 hover:border-[#00d4ff] transition-all duration-300 shadow-lg cursor-pointer ${aspectClass}`}
              >
                <img
                  src={imgSrc}
                  alt={item.title}
                  loading="lazy"
                  className={`w-full h-full ${item.fit === 'contain' ? 'object-contain p-4' : 'object-cover'} group-hover:scale-105 transition-transform duration-500`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = resolveAssetUrl('./assets/img/project-thumbnails/16 by 9/1.webp');
                  }}
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end text-left">
                  <span className="text-[10px] font-mono text-[#00d4ff] uppercase tracking-wider">
                    {item.category || 'GALLERY'}
                  </span>
                  <h4 className="text-sm font-bold text-white leading-tight">{item.title}</h4>
                  <div className="pt-2 flex items-center gap-1.5 text-xs text-gray-300 font-mono">
                    <Eye className="w-3.5 h-3.5 text-[#00ff88]" />
                    <span>Click to Expand</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Embedded Full-Featured Lightbox Modal */}
      <MediaModal />
    </section>
  );
}

export default GalleryPreview;
