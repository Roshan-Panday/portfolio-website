/**
 * Lightweight pointer spotlight, reactive border-glint, magnetic button pull,
 * and subtle 3D tilt helpers for glass cards & CTAs.
 * Automatically disables 3D tilt and magnetic pull on touch/coarse pointers or reduced-motion.
 */

let cachedFineMotion = null;

export function canUseFineMotion() {
  if (typeof window === 'undefined') return false;
  if (cachedFineMotion !== null) return cachedFineMotion;
  const fine = window.matchMedia?.('(pointer: fine)').matches;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  cachedFineMotion = Boolean(fine && !reduced);
  return cachedFineMotion;
}

export function handleSpotlightMove(e, maxTilt = 4.5) {
  const el = e.currentTarget;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  el.style.setProperty('--mx', `${x.toFixed(1)}px`);
  el.style.setProperty('--my', `${y.toFixed(1)}px`);

  if (maxTilt > 0 && canUseFineMotion()) {
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rx = (-py * maxTilt * 2).toFixed(2);
    const ry = (px * maxTilt * 2).toFixed(2);
    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
  }
}

export function handleSpotlightLeave(e) {
  const el = e.currentTarget;
  if (!el) return;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}

export const spotlightTiltProps = (maxTilt = 4.5) => ({
  onMouseMove: (e) => handleSpotlightMove(e, maxTilt),
  onMouseLeave: handleSpotlightLeave,
});

export const borderSpotlightProps = () => ({
  onMouseMove: (e) => handleSpotlightMove(e, 0),
});

export function handleMagneticMove(e, strength = 6) {
  if (!canUseFineMotion()) return;
  const el = e.currentTarget;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const nx = (e.clientX - rect.left) / rect.width - 0.5;
  const ny = (e.clientY - rect.top) / rect.height - 0.5;
  const tx = (nx * strength * 2).toFixed(2);
  const ty = (ny * strength * 2).toFixed(2);
  el.style.setProperty('--mgx', `${tx}px`);
  el.style.setProperty('--mgy', `${ty}px`);
}

export function handleMagneticLeave(e) {
  const el = e.currentTarget;
  if (!el) return;
  el.style.setProperty('--mgx', '0px');
  el.style.setProperty('--mgy', '0px');
}

export const magneticButtonProps = (strength = 5.5) => ({
  onMouseMove: (e) => handleMagneticMove(e, strength),
  onMouseLeave: handleMagneticLeave,
});

/* ==========================================================================
   Mobile-Only (< 768px) Single Passive rAF Scroll Coordinator & Motion Tier
   Zero React re-renders per scroll frame; never activates on >= 768px.
   ========================================================================== */

const MOBILE_QUERY = '(max-width: 767px)';
const VALID_TIERS = new Set(['full', 'lite', 'reduced']);
let didSetAutoTier = false;

export function getMobileMotionTier() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 'reduced';

  const rootTier =
    document.documentElement.getAttribute('data-motion') ||
    document.querySelector('.editorial-root')?.getAttribute('data-motion');
  if (rootTier && VALID_TIERS.has(rootTier)) {
    return rootTier;
  }

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'reduced';
  }

  const nav = window.navigator;
  const saveData = Boolean(nav?.connection?.saveData);
  const lowMem = typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const lowCpu = typeof nav?.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
  if (saveData || lowMem || lowCpu) {
    return 'lite';
  }

  return 'full';
}

const listeners = new Set();
let isRunning = false;
let rafId = null;
let lastY = 0;
let lenisAttached = false;
let lenisPoll = null;
let mqList = null;
let tierObserver = null;
let scrollHandler = null;
let lenisHandler = null;
let mqHandler = null;

function syncAutoDataMotion(isMobile) {
  if (typeof document === 'undefined') return;
  const docEl = document.documentElement;
  if (isMobile) {
    if (!docEl.hasAttribute('data-motion')) {
      docEl.setAttribute('data-motion', getMobileMotionTier());
      didSetAutoTier = true;
    }
  } else if (didSetAutoTier) {
    docEl.removeAttribute('data-motion');
    didSetAutoTier = false;
  }
}

