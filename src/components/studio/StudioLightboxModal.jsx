import React, { useMemo } from 'react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { Download, Edit3, ShieldAlert } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/resolveAssetUrl';
import mediaManifest from '../../redesign/data/mediaManifest.json';
import { mergeStudioAssetsWithManifest } from '../../utils/normalizeStudioAsset';
import { EditorialLightbox } from '../../redesign/components/EditorialLightbox';

const FALLBACK_THUMB = './assets/img/project-thumbnails/16 by 9/t4.webp';

export function StudioLightboxModal({ assets: propAssets }) {
  const {
    selectedStudioAsset,
    setSelectedStudioAsset,
    setAssetToEdit,
    setAssetEditModalOpen,
    isAssetEditModalOpen,
    data,
  } = usePortfolioStore();

  const assets = useMemo(() => {
    if (Array.isArray(propAssets)) return propAssets;
    const rawAssets =
      data?.studioAssets && data.studioAssets.length > 0
        ? data.studioAssets
        : data?.assets && data.assets.length > 0
          ? data.assets
          : [];
    return mergeStudioAssetsWithManifest(rawAssets, mediaManifest.allThumbnails);
  }, [propAssets, data?.studioAssets, data?.assets]);

  const currentIndex = useMemo(() => {
    if (!selectedStudioAsset) return -1;
    return assets.findIndex((a) => a.id === selectedStudioAsset.id);
  }, [assets, selectedStudioAsset]);

  // If the selected asset isn't in the filtered list (edge case), include it safely
  const lightboxItems = useMemo(() => {
    const source =
      currentIndex >= 0
        ? assets
        : selectedStudioAsset
          ? [selectedStudioAsset]
          : assets;

    return source.map((asset) => {
      const isUltraWide =
        asset.orientationGroup === 'Ultra-Wide' ||
        asset.aspectRatio === '4:1' ||
        asset.aspectRatio === '55:9';

      return {
        id: asset.id,
        src: resolveAssetUrl(asset.src || asset.imgUrl),
        title: asset.title,
        category: asset.orientationGroup || asset.category || 'Studio Asset',
        aspectRatio: asset.aspectRatio,
        platformTag: asset.platformTag || asset.platform,
        description: asset.description || 'No description provided.',
        isUltraWide,
        _raw: asset,
      };
    });
  }, [assets, currentIndex, selectedStudioAsset]);

  const resolvedIndex = selectedStudioAsset
    ? currentIndex >= 0
      ? currentIndex
      : 0
    : -1;

  const activeEntry = resolvedIndex >= 0 ? lightboxItems[resolvedIndex] : null;

  return (
    <EditorialLightbox
      items={lightboxItems}
      currentIndex={resolvedIndex}
      disableEscape={Boolean(isAssetEditModalOpen)}
      fallbackSrc={resolveAssetUrl(FALLBACK_THUMB)}
      onChangeIndex={(nextIdx) => {
        const nextItem = lightboxItems[nextIdx];
        if (nextItem?._raw) {
          setSelectedStudioAsset(nextItem._raw);
        }
      }}
      onClose={() => setSelectedStudioAsset(null)}
      headerActions={
        activeEntry ? (
          <div className="flex items-center gap-2">
            {activeEntry.isUltraWide && (
              <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 ed-mono text-[10px] uppercase tracking-wider text-[#B9D8F2]">
                <ShieldAlert className="w-3.5 h-3.5" />
                Ultra-Wide
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setAssetToEdit(activeEntry._raw);
                setAssetEditModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[var(--ed-ice-soft,#E3EFFB)] border border-white/20 text-xs ed-mono transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span className="hidden sm:inline">Edit Asset</span>
            </button>
          </div>
        ) : null
      }
      footerActions={
        activeEntry ? (
          <a
            href={activeEntry.src}
            target="_blank"
            rel="noreferrer"
            style={{
              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
              color: 'var(--ed-navy-deep, #070B16)',
            }}
            className="px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:opacity-90 transition-opacity no-underline"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Open Original</span>
          </a>
        ) : null
      }
    />
  );
}

export default StudioLightboxModal;
