import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { Filter, Search, Tag, Edit3, Trash2, Maximize2, ShieldAlert, Sparkles, RotateCcw, X } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/resolveAssetUrl';
import mediaManifest from '../../redesign/data/mediaManifest.json';
import { mergeStudioAssetsWithManifest } from '../../utils/normalizeStudioAsset';
import { handleSpotlightMove } from '../../redesign/utils/motionEffects';

const ORIENTATION_FILTERS = [
  'All Groups',
  'Landscape',
  'Ultra-Wide',
  'Portrait',
  'Square',
  'Document / Cert',
  'Custom'
];

const PLATFORM_FILTERS = [
  'All Platforms',
  'YouTube',
  'Discord',
  'Instagram',
  'Google Form',
  'Gaming Community',
  'Twitch',
  'LinkedIn',
  'General'
];

// Aspect Ratio Styling Helper Function
export const getAssetGridStyles = (asset) => {
  const isUltraWide = asset.orientationGroup === 'Ultra-Wide' || asset.aspectRatio === '4:1' || asset.aspectRatio === '55:9';

  if (isUltraWide) {
    return {
      gridSpan: 'col-span-full w-full',
      containerAspect: asset.aspectRatio === '55:9' ? 'aspect-[55/9]' : 'aspect-[4/1]',
      fit: 'object-contain p-2 sm:p-4 bg-black/70',
      badgeColor: 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/40',
      isUltraWide: true
    };
  }

  if (asset.orientationGroup === 'Portrait' || asset.aspectRatio === '9:16' || asset.aspectRatio === '2:3') {
    return {
      gridSpan: 'col-span-1 row-span-2',
      containerAspect: asset.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-[2/3]',
      fit: 'object-contain bg-black/60 p-2',
      badgeColor: 'bg-[#ff006e]/20 text-[#ff006e] border-[#ff006e]/40',
      isUltraWide: false
    };
  }

  if (asset.orientationGroup === 'Document / Cert' || asset.aspectRatio === 'Auto / A4') {
    return {
      gridSpan: 'col-span-1 row-span-2',
      containerAspect: 'aspect-[1/1.414]',
      fit: 'object-contain p-3 bg-white/5 border border-amber-500/30',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      isUltraWide: false
    };
  }

  if (asset.orientationGroup === 'Square' || asset.aspectRatio === '1:1') {
    return {
      gridSpan: 'col-span-1',
      containerAspect: 'aspect-square',
      fit: 'object-contain bg-black/60 p-2',
      badgeColor: 'bg-[#7b00ff]/20 text-[#7b00ff] border-[#7b00ff]/40',
      isUltraWide: false
    };
  }

  // Default Landscape or Custom
  return {
    gridSpan: 'col-span-1 sm:col-span-2',
    containerAspect: asset.aspectRatio === '4:3' ? 'aspect-[4/3]' : asset.aspectRatio === '3:2' ? 'aspect-[3/2]' : 'aspect-[16/9]',
    fit: 'object-contain bg-black/60 p-2',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    isUltraWide: false
  };
};

