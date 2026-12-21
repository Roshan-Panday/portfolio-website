import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, X, Check, Sparkles, RotateCcw } from 'lucide-react';
import { useThemeStore, INTERACTION_MODES } from '../store/useThemeStore';
import { applyTheme } from '../utils/applyTheme';

export function ExperienceModeSelector() {
  const { mode, setMode, resetOnboarding } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);
  const prevMode = useRef(mode);

  const handleOpen = () => {
    prevMode.current = mode;
    setIsOpen(true);
  };

  const handleClose = () => {
    // Restore previous mode if user just previewed without selecting
    if (prevMode.current !== mode) {
      setMode(prevMode.current);
      applyTheme(prevMode.current);
    }
    setIsOpen(false);
  };

  const handleSelectMode = (newMode) => {
    prevMode.current = newMode;
    setMode(newMode);
    applyTheme(newMode);
  };

  const handlePreview = (modeId) => {
    applyTheme(modeId);
  };

  const handlePreviewEnd = () => {
    applyTheme(mode);
  };

  const currentTheme = INTERACTION_MODES[mode] || INTERACTION_MODES.aurora;

  return (
    <>
      {/* Floating Button */}
      <button
        id="experience-mode-fab"
        onClick={handleOpen}
        title="Switch Experience Mode"
        className="fixed bottom-6 right-6 z-[9995] flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0a0a14]/90 backdrop-blur-xl border text-white shadow-2xl hover:scale-105 transition-all cursor-pointer"
        style={{ borderColor: `${currentTheme.accent}80`, boxShadow: `0 0 20px ${currentTheme.accent}25` }}
      >
        <Palette className="w-4 h-4" style={{ color: currentTheme.accent }} />
        <span className="text-xs font-mono font-bold hidden sm:block" style={{ color: currentTheme.accent }}>
          {currentTheme.name}
        </span>
      </button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-[99998] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="relative w-full max-w-2xl bg-[#08080f] border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-5 h-5" style={{ color: currentTheme.accent }} />
                    <h2 className="text-xl font-bold text-white">Experience Mode</h2>
                  </div>
                  <p className="text-xs text-gray-500 font-sans">
                    Each mode is a completely different atmosphere — hover to preview, click to lock in.
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Grid */}
              <div className="grid grid-cols-2 gap-3 my-5">
                {Object.values(INTERACTION_MODES).map((m) => {
                  const isActive = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      onMouseEnter={() => handlePreview(m.id)}
                      onMouseLeave={handlePreviewEnd}
                      onClick={() => { handleSelectMode(m.id); setIsOpen(false); }}
                      className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer overflow-hidden group ${
                        isActive
                          ? 'scale-[1.03]'
                          : 'bg-white/[0.03] border-white/8 hover:bg-white/[0.07] hover:border-white/20'
                      }`}
                      style={isActive ? {
                        backgroundColor: `${m.accent}15`,
                        borderColor: m.accent,
                        boxShadow: `0 0 25px ${m.accent}35`,
                      } : {}}
                    >
                      {/* Swatch strip */}
                      <div className="flex gap-1 mb-3">
                        {m.swatches.map((c, i) => (
                          <span key={i} className="flex-1 h-1 rounded-full opacity-80" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                      <div className="text-2xl mb-1">{m.emoji}</div>
                      <div className="font-bold text-white text-sm">{m.name}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5 leading-snug">{m.tagline}</div>
                      <div className="mt-2 text-[10px] font-mono text-gray-600 group-hover:text-gray-400 transition-colors">
                        {m.cursorStyle} cursor · {m.transitionStyle} transitions
                      </div>
                      {isActive && (
                        <div
                          className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: m.accent }}
                        >
                          <Check className="w-3 h-3 text-black stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-white/8">
                <button
                  onClick={() => { setIsOpen(false); resetOnboarding(); }}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors cursor-pointer font-mono"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restart intro
                </button>
                <div className="text-[11px] text-gray-600 font-mono">
                  Preference saved in browser
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
