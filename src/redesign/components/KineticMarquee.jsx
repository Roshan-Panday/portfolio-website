import React, { useEffect, useRef } from 'react';
import { subscribeMobileScroll } from '../utils/motionEffects';

const DEFAULT_ITEMS = [
  'SYSTEM ARCHITECT',
  '3D & MOTION',
  'ESPORTS GFX',
  'AI ASSISTANTS',
  'LL.B. (HONS.)',
  'FULL-STACK',
];

export function KineticMarquee({ items = DEFAULT_ITEMS, reverse = false, subtle = false, mobileOnly = false }) {
  const repeated = [...items, ...items, ...items, ...items];
  const velocityWrapRef = useRef(null);
  const trackRef = useRef(null);

  // Desktop (>= 768px) skew-on-scroll behavior (untouched)
  useEffect(() => {
    const el = velocityWrapRef.current;
    if (!el || typeof window === 'undefined') return undefined;
    if (mobileOnly) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const mobileMq = window.matchMedia?.('(max-width: 767px)');
    if (mobileMq?.matches) return undefined;

    let lastY = window.scrollY || 0;
    let targetSkew = 0;
    let currentSkew = 0;
    let rafId = null;

    const updateVelocity = (y) => {
      if (mobileMq?.matches) return;
      const delta = y - lastY;
      lastY = y;
      const clamped = Math.max(-5.5, Math.min(5.5, delta * 0.16));
      targetSkew = reverse ? -clamped : clamped;
    };

    const onNativeScroll = () => updateVelocity(window.scrollY || 0);
    const onLenisScroll = (e) => updateVelocity(e?.scroll ?? window.scrollY ?? 0);

    const tick = () => {
      if (mobileMq?.matches) {
        rafId = null;
        return;
      }
      currentSkew += (targetSkew - currentSkew) * 0.14;
      targetSkew *= 0.86;
      if (Math.abs(currentSkew) < 0.02 && Math.abs(targetSkew) < 0.02) {
        currentSkew = 0;
      }
      el.style.transform = `skewX(${currentSkew.toFixed(2)}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onNativeScroll, { passive: true });
    let attachedLenis = false;
    const attachLenis = () => {
      if (window.lenis && typeof window.lenis.on === 'function' && !attachedLenis) {
        window.lenis.on('scroll', onLenisScroll);
        attachedLenis = true;
      }
    };
    attachLenis();
    const poll = setInterval(attachLenis, 400);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      clearInterval(poll);
      if (attachedLenis && window.lenis && typeof window.lenis.off === 'function') {
        window.lenis.off('scroll', onLenisScroll);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reverse, mobileOnly]);

  // Mobile-only (< 768px): respond to scroll direction/velocity via shared rAF loop; paused in lite/reduced
  useEffect(() => {
    const wrap = velocityWrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track || typeof window === 'undefined') return undefined;

    let currentSkew = 0;
    let targetSkew = 0;
    let currentRate = 1;
    let targetRate = 1;

    const setTrackPlayback = (rate, paused) => {
      track.style.animationPlayState = paused ? 'paused' : 'running';
      if (typeof track.getAnimations === 'function') {
        const anims = track.getAnimations();
        for (let i = 0; i < anims.length; i += 1) {
          anims[i].playbackRate = paused ? 0 : rate;
        }
      }
    };

    const unsub = subscribeMobileScroll(({ delta, tier }) => {
      if (tier === 'lite' || tier === 'reduced') {
        currentSkew = 0;
        targetSkew = 0;
        currentRate = 1;
        targetRate = 1;
        wrap.style.transform = '';
        setTrackPlayback(0, true);
        return false;
      }

      if (Math.abs(delta) > 0.25) {
        const clampedSkew = Math.max(-3.6, Math.min(3.6, delta * 0.12));
        targetSkew = reverse ? -clampedSkew : clampedSkew;
        const speedBoost = delta >= 0
          ? 1 + Math.min(2.1, delta * 0.085)
          : Math.max(-0.75, 1 + delta * 0.09);
        targetRate = speedBoost;
      }

      currentSkew += (targetSkew - currentSkew) * 0.16;
      targetSkew *= 0.84;
      currentRate += (targetRate - currentRate) * 0.15;
      targetRate += (1 - targetRate) * 0.1;

      if (Math.abs(currentSkew) < 0.03 && Math.abs(targetSkew) < 0.03) {
        currentSkew = 0;
      }
      if (Math.abs(currentRate - 1) < 0.02 && Math.abs(targetRate - 1) < 0.02) {
        currentRate = 1;
        targetRate = 1;
      }

      wrap.style.transform = currentSkew !== 0 ? `skewX(${currentSkew.toFixed(2)}deg)` : '';
      setTrackPlayback(currentRate, false);

      return currentSkew !== 0 || currentRate !== 1;
    });

    return () => {
      unsub();
      wrap.style.transform = '';
      track.style.animationPlayState = '';
    };
  }, [reverse]);

  return (
    <div
      className={`ed-kinetic-band ${subtle ? 'is-subtle' : ''} ${mobileOnly ? 'ed-kinetic-band--mobile-only' : ''}`}
      aria-hidden="true"
    >
      <div ref={velocityWrapRef} className="ed-kinetic-velocity">
        <div ref={trackRef} className={`ed-kinetic-track ${reverse ? 'is-reverse' : ''}`}>
          {repeated.map((label, idx) => (
            <span key={`${label}-${idx}`} className="ed-kinetic-item">
              <span className="ed-kinetic-dot" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default KineticMarquee;
