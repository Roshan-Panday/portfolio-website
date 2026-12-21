import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.35;
const DOUBLE_TAP_ZOOM = 2;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getTouchDistance(t1, t2) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

/**
 * Shared Interactive Lightbox used across Home Thumbnail Vault and /studio.
 * Supports keyboard + button + swipe navigation, wheel/pinch/double-tap zoom (100%-300%),
 * drag/touch panning while zoomed in, scroll locking, and portal rendering above navbars & ROSA AI.
 */
export function EditorialLightbox({
  items = [],
  currentIndex = -1,
  onChangeIndex,
  onClose,
  headerActions = null,
  footerActions = null,
  disableEscape = false,
  fallbackSrc = '',
}) {
  const isOpen = Array.isArray(items) && items.length > 0 && currentIndex >= 0 && currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;

  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [imgErrored, setImgErrored] = useState(false);

  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const lastTouchToggleRef = useRef(0);

  // Gesture tracking refs to avoid stale closures during touch/mouse moves
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const touchStateRef = useRef({
    mode: null, // 'pan' | 'swipe' | 'pinch'
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    pinchStartDist: 0,
    pinchStartZoom: 1,
    lastTapTime: 0,
    moved: false,
  });

  const resetTransform = useCallback(() => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
    setSwipeOffsetX(0);
    setIsDragging(false);
  }, []);

  const clampPan = useCallback((nextX, nextY, targetZoom) => {
    if (targetZoom <= MIN_ZOOM + 0.01) {
      return { x: 0, y: 0 };
    }
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) {
      const fallbackBound = 320 * (targetZoom - 1);
      return {
        x: clamp(nextX, -fallbackBound, fallbackBound),
        y: clamp(nextY, -fallbackBound, fallbackBound),
      };
    }

    const stageRect = stage.getBoundingClientRect();
    const imgW = img.offsetWidth || stageRect.width * 0.8;
    const imgH = img.offsetHeight || stageRect.height * 0.8;

    const maxX = Math.max(80, (imgW * targetZoom - stageRect.width * 0.55) / 2);
    const maxY = Math.max(80, (imgH * targetZoom - stageRect.height * 0.55) / 2);

    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  }, []);

  const applyZoom = useCallback(
    (nextZoom) => {
      const clamped = Number(clamp(nextZoom, MIN_ZOOM, MAX_ZOOM).toFixed(2));
      setZoom(clamped);
      if (clamped <= MIN_ZOOM + 0.01) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((prev) => clampPan(prev.x, prev.y, clamped));
      }
    },
    [clampPan]
  );

  const handlePrev = useCallback(() => {
    if (!items.length || typeof onChangeIndex !== 'function') return;
    const nextIdx = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
    resetTransform();
    onChangeIndex(nextIdx);
  }, [items.length, currentIndex, onChangeIndex, resetTransform]);

  const handleNext = useCallback(() => {
    if (!items.length || typeof onChangeIndex !== 'function') return;
    const nextIdx = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
    resetTransform();
    onChangeIndex(nextIdx);
  }, [items.length, currentIndex, onChangeIndex, resetTransform]);

  // Reset zoom, pan & error flag whenever the active slide changes or lightbox opens
  useEffect(() => {
    resetTransform();
    setImgErrored(false);
  }, [currentIndex, currentItem?.src, isOpen, resetTransform]);

  // Lock background page scroll + Lenis while open, restore cleanly on close
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const lenisWasRunning = Boolean(window.lenis && typeof window.lenis.stop === 'function');
    if (lenisWasRunning) {
      window.lenis.stop();
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
    };
  }, [isOpen]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight, +, -, 0)
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (e) => {
      if (disableEscape) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoom(zoom + ZOOM_STEP);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        applyZoom(zoom - ZOOM_STEP);
      } else if (e.key === '0') {
        e.preventDefault();
        resetTransform();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, disableEscape, onClose, handlePrev, handleNext, applyZoom, zoom, resetTransform]);

  // Non-passive wheel listener on stage so wheel zoom never scrolls background
  useEffect(() => {
    const stage = stageRef.current;
    if (!isOpen || !stage) return undefined;

    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      setZoom((prev) => {
        const next = Number(clamp(prev + delta, MIN_ZOOM, MAX_ZOOM).toFixed(2));
        if (next <= MIN_ZOOM + 0.01) {
          setPan({ x: 0, y: 0 });
        } else {
          setPan((p) => clampPan(p.x, p.y, next));
        }
        return next;
      });
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [isOpen, clampPan]);

  // Desktop mouse drag panning while zoomed in
  useEffect(() => {
    if (!isOpen) return undefined;

    const onMouseMove = (e) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (Math.hypot(dx, dy) > 3) {
        ds.moved = true;
      }
      setPan(clampPan(ds.originX + dx, ds.originY + dy, zoom));
    };

    const onMouseUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isOpen, zoom, clampPan]);

  if (!isOpen || !currentItem || typeof document === 'undefined') {
    return null;
  }

  const isZoomed = zoom > MIN_ZOOM + 0.02;
  const zoomPercent = Math.round(zoom * 100);
  const counterText = `${String(currentIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;

  const handleStageBackdropClick = (e) => {
    if (dragStateRef.current.moved || touchStateRef.current.moved) {
      dragStateRef.current.moved = false;
      touchStateRef.current.moved = false;
      return;
    }
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  const handleImageMouseDown = (e) => {
    if (!isZoomed || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleImageDoubleClick = (e) => {
    e.stopPropagation();
    if (Date.now() - lastTouchToggleRef.current < 450) return;
    if (isZoomed) {
      resetTransform();
    } else {
      applyZoom(DOUBLE_TAP_ZOOM);
    }
  };

  const handleTouchStart = (e) => {
    // Do not hijack taps on floating nav arrows, toolbar buttons, or links
    if (e.target?.closest?.('button, a, .ed-lightbox-toolbar')) {
      return;
    }

    const ts = touchStateRef.current;

    if (e.touches.length === 2) {
      ts.mode = 'pinch';
      ts.pinchStartDist = getTouchDistance(e.touches[0], e.touches[1]);
      ts.pinchStartZoom = zoom;
      ts.moved = true;
      setSwipeOffsetX(0);
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = Date.now();
      // Double-tap detection
      if (now - ts.lastTapTime < 280) {
        ts.lastTapTime = 0;
        lastTouchToggleRef.current = now;
        if (isZoomed) {
          resetTransform();
        } else {
          applyZoom(DOUBLE_TAP_ZOOM);
        }
        return;
      }
      ts.lastTapTime = now;

      ts.startX = touch.clientX;
      ts.startY = touch.clientY;
      ts.originX = pan.x;
      ts.originY = pan.y;
      ts.moved = false;
      ts.mode = isZoomed ? 'pan' : 'swipe';
    }
  };

  const handleTouchMove = (e) => {
    const ts = touchStateRef.current;

    if (ts.mode === 'pinch' && e.touches.length === 2) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      if (ts.pinchStartDist > 0) {
        const ratio = dist / ts.pinchStartDist;
        applyZoom(ts.pinchStartZoom * ratio);
      }
      return;
    }

    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - ts.startX;
    const dy = touch.clientY - ts.startY;

    if (Math.hypot(dx, dy) > 6) {
      ts.moved = true;
    }

    if (ts.mode === 'pan' && isZoomed) {
      // Pan image instead of swiping slides
      setPan(clampPan(ts.originX + dx, ts.originY + dy, zoom));
    } else if (ts.mode === 'swipe' && !isZoomed && items.length > 1) {
      // Horizontal swipe preview when at 100% zoom
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        setSwipeOffsetX(clamp(dx * 0.45, -110, 110));
      }
    }
  };

  const handleTouchEnd = (e) => {
    const ts = touchStateRef.current;

    if (ts.mode === 'swipe' && !isZoomed && items.length > 1 && e.changedTouches.length === 1) {
      const touch = e.changedTouches[0];
      const dx = touch.clientX - ts.startX;
      const dy = touch.clientY - ts.startY;

      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        setSwipeOffsetX(0);
        if (dx < 0) {
          handleNext();
        } else {
          handlePrev();
        }
        ts.mode = null;
        return;
      }
    }

    setSwipeOffsetX(0);
    if (e.touches.length === 0) {
      ts.mode = null;
    }
  };

  const activeSrc = imgErrored && fallbackSrc ? fallbackSrc : currentItem.src;

  const modalNode = (
    <div
      className="ed-lightbox-portal fixed inset-0 z-[99998] flex flex-col justify-between bg-[#040711]/94 backdrop-blur-2xl text-[var(--ed-ice-soft,#E3EFFB)] select-none"
      role="dialog"
      aria-modal="true"
      aria-label={currentItem.title || 'Media Lightbox Viewer'}
      onClick={handleStageBackdropClick}
    >
      {/* Prominent High-Contrast Circular X Close Button fixed top-right (44x44 min, safe-area aware) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
        aria-label="Close lightbox viewer"
        title="Close (Esc)"
        className="ed-lightbox-close-btn cursor-pointer"
      >
        <X className="w-5 h-5" strokeWidth={2.5} />
      </button>

      {/* Top Bar: Counter, Badges, and Extra Actions */}
      <div
        className="relative z-30 flex items-center justify-between gap-3 pl-4 sm:pl-6 pr-16 sm:pr-20 pb-3 border-b border-white/10 bg-[#060A16]/80 backdrop-blur-xl"
        style={{ paddingTop: 'max(0.85rem, env(safe-area-inset-top))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span
            className="ed-mono text-xs font-bold tracking-[0.16em] px-3 py-1.5 rounded-full border shrink-0"
            style={{
              backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.78))',
              borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.45))',
              color: 'var(--ed-ice-soft, #E3EFFB)',
              boxShadow: '0 0 18px var(--ed-spotlight, rgba(56, 189, 248, 0.16))',
            }}
          >
            {counterText}
          </span>

          {currentItem.category && (
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/15 ed-mono text-[10px] uppercase tracking-[0.15em] text-[var(--ed-ice,#B9D8F2)] truncate">
              {currentItem.category}
            </span>
          )}

          {currentItem.aspectRatio && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-white/5 border border-white/15 ed-mono text-[10px] text-white/80 shrink-0">
              {currentItem.aspectRatio}
            </span>
          )}
        </div>

        {headerActions && (
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {headerActions}
          </div>
        )}
      </div>

      {/* Main Viewport Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 flex items-center justify-center overflow-hidden px-3 sm:px-16 py-3 touch-none"
        onClick={handleStageBackdropClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Previous Arrow */}
        {items.length > 1 && (
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            title="Previous (Left Arrow)"
            className="ed-lightbox-nav-btn left-2.5 sm:left-5 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {/* Animated Cross-Fade + Zoom/Pan Image Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id || currentItem.key || currentItem.src || currentIndex}
            initial={{ opacity: 0, scale: 0.965 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full flex items-center justify-center pointer-events-none"
          >
            <div
              className="pointer-events-auto relative flex items-center justify-center max-w-full max-h-full"
              style={{
                transform: `translate3d(${pan.x + swipeOffsetX}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDragging || swipeOffsetX !== 0
                  ? 'none'
                  : 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                cursor: isZoomed ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in',
              }}
              onMouseDown={handleImageMouseDown}
              onDoubleClick={handleImageDoubleClick}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                ref={imgRef}
                src={activeSrc}
                alt={currentItem.title || 'Preview'}
                draggable={false}
                onError={() => {
                  if (!imgErrored && fallbackSrc) {
                    setImgErrored(true);
                  }
                }}
                className={`max-w-[92vw] sm:max-w-[82vw] max-h-[62vh] sm:max-h-[68vh] w-auto h-auto object-contain rounded-xl border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.85)] bg-[#070B16]/80 ${
                  currentItem.isUltraWide ? 'sm:max-w-[86vw]' : ''
                }`}
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Next Arrow */}
        {items.length > 1 && (
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            title="Next (Right Arrow)"
            className="ed-lightbox-nav-btn right-2.5 sm:right-5 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {/* Sleek Floating Glass Zoom Toolbar */}
        <div
          className="ed-lightbox-toolbar z-30"
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => applyZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM + 0.01}
            aria-label="Zoom out"
            title="Zoom Out (-)"
            className="ed-lightbox-tool-btn cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="ed-mono text-[11px] font-bold tracking-wider min-w-[48px] text-center text-[var(--ed-ice-soft,#E3EFFB)]">
            {zoomPercent}%
          </span>

          <button
            type="button"
            onClick={() => applyZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM - 0.01}
            aria-label="Zoom in"
            title="Zoom In (+)"
            className="ed-lightbox-tool-btn cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <span className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={resetTransform}
            disabled={!isZoomed && pan.x === 0 && pan.y === 0}
            aria-label="Reset zoom and position"
            title="Reset View (0)"
            className="ed-lightbox-tool-btn px-2.5 gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline ed-mono text-[10px] uppercase tracking-wider">Reset</span>
          </button>
        </div>
      </div>

      {/* Bottom Metadata & Action Footer */}
      <div
        className="relative z-30 border-t border-white/10 bg-[#060A16]/88 backdrop-blur-xl px-4 sm:px-6 py-3"
        style={{ paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="ed-serif text-base sm:text-lg font-bold text-white truncate capitalize">
                {currentItem.title || 'Untitled Asset'}
              </h3>
              {currentItem.platformTag && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/8 border border-white/15 ed-mono text-[10px] text-[var(--ed-ice,#B9D8F2)]">
                  <Tag className="w-3 h-3" />
                  {currentItem.platformTag}
                </span>
              )}
            </div>
            {currentItem.description && (
              <p className="text-xs text-white/65 line-clamp-1 font-sans">
                {currentItem.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
            <span className="hidden md:inline ed-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
              {isZoomed ? 'Drag to pan · Double-click to reset' : 'Swipe or Arrows · Wheel / Double-tap to zoom'}
            </span>
            {footerActions}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}

export default EditorialLightbox;
