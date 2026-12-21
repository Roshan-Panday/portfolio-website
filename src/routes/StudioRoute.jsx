import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Layers, Sparkles } from 'lucide-react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { StudioHeader } from '../components/studio/StudioHeader';
import { StudioGalleryGrid } from '../components/studio/StudioGalleryGrid';
import { StudioLightboxModal } from '../components/studio/StudioLightboxModal';
import { AssetEditModal } from '../components/studio/AssetEditModal';
import mediaManifest from '../redesign/data/mediaManifest.json';
import { mergeStudioAssetsWithManifest } from '../utils/normalizeStudioAsset';

export function StudioRoute({ isEditorial = true, onSwitchToClassic, onSwitchToEditorial }) {
  const { data, fetchPortfolioData } = usePortfolioStore();

  useEffect(() => {
    if (!data) {
      fetchPortfolioData();
    }
    document.title = 'Asset Studio & Gallery | Roshan Panday';
  }, []);

  const mergedStudioAssets = useMemo(() => {
    const raw =
      data?.studioAssets && data.studioAssets.length > 0
        ? data.studioAssets
        : data?.assets && data.assets.length > 0
          ? data.assets
          : [];
    return mergeStudioAssetsWithManifest(raw, mediaManifest.allThumbnails);
  }, [data?.studioAssets, data?.assets]);

  const [filteredAssets, setFilteredAssets] = useState(mergedStudioAssets);

  useEffect(() => {
    setFilteredAssets(mergedStudioAssets);
  }, [mergedStudioAssets]);

  return (
    <div
      className={
        isEditorial
          ? 'ed-subpage-shell min-h-screen pt-24 pb-28 selection:bg-[#B9D8F2]/30 selection:text-white'
          : 'min-h-screen text-white selection:bg-[#00d4ff]/30 selection:text-white'
      }
      style={isEditorial ? { color: 'var(--ed-ice-soft, #E3EFFB)' } : { backgroundColor: 'var(--bg)' }}
    >
      {isEditorial && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 mb-5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Link
              to="/"
              onClick={() => onSwitchToEditorial?.()}
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.16em]"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>Editorial Home</span>
            </Link>
            <Link
              to="/work"
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.15em]"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--ed-accent-2,#B9D8F2)]" />
              <span>Showcase</span>
            </Link>
            <Link
              to="/playground"
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.15em] hidden sm:inline-flex"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>Playground</span>
            </Link>
          </div>
          {typeof onSwitchToClassic === 'function' && (
            <button
              type="button"
              onClick={onSwitchToClassic}
              className="ed-subpage-nav-pill ed-mono text-[10px] uppercase tracking-[0.16em] cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--ed-ice,#B9D8F2)]" />
              <span>Classic Modes</span>
            </button>
          )}
        </div>
      )}

      {/* Header Banner */}
      <StudioHeader compactTop={isEditorial} assets={mergedStudioAssets} />

      {/* Main Filterable Bento Gallery Grid */}
      <StudioGalleryGrid
        assets={mergedStudioAssets}
        onFilteredAssetsChange={setFilteredAssets}
      />

      {/* Fullscreen Lightbox Modal (synced to active filtered list) */}
      <StudioLightboxModal assets={filteredAssets} />

      {/* Asset Edit Modal */}
      <AssetEditModal />
    </div>
  );
}

export default StudioRoute;
