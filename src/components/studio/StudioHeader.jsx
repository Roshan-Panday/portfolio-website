import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { Sparkles, Image, ShieldCheck, Lock, ArrowLeft, Layers, Grid } from 'lucide-react';
import { Link } from 'react-router-dom';
import mediaManifest from '../../redesign/data/mediaManifest.json';
import { mergeStudioAssetsWithManifest } from '../../utils/normalizeStudioAsset';
import { spotlightTiltProps } from '../../redesign/utils/motionEffects';

export function StudioHeader({ compactTop = false, assets: propAssets }) {
  const { data, toggleCmsModal } = usePortfolioStore();

  const assets = useMemo(() => {
    if (Array.isArray(propAssets) && propAssets.length > 0) return propAssets;
    const raw =
      data?.studioAssets && data.studioAssets.length > 0
        ? data.studioAssets
        : data?.assets || [];
    return mergeStudioAssetsWithManifest(raw, mediaManifest.allThumbnails);
  }, [propAssets, data?.studioAssets, data?.assets]);

  const totalAssets = assets.length;
  const ultraWideCount = assets.filter(
    (a) => a.orientationGroup === 'Ultra-Wide' || a.aspectRatio === '4:1' || a.aspectRatio === '55:9'
  ).length;
  const platformTagsCount = new Set(assets.map((a) => a.platformTag).filter(Boolean)).size;

  const statItems = [
    {
      label: 'Total Assets',
      value: totalAssets,
      icon: Image,
      accent: 'var(--ed-ice-soft, #E3EFFB)',
    },
    {
      label: 'Ultra-Wide (4:1 / 55:9)',
      value: ultraWideCount,
      icon: Layers,
      accent: 'var(--ed-accent, #38BDF8)',
    },
    {
      label: 'Platform Tags',
      value: platformTagsCount,
      icon: Grid,
      accent: 'var(--ed-accent-2, #B9D8F2)',
    },
    {
      label: 'Ratio Groups',
      value: '6 Groups',
      icon: ShieldCheck,
      accent: '#6EE7B7',
    },
  ];

  return (
    <div
      className={`relative border-b border-white/10 ${compactTop ? 'pt-6 sm:pt-8' : 'pt-24'} pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 overflow-hidden backdrop-blur-xl`}
      style={{ backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.48))' }}
    >
      {/* Theme-synced Ambient Glows */}
      <div
        className="absolute top-0 left-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-35"
        style={{ background: 'radial-gradient(circle, var(--ed-orb-1, rgba(56,189,248,0.34)), transparent 70%)' }}
      />
      <div
        className="absolute top-1/2 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-30"
        style={{ background: 'radial-gradient(circle, var(--ed-orb-2, rgba(185,216,242,0.32)), transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto relative z-10 space-y-7">
        {/* Top Breadcrumb & Persistence Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs ed-mono text-white/60">
            <Link to="/" className="hover:text-[var(--ed-accent,#38BDF8)] flex items-center gap-1 transition-colors no-underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio Home</span>
            </Link>
            <span>/</span>
            <span className="text-[var(--ed-accent,#38BDF8)] font-semibold">STUDIO ASSET CMS</span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/30 text-[11px] ed-mono text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Local Persistence Active (`rp_cached_assets`)</span>
          </span>
        </div>

        {/* Title Section & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-3xl">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs ed-mono"
              style={{
                backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.68))',
                borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.35))',
                color: 'var(--ed-ice, #B9D8F2)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)] animate-pulse" />
              <span>ROSHAN PANDAY — MEDIA ASSET MANAGER</span>
            </div>
            <h1 className="ed-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Asset Studio &amp; <span className="ed-accent-text italic font-normal">Gallery CMS</span>
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed font-sans">
              Browse all {totalAssets} merged thumbnails and brand marks, filter across 6 orientation groups or platform tags, and inspect full-resolution artwork with pinch, wheel zoom, and swipe.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => toggleCmsModal(true)}
              className="min-h-[42px] px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white/85 hover:text-white border border-white/15 hover:border-[var(--ed-accent,#38BDF8)]/60 text-xs ed-mono flex items-center gap-2 transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>CMS Admin</span>
            </button>
          </div>
        </motion.div>

        {/* Stats Counter Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 pt-4 border-t border-white/10 ed-mono">
          {statItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 + idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                {...spotlightTiltProps(3)}
                className="ed-glass-card ed-spotlight-card p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 min-w-0"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 bg-white/10 shrink-0"
                  style={{ color: item.accent }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-white/55 uppercase tracking-wider truncate">
                    {item.label}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold truncate" style={{ color: item.accent }}>
                    {item.value}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
