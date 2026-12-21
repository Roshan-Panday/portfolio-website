import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Image as ImageIcon, Layers } from 'lucide-react';
import { InteractivePlayground } from '../components/InteractivePlayground';

export function PlaygroundRoute({ isEditorial = true, onSwitchToClassic, onSwitchToEditorial }) {
  useEffect(() => {
    document.title = 'Playground | Roshan Panday';
  }, []);

  return (
    <div
      className={isEditorial ? 'ed-subpage-shell min-h-screen pb-24 overflow-x-hidden touch-pan-y' : 'min-h-screen bg-[var(--bg,#020209)] pb-24 overflow-x-hidden touch-pan-y'}
      style={{
        paddingTop: isEditorial ? 'calc(var(--editorial-nav-h, 92px) + 20px)' : '80px',
        ...(isEditorial ? { color: 'var(--ed-ice-soft, #E3EFFB)' } : { backgroundColor: 'var(--bg)' }),
      }}
    >
      {isEditorial && (
        <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-8 mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Link
              to="/"
              onClick={() => onSwitchToEditorial?.()}
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.16em] min-h-[44px]"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>Editorial Home</span>
            </Link>
            <Link
              to="/work"
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.15em] min-h-[44px]"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--ed-accent-2,#B9D8F2)]" />
              <span>Showcase</span>
            </Link>
            <Link
              to="/studio"
              className="ed-subpage-nav-pill ed-mono text-[11px] uppercase tracking-[0.15em] hidden sm:inline-flex min-h-[44px]"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              <span>Studio</span>
            </Link>
          </div>
          {typeof onSwitchToClassic === 'function' && (
            <button
              type="button"
              onClick={onSwitchToClassic}
              className="ed-subpage-nav-pill ed-mono text-[10px] uppercase tracking-[0.16em] cursor-pointer min-h-[44px]"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--ed-ice,#B9D8F2)]" />
              <span>Classic Modes</span>
            </button>
          )}
        </div>
      )}

      <InteractivePlayground />
    </div>
  );
}
