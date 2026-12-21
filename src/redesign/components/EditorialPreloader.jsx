import React, { useEffect, useState } from 'react';

const PRELOADER_KEY = 'rp_editorial_preloader_seen';

export function EditorialPreloader() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem(PRELOADER_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);
  const [wiping, setWiping] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let current = 0;
    const duration = 900; // fast, sleek ~0.9s count
    const startTime = performance.now();
    let rafId = 0;
    let wipeTimer = 0;
    let closeTimer = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - ratio, 3);
      current = Math.round(eased * 100);
      setProgress(current);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        try {
          sessionStorage.setItem(PRELOADER_KEY, '1');
        } catch {
          // ignore storage errors
        }
        wipeTimer = window.setTimeout(() => {
          setWiping(true);
        }, 180);
        closeTimer = window.setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = prevOverflow;
        }, 920);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(wipeTimer);
      window.clearTimeout(closeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  const formatted = String(progress).padStart(2, '0');

  return (
    <div
      className={`ed-preloader ${wiping ? 'is-wiping' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="ed-preloader-inner">
        <div className="ed-mono text-[11px] uppercase tracking-[0.3em] text-[#B9D8F2]/75 mb-5">
          Portfolio · New Delhi
        </div>
        <h1 className="ed-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.06em] text-[#E3EFFB] uppercase text-center leading-tight">
          Roshan <em className="italic font-normal text-[#B9D8F2]">Panday</em>
        </h1>

        <div className="mt-8 w-full max-w-xs mx-auto">
          <div className="h-px w-full bg-[#E3EFFB]/15 overflow-hidden relative">
            <div
              className="absolute inset-y-0 left-0 bg-[#B9D8F2] shadow-[0_0_16px_rgba(185,216,242,0.85)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between ed-mono text-[11px] tracking-[0.2em] text-[#B9D8F2]/80">
            <span>INITIALIZING</span>
            <span className="tabular-nums text-[#E3EFFB] font-semibold">{formatted}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditorialPreloader;
