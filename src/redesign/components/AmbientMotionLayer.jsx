import React, { useEffect, useRef } from 'react';
import { subscribeMobileScroll } from '../utils/motionEffects';

/**
 * Persistent, GPU-light volumetric ambient backdrop layer fixed behind all editorial content
 * and sub-routes. Auto-tints via CSS variables from the active theme.
 */
export function AmbientMotionLayer() {
  const pointerAuraRef = useRef(null);
  const bloomsRef = useRef(null);

  useEffect(() => {
    const aura = pointerAuraRef.current;
    if (!aura || typeof window === 'undefined') return undefined;

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) {
      return undefined;
    }

    let targetX = window.innerWidth * 0.55;
    let targetY = window.innerHeight * 0.38;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const onMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.09;
      currentY += (targetY - currentY) * 0.09;
      aura.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate3d(-50%, -50%, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Mobile-only (< 768px): gentle ~0.10x radial bloom scroll drift (full tier only; static in lite/reduced)
  useEffect(() => {
    const el = bloomsRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const unsub = subscribeMobileScroll(({ y, tier }) => {
      const shift = tier === 'full' ? -Math.min(y * 0.1, 320) : 0;
      el.style.setProperty('--ed-ambient-y', `${shift.toFixed(1)}px`);
    });

    return () => {
      unsub();
      el.style.removeProperty('--ed-ambient-y');
    };
  }, []);

  return (
    <div className="ed-ambient-layer" aria-hidden="true">
      {/* Perspective dot/tech grid with radial vignette fade */}
      <div className="ed-ambient-dotgrid" />

      {/* Subtle animated mesh/grid shimmer */}
      <div className="ed-ambient-mesh" />

      {/* Upper-corner volumetric stage spotlight cones */}
      <div className="ed-ambient-beam ed-ambient-beam--left" />
      <div className="ed-ambient-beam ed-ambient-beam--right" />

      {/* Drifting aurora gradient orbs */}
      <div ref={bloomsRef} className="ed-ambient-blooms-scroll">
        <span className="ed-ambient-orb ed-ambient-orb--one" />
        <span className="ed-ambient-orb ed-ambient-orb--two" />
        <span className="ed-ambient-orb ed-ambient-orb--three" />
      </div>

      {/* Pointer-tracking ambient spotlight aura (desktop fine pointers only) */}
      <div ref={pointerAuraRef} className="ed-ambient-pointer-aura" />

      {/* Gentle rising luminous micro-sparks */}
      <span className="ed-ambient-particle ed-ambient-particle--1" />
      <span className="ed-ambient-particle ed-ambient-particle--2" />
      <span className="ed-ambient-particle ed-ambient-particle--3" />
      <span className="ed-ambient-particle ed-ambient-particle--4" />
      <span className="ed-ambient-particle ed-ambient-particle--5" />
      <span className="ed-ambient-particle ed-ambient-particle--6" />
      <span className="ed-ambient-particle ed-ambient-particle--7" />
      <span className="ed-ambient-particle ed-ambient-particle--8" />
      <span className="ed-ambient-particle ed-ambient-particle--9" />
      <span className="ed-ambient-particle ed-ambient-particle--10" />

      {/* Ultra-subtle film grain overlay */}
      <div className="ed-ambient-grain" />
    </div>
  );
}

export default AmbientMotionLayer;
