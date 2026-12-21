import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Download } from 'lucide-react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useUploadGallery } from '../hooks/useUploadGallery';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function MediaModal({ items: propsItems, index: propsIndex, onClose: propsOnClose }) {
  const { selectedMedia, setSelectedMedia, data } = usePortfolioStore();
  const { uploadItems } = useUploadGallery();

  const galleryItems = data?.gallery || [];
  const certItems = data?.certificates || [];
  const studioItems = data?.studioAssets || [];

  // Build combined list of all assets
  const combinedMedia = [...uploadItems, ...galleryItems, ...certItems, ...studioItems];

  const allMedia = propsItems || combinedMedia;
  const isControlled = propsItems !== undefined && propsIndex !== undefined;

  let currentItem = null;
  let currentIndex = -1;

  if (isControlled) {
    currentIndex = propsIndex;
    currentItem = allMedia[currentIndex] || null;
  } else if (selectedMedia) {
    currentIndex = allMedia.findIndex((m) => m.id === selectedMedia.id || m.src === selectedMedia.src);
    if (currentIndex === -1) {
      currentItem = selectedMedia;
    } else {
      currentItem = allMedia[currentIndex];
    }
  }

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragOriginRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleClose = useCallback(() => {
    resetView();
    if (propsOnClose) {
      propsOnClose();
    } else {
      setSelectedMedia(null);
    }
  }, [propsOnClose, setSelectedMedia, resetView]);

  const totalItems = allMedia.length > 0 ? allMedia.length : (currentItem ? 1 : 0);

  const handleNext = useCallback(() => {
    if (totalItems <= 1) return;
    const nextIdx = (currentIndex + 1) % totalItems;
    resetView();
    if (isControlled && propsOnClose) {
      // Handled if controlled
    } else {
      setSelectedMedia(allMedia[nextIdx]);
    }
  }, [currentIndex, totalItems, resetView, isControlled, propsOnClose, setSelectedMedia, allMedia]);

  const handlePrev = useCallback(() => {
    if (totalItems <= 1) return;
    const prevIdx = (currentIndex - 1 + totalItems) % totalItems;
    resetView();
    if (isControlled && propsOnClose) {
      // Handled if controlled
    } else {
      setSelectedMedia(allMedia[prevIdx]);
    }
  }, [currentIndex, totalItems, resetView, isControlled, propsOnClose, setSelectedMedia, allMedia]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (!currentItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [currentItem]);

  // Keyboard controls: Escape & Arrow Keys
  useEffect(() => {
    if (!currentItem) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentItem, handleClose, handleNext, handlePrev]);

  if (!currentItem) return null;

  // Mouse wheel zoom
  const handleWheel = (e) => {
    e.preventDefault();
    setZoom((prevZoom) => {
      const nextZoom = Math.min(4, Math.max(1, prevZoom - e.deltaY * 0.002));
      if (nextZoom <= 1) setPan({ x: 0, y: 0 });
      return nextZoom;
    });
  };

  // Mouse pan drag when zoomed
  const handleMouseDown = (e) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragOriginRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !dragOriginRef.current) return;
    setPan({
      x: e.clientX - dragOriginRef.current.x,
      y: e.clientY - dragOriginRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  // Touch handlers: pan when zoomed, horizontal swipe to navigate, vertical pull down to dismiss
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      if (zoom > 1) {
        setIsDragging(true);
        dragOriginRef.current = {
          x: e.touches[0].clientX - pan.x,
          y: e.touches[0].clientY - pan.y,
        };
      }
    }
  };

  const handleTouchMove = (e) => {
    if (isDragging && dragOriginRef.current && zoom > 1 && e.touches.length === 1) {
      setPan({
        x: e.touches[0].clientX - dragOriginRef.current.x,
        y: e.touches[0].clientY - dragOriginRef.current.y,
      });
    }
  };

  const handleTouchEnd = (e) => {
    if (isDragging) {
      setIsDragging(false);
      dragOriginRef.current = null;
    }
    if (!touchStartRef.current) return;
    if (e.changedTouches && e.changedTouches.length > 0) {
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      const dy = e.changedTouches[0].clientY - touchStartRef.current.y;

      if (zoom <= 1) {
        // Mobile vertical pull down drag dismiss
        if (dy > 100 && Math.abs(dx) < 60) {
          handleClose();
          return;
        }
        // Horizontal swipe navigation
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) {
            handleNext();
          } else {
            handlePrev();
          }
        }
      }
    }
  };

  const imgSrc = resolveAssetUrl(currentItem.src || currentItem.imgUrl);
  const displayIndex = currentIndex >= 0 ? currentIndex + 1 : 1;

  return (
    <AnimatePresence>
      <motion.div
        key="lightbox-modal"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[99999] flex flex-col items-center justify-center backdrop-blur-2xl select-none overflow-hidden"
        style={{ backgroundColor: 'rgba(0,0,0,0.92)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        {/* Top Header Bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/80 to-transparent">
          {/* Position counter */}
          <span className="text-xs sm:text-sm font-mono text-white/60 tracking-widest">
            {displayIndex} <span className="text-white/20">/</span> {totalItems}
          </span>

          <span className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
            {currentItem.title}
          </span>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
              disabled={zoom >= 4}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-all cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={resetView}
              disabled={zoom <= 1}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-all cursor-pointer"
              title="Reset Zoom"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                setZoom((z) => {
                  const next = Math.max(1, z - 0.5);
                  if (next <= 1) setPan({ x: 0, y: 0 });
                  return next;
                })
              }
              disabled={zoom <= 1}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-all cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleClose}
              className="p-2 ml-2 rounded-xl bg-white/10 text-white border transition-all cursor-pointer hover:opacity-90"
              style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}
              title="Close (Esc)"
            >
              <X className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </button>
          </div>
        </div>

        {/* On-screen Chevrons */}
        {totalItems > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-black/60 hover:bg-[#00d4ff] hover:text-black text-white border border-white/20 transition-all cursor-pointer group shadow-xl"
              title="Previous (Left Arrow)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-black/60 hover:bg-[#00d4ff] hover:text-black text-white border border-white/20 transition-all cursor-pointer group shadow-xl"
              title="Next (Right Arrow)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Main Image Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id || imgSrc}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="relative flex items-center justify-center w-full h-full p-4 sm:p-12 overflow-hidden"
            style={{
              cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
            }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={imgSrc}
              alt={currentItem.title || 'Lightbox Preview'}
              draggable={false}
              className="pointer-events-none max-h-[82vh] max-w-[90vw] object-contain rounded-lg shadow-2xl transition-transform duration-75 ease-out"
              style={{
                transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Bottom Details Footer */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-xl w-[90%] px-5 py-3 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[#00d4ff] uppercase tracking-wider block">
              {currentItem.category || 'Visual Asset'}
            </span>
            <h4 className="text-sm font-bold text-white truncate">{currentItem.title}</h4>
          </div>

          <a
            href={imgSrc}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#00d4ff] hover:text-black text-white text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>High-Res</span>
          </a>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default MediaModal;