function getScrollMetrics(overrideY) {
  const y = typeof overrideY === 'number' ? overrideY : window.scrollY || window.pageYOffset || 0;
  const vh = window.innerHeight || document.documentElement.clientHeight || 0;
  const docHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  const maxScroll = Math.max(0, docHeight - vh);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
  const delta = y - lastY;
  lastY = y;
  return {
    y,
    delta,
    maxScroll,
    progress,
    vh,
    tier: getMobileMotionTier(),
  };
}

function dispatchFrame(overrideY) {
  rafId = null;
  if (!mqList?.matches) return;
  const state = getScrollMetrics(overrideY);
  let keepTicking = false;
  listeners.forEach((cb) => {
    try {
      if (cb(state) === true) keepTicking = true;
    } catch {
      // Ignore individual subscriber errors so the loop remains resilient
    }
  });
  if (keepTicking && rafId === null && mqList?.matches) {
    rafId = requestAnimationFrame(() => dispatchFrame());
  }
}

function scheduleFrame(overrideY) {
  if (!mqList?.matches) return;
  if (rafId !== null) return;
  rafId = requestAnimationFrame(() => dispatchFrame(overrideY));
}

function attachLoop() {
  if (isRunning || typeof window === 'undefined') return;
  mqList = window.matchMedia(MOBILE_QUERY);

  const tryAttachLenis = () => {
    if (window.lenis && typeof window.lenis.on === 'function' && !lenisAttached) {
      window.lenis.on('scroll', lenisHandler);
      lenisAttached = true;
    }
  };

  scrollHandler = () => scheduleFrame(window.scrollY);
  lenisHandler = (e) => scheduleFrame(e?.scroll ?? window.scrollY);

  const startMobile = () => {
    syncAutoDataMotion(true);
    lastY = window.scrollY || 0;
    window.addEventListener('scroll', scrollHandler, { passive: true });
    window.addEventListener('resize', scrollHandler, { passive: true });
    tryAttachLenis();
    if (!lenisPoll) {
      lenisPoll = setInterval(tryAttachLenis, 400);
    }
    scheduleFrame(lastY);
  };

  const stopMobile = () => {
    syncAutoDataMotion(false);
    window.removeEventListener('scroll', scrollHandler);
    window.removeEventListener('resize', scrollHandler);
    if (lenisPoll) {
      clearInterval(lenisPoll);
      lenisPoll = null;
    }
    if (lenisAttached && window.lenis && typeof window.lenis.off === 'function') {
      window.lenis.off('scroll', lenisHandler);
    }
    lenisAttached = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  mqHandler = (e) => {
    if (e.matches) startMobile();
    else stopMobile();
  };

  if (mqList.addEventListener) mqList.addEventListener('change', mqHandler);
  else mqList.addListener?.(mqHandler);

  if (typeof MutationObserver !== 'undefined') {
    tierObserver = new MutationObserver(() => {
      if (mqList?.matches) scheduleFrame(window.scrollY);
    });
    tierObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });
  }

  if (mqList.matches) {
    startMobile();
  }
  isRunning = true;
}

function detachLoop() {
  if (!isRunning || typeof window === 'undefined') return;
  window.removeEventListener('scroll', scrollHandler);
  window.removeEventListener('resize', scrollHandler);
  if (lenisPoll) {
    clearInterval(lenisPoll);
    lenisPoll = null;
  }
  if (lenisAttached && window.lenis && typeof window.lenis.off === 'function') {
    window.lenis.off('scroll', lenisHandler);
  }
  lenisAttached = false;
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (mqList && mqHandler) {
    if (mqList.removeEventListener) mqList.removeEventListener('change', mqHandler);
    else mqList.removeListener?.(mqHandler);
  }
  if (tierObserver) {
    tierObserver.disconnect();
    tierObserver = null;
  }
  syncAutoDataMotion(false);
  isRunning = false;
}

export function subscribeMobileScroll(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') {
    return () => {};
  }
  listeners.add(callback);
  attachLoop();
  if (mqList?.matches) {
    scheduleFrame(window.scrollY);
  }

  return () => {
    listeners.delete(callback);
    if (listeners.size === 0) {
      detachLoop();
    }
  };
}
