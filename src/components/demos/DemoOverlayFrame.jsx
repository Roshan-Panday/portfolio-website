import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export const DemoOverlayFrame = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  badge,
  children,
  maxWidth = 'max-w-5xl'
}) => {
  // Listen for Escape key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-xl overflow-y-auto">
          {/* Backdrop click dismiss */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden z-10`}
            style={{
              backgroundColor: 'var(--card-bg, rgba(10, 10, 20, 0.95))',
              borderColor: 'var(--border, rgba(255, 255, 255, 0.12))',
              color: 'var(--text, #f0f0ff)',
              backdropFilter: 'blur(20px)'
            }}
          >
            {/* Modal Header */}
            <div
              className="flex items-center justify-between p-4 md:p-6 border-b shrink-0"
              style={{ borderColor: 'var(--border, rgba(255, 255, 255, 0.1))' }}
            >
              <div className="flex items-center gap-3">
                {Icon && (
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center border shadow-inner shrink-0"
                    style={{
                      backgroundColor: 'rgba(0, 212, 255, 0.1)',
                      borderColor: 'var(--border, rgba(0, 212, 255, 0.3))',
                      color: 'var(--accent, #00d4ff)'
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                      {title}
                    </h2>
                    {badge && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase border"
                        style={{
                          backgroundColor: 'rgba(0, 212, 255, 0.15)',
                          borderColor: 'var(--border, rgba(0, 212, 255, 0.3))',
                          color: 'var(--accent, #00d4ff)'
                        }}
                      >
                        {badge}
                      </span>
                    )}
                  </div>
                  {subtitle && (
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{subtitle}</p>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-white/10 shrink-0 ml-2"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Container */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DemoOverlayFrame;
