import React from 'react';
import { ExternalLink, Maximize2, Play, Sparkles } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/resolveAssetUrl';
import { spotlightTiltProps } from '../../redesign/utils/motionEffects';
import { ShowcaseCoverVisual } from './DemoCardPoster';

export function ShowcaseCard({ demo, onOpenModal }) {
  const fullIframeUrl =
    demo.previewType !== 'component' && demo.iframeUrl
      ? resolveAssetUrl(demo.iframeUrl)
      : null;

  const featureChips = demo.featureChips || demo.features || [];

  return (
    <article
      {...spotlightTiltProps(3.5)}
      className={`ed-neon-card ed-spotlight-card w-full rounded-3xl overflow-hidden flex flex-col justify-between group min-w-0 ${
        demo.featured ? 'ring-1 ring-white/20' : ''
      }`}
    >
      {/* Art-Directed Miniature CSS/SVG Banner */}
      <div
        onClick={() => onOpenModal(demo)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenModal(demo);
          }
        }}
        aria-label={`Launch ${demo.title} interactive demo`}
        className="relative z-10 h-44 border-b border-white/10 overflow-hidden cursor-pointer group/frame"
      >
        <ShowcaseCoverVisual demo={demo} />

        {/* Subtle Hover Launch Pill */}
        <div className="absolute inset-0 z-20 bg-[#040711]/55 opacity-0 group-hover/frame:opacity-100 transition-all duration-250 flex items-center justify-center backdrop-blur-[2px]">
          <span
            style={{
              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
              color: 'var(--ed-navy-deep, #070B16)',
            }}
            className="px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xl group-hover/frame:scale-105 transition-transform"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Live Demo</span>
          </span>
        </div>
      </div>

      {/* Card Body: Industry + Vibe + Copy + Feature Chips */}
      <div className="relative z-10 p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          {/* Industry & Vibe Pills */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-full border text-[10px] ed-mono font-bold uppercase tracking-wider"
              style={{
                borderColor: `${demo.themeColor || '#38BDF8'}55`,
                backgroundColor: `${demo.themeColor || '#38BDF8'}18`,
                color: '#F1F5F9',
              }}
            >
              {demo.industryLabel || demo.categoryLabel}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[10px] ed-mono text-white/85">
              <Sparkles
                className="w-3 h-3"
                style={{ color: demo.themeColor || 'var(--ed-accent, #38BDF8)' }}
              />
              <span>{demo.featured ? `Flagship · ${demo.vibe}` : demo.vibe || 'Studio'}</span>
            </span>
          </div>

          <div>
            <h3 className="ed-serif text-lg sm:text-xl font-bold text-white group-hover:text-[var(--ed-ice,#B9D8F2)] transition-colors leading-snug">
              {demo.title}
            </h3>
            <p className="text-[11.5px] text-white/60 ed-mono mt-0.5 truncate">
              {demo.tagline}
            </p>
          </div>

          <p className="text-xs text-white/75 font-sans leading-relaxed line-clamp-2">
            {demo.description}
          </p>
        </div>

        {/* Feature Count Chips (e.g., Room Picker · Coupon · Voucher) */}
        <div className="pt-1 flex flex-wrap items-center gap-1.5">
          {featureChips.slice(0, 3).map((chip, idx) => (
            <span
              key={idx}
              className="px-2.5 py-0.5 rounded-full bg-white/[0.07] text-[10px] ed-mono text-white/80 border border-white/10 truncate max-w-full"
            >
              {chip}
            </span>
          ))}
          {featureChips.length > 0 && (
            <span className="text-[10px] ed-mono text-white/50 ml-auto">
              {demo.features?.length || featureChips.length} features
            </span>
          )}
        </div>
      </div>

      {/* Footer Launch Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3 border-t border-white/10 flex items-center justify-between gap-2 bg-[#060914]/55">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {(demo.tags || []).slice(0, 2).map((tag, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] ed-mono text-white/65 border border-white/10 truncate"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenModal(demo)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-[var(--ed-ice-soft,#E3EFFB)] text-white hover:text-[#070B16] border border-white/15 text-xs ed-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Open Demo</span>
          </button>

          {fullIframeUrl && (
            <a
              href={fullIframeUrl}
              target="_blank"
              rel="noreferrer"
              title="Open standalone HTML mini-site in new tab"
              aria-label={`Open ${demo.title} in new tab`}
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/15 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default ShowcaseCard;