export function StudioGalleryGrid({ assets: propAssets, onFilteredAssetsChange }) {
  const { data, setSelectedStudioAsset, setAssetToEdit, setAssetEditModalOpen, deleteAsset } = usePortfolioStore();

  const [selectedOrientation, setSelectedOrientation] = useState('All Groups');
  const [selectedPlatform, setSelectedPlatform] = useState('All Platforms');
  const [searchQuery, setSearchQuery] = useState('');

  const assets = useMemo(() => {
    if (Array.isArray(propAssets) && propAssets.length > 0) return propAssets;
    const raw = (data?.studioAssets && data.studioAssets.length > 0)
      ? data.studioAssets
      : (data?.assets && data.assets.length > 0 ? data.assets : []);
    return mergeStudioAssetsWithManifest(raw, mediaManifest.allThumbnails);
  }, [propAssets, data?.studioAssets, data?.assets]);

  const orientationCounts = useMemo(() => {
    const counts = { 'All Groups': assets.length };
    ORIENTATION_FILTERS.forEach((group) => {
      if (group !== 'All Groups') {
        counts[group] = assets.filter((a) => a.orientationGroup === group).length;
      }
    });
    return counts;
  }, [assets]);

  const platformCounts = useMemo(() => {
    const counts = { 'All Platforms': assets.length };
    PLATFORM_FILTERS.forEach((plat) => {
      if (plat !== 'All Platforms') {
        counts[plat] = assets.filter((a) => (a.platformTag || a.platform || 'General') === plat).length;
      }
    });
    return counts;
  }, [assets]);

  const hasActiveFilters =
    selectedOrientation !== 'All Groups' ||
    selectedPlatform !== 'All Platforms' ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedOrientation('All Groups');
    setSelectedPlatform('All Platforms');
    setSearchQuery('');
  };

  // Filter Assets
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      // Orientation Group filter
      if (selectedOrientation !== 'All Groups') {
        if (asset.orientationGroup !== selectedOrientation) return false;
      }

      // Platform Tag filter
      if (selectedPlatform !== 'All Platforms') {
        const tag = asset.platformTag || asset.platform || 'General';
        if (tag !== selectedPlatform) return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchTitle = asset.title?.toLowerCase().includes(q);
        const matchDesc = asset.description?.toLowerCase().includes(q);
        const matchTag = (asset.platformTag || asset.platform)?.toLowerCase().includes(q);
        const matchRatio = asset.aspectRatio?.toLowerCase().includes(q);
        const matchGroup = asset.orientationGroup?.toLowerCase().includes(q);
        const matchCat = asset.category?.toLowerCase().includes(q);
        const matchSrc = (asset.src || asset.imgUrl)?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchTag && !matchRatio && !matchGroup && !matchCat && !matchSrc) return false;
      }

      return true;
    });
  }, [assets, selectedOrientation, selectedPlatform, searchQuery]);

  // Keep parent StudioRoute & StudioLightboxModal synced with the active filtered list
  useEffect(() => {
    onFilteredAssetsChange?.(filteredAssets);
  }, [filteredAssets, onFilteredAssetsChange]);

  const handleEditClick = (e, asset) => {
    e.stopPropagation();
    setAssetToEdit(asset);
    setAssetEditModalOpen(true);
  };

  const handleDeleteClick = (e, asset) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${asset.title}"?`)) {
      deleteAsset(asset.id);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 text-left">
      
      {/* Dual Filter Controls & Search */}
      <div className="ed-glass-card p-4 sm:p-6 rounded-3xl space-y-6 shadow-2xl">
        
        {/* Search Bar & Stats Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <Filter className="w-5 h-5 text-[var(--ed-accent,#38BDF8)] shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-white ed-mono uppercase tracking-wider">Filter Studio Gallery</h3>
            <span
              className="px-2.5 py-0.5 rounded-full border text-xs ed-mono text-[var(--ed-ice-soft,#E3EFFB)]"
              style={{
                backgroundColor: 'var(--ed-spotlight, rgba(56, 189, 248, 0.16))',
                borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.4))',
              }}
            >
              {filteredAssets.length} of {assets.length} items
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] ed-mono text-[var(--ed-ice,#B9D8F2)] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[var(--ed-ice,#B9D8F2)]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tag, ratio..."
              className="w-full min-h-[40px] pl-9 pr-9 py-2 rounded-xl bg-[#070B16]/85 border border-white/15 text-white placeholder-white/45 text-xs ed-mono focus:outline-none focus:border-[var(--ed-accent,#38BDF8)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar 1: Orientation Groups */}
        <div className="space-y-2">
          <div className="text-xs ed-mono text-[var(--ed-ice,#B9D8F2)]/80 uppercase tracking-wider">Orientation Group Filter:</div>
          <div className="flex flex-wrap gap-2">
            {ORIENTATION_FILTERS.map((group) => {
              const isSelected = selectedOrientation === group;
              const count = orientationCounts[group] ?? 0;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedOrientation(group)}
                  aria-pressed={isSelected}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                          color: 'var(--ed-navy-deep, #070B16)',
                          borderColor: 'var(--ed-ice-soft, #E3EFFB)',
                          boxShadow: '0 0 18px var(--ed-spotlight, rgba(56, 189, 248, 0.3))',
                        }
                      : {
                          backgroundColor: 'rgba(11, 16, 30, 0.72)',
                          color: '#E2E8F0',
                          borderColor: 'rgba(255, 255, 255, 0.16)',
                        }
                  }
                  className={`px-3.5 py-1.5 rounded-xl border text-xs ed-mono transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'font-bold'
                      : 'hover:border-[var(--ed-border-glow,rgba(56,189,248,0.45))] hover:text-white'
                  }`}
                >
                  <span>{group}</span>
                  <span className="text-[10px] opacity-75">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Bar 2: Platform Tags */}
        <div className="space-y-2">
          <div className="text-xs ed-mono text-[var(--ed-ice,#B9D8F2)]/80 uppercase tracking-wider">Platform Tag Filter:</div>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_FILTERS.map((plat) => {
              const isSelected = selectedPlatform === plat;
              const count = platformCounts[plat] ?? 0;
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  aria-pressed={isSelected}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                          color: 'var(--ed-navy-deep, #070B16)',
                          borderColor: 'var(--ed-ice-soft, #E3EFFB)',
                          boxShadow: '0 0 18px var(--ed-spotlight, rgba(56, 189, 248, 0.3))',
                        }
                      : {
                          backgroundColor: 'rgba(11, 16, 30, 0.72)',
                          color: '#E2E8F0',
                          borderColor: 'rgba(255, 255, 255, 0.16)',
                        }
                  }
                  className={`px-3.5 py-1.5 rounded-xl border text-xs ed-mono transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'font-bold'
                      : 'hover:border-[var(--ed-border-glow,rgba(56,189,248,0.45))] hover:text-white'
                  }`}
                >
                  <span>{plat}</span>
                  <span className="text-[10px] opacity-75">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bento Grid Gallery Container */}
      {filteredAssets.length === 0 ? (
        <div className="ed-glass-card p-12 sm:p-16 rounded-3xl text-center space-y-4">
          <Sparkles className="w-10 h-10 text-[var(--ed-accent,#38BDF8)] mx-auto" />
          <div className="text-lg font-bold text-white">No Assets Match Selected Filters</div>
          <p className="text-xs text-white/75 ed-mono">Try adjusting your orientation or platform tag filters above.</p>
          <button
            type="button"
            onClick={resetFilters}
            style={{
              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
              color: 'var(--ed-navy-deep, #070B16)',
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs ed-mono font-bold cursor-pointer hover:opacity-95 transition-opacity"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Show All {assets.length} Assets
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 auto-rows-[minmax(200px,auto)] items-start"
        >
          <AnimatePresence mode="popLayout">
            {filteredAssets.map((asset, idx) => {
              const styles = getAssetGridStyles(asset);

              return (
                <motion.div
                  layout
                  key={asset.id}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.015, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseMove={(e) => handleSpotlightMove(e, 0)}
                  onClick={() => setSelectedStudioAsset(asset)}
                  className={`ed-neon-card ed-spotlight-flat ed-cta-shimmer group relative rounded-2xl overflow-hidden cursor-pointer flex flex-col justify-between min-w-0 ${styles.gridSpan}`}
                >
                  {/* Image Container with Aspect Ratio Enforcement */}
                  <div
                    className={`w-full overflow-hidden relative flex items-center justify-center ${styles.containerAspect}`}
                  >
                    <img
                      src={resolveAssetUrl(asset.src || asset.imgUrl)}
                      alt={asset.title}
                      loading="lazy"
                      className={`w-full h-full ${styles.fit} transition-transform duration-500 ease-out group-hover:scale-105`}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = resolveAssetUrl('./assets/img/project-thumbnails/16 by 9/t4.webp');
                      }}
                    />

                    {/* Ultra-Wide Tag Overlay Indicator */}
                    {styles.isUltraWide && (
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#00d4ff]/50 text-[10px] font-mono text-[#00d4ff] flex items-center gap-1.5 shadow-lg pointer-events-none">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">100% Full-Row Ultrawide</span>
                        <span className="sm:hidden">Ultrawide</span>
                      </div>
                    )}

                    {/* Standard Badges Top Right */}
                    <div className="absolute top-3 right-3 flex flex-wrap justify-end gap-1.5 max-w-[60%] pointer-events-none">
                      <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold backdrop-blur-md ${styles.badgeColor}`}>
                        {asset.aspectRatio}
                      </span>
                      {(asset.platformTag || asset.platform) && (
                        <span className="px-2.5 py-1 rounded-lg bg-black/75 border border-white/20 text-[10px] font-mono text-white flex items-center gap-1">
                          <Tag className="w-3 h-3 text-[var(--ed-ice,#B9D8F2)]" />
                          <span>{asset.platformTag || asset.platform}</span>
                        </span>
                      )}
                    </div>

                    {/* Hover Overlay Action Controls */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 pointer-events-none group-hover:pointer-events-auto z-20">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudioAsset(asset);
                        }}
                        className="p-3 rounded-full bg-black/80 hover:bg-[var(--ed-ice-soft,#E3EFFB)] text-white hover:text-[#070B16] border border-white/20 transition-all cursor-pointer"
                        title="Open Fullscreen Lightbox"
                      >
                        <Maximize2 className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleEditClick(e, asset)}
                        className="p-3 rounded-full bg-black/80 hover:bg-[#7b00ff] text-white border border-white/20 transition-all cursor-pointer"
                        title="Edit Asset"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteClick(e, asset)}
                        className="p-3 rounded-full bg-black/80 hover:bg-[#ff006e] text-white border border-white/20 transition-all cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Bottom Meta Bar */}
                  <div className="relative z-10 p-4 border-t border-white/10 flex items-center justify-between gap-3 bg-[#060914]/65">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-sm text-white truncate font-sans group-hover:text-[var(--ed-ice,#B9D8F2)] transition-colors">
                        {asset.title}
                      </div>
                      <div className="text-[11px] font-mono text-white/55 truncate">
                        {asset.orientationGroup} • {asset.description || 'No description'}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-white/45 shrink-0">
                      {new Date(asset.createdAt || Date.now()).toLocaleDateString()}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

    </div>
  );
}
