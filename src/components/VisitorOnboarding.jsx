import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, ChevronRight, ArrowLeft } from 'lucide-react';
import { useThemeStore, INTERACTION_MODES } from '../store/useThemeStore';
import { applyTheme } from '../utils/applyTheme';

const IDENTITY_OPTIONS = [
  {
    id: 'recruiter',
    label: 'Recruiter / Hiring Manager',
    icon: '💼',
    desc: 'Clean, professional & results-driven',
    suggestedMode: 'aurora',
  },
  {
    id: 'creative',
    label: 'Creative / Designer',
    icon: '🎨',
    desc: 'Vivid, editorial & expressive',
    suggestedMode: 'prism',
  },
  {
    id: 'developer',
    label: 'Developer / Engineer',
    icon: '⚡',
    desc: 'Cyberpunk, high-tech & dark',
    suggestedMode: 'void',
  },
  {
    id: 'techEnthusiast',
    label: 'Tech Enthusiast / AI Fan',
    icon: '🤖',
    desc: 'Holographic, sci-fi HUD experience',
    suggestedMode: 'rosa',
  },
];

const PURPOSE_OPTIONS = [
  { id: 'Hiring', label: 'Hiring', desc: 'Evaluating for a project or team role' },
  { id: 'Exploring', label: 'Exploring', desc: 'Browsing work, design, and ideas' },
  { id: 'Learning', label: 'Learning', desc: 'Studying code, architecture & tech' },
  { id: 'Collaborating', label: 'Collaborating', desc: 'Interested in building something together' },
];

const slideVariants = {
  enter: { opacity: 0, x: 20 },
  center: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.2, ease: 'easeIn' } },
};

export function VisitorOnboarding() {
  const { showOnboarding, completeOnboarding } = useThemeStore();
  const [step, setStep] = useState(0); // 0: Identity, 1: Purpose, 2: Confirmation
  const [selectedIdentity, setSelectedIdentity] = useState(null);
  const [purpose, setPurpose] = useState(null);
  const [chosenMode, setChosenMode] = useState('aurora');

  // Body overflow scroll lock
  useEffect(() => {
    if (showOnboarding) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showOnboarding]);

  if (!showOnboarding) return null;

  const handleSkip = () => {
    completeOnboarding({
      alias: 'Guest',
      identityGroup: 'recruiter',
      purpose: 'Exploring',
      suggestedMode: 'aurora',
      skipped: true,
    });
    applyTheme('aurora');
  };

  const handleFinish = () => {
    const finalMode = chosenMode || 'aurora';
    completeOnboarding({
      alias: 'Guest',
      identityGroup: selectedIdentity || 'recruiter',
      purpose: purpose || 'Exploring',
      suggestedMode: finalMode,
    });
    applyTheme(finalMode);
  };

  const handleCardHover = (suggestedMode) => {
    applyTheme(suggestedMode);
  };

  const handleCardLeave = () => {
    applyTheme(chosenMode || 'aurora');
  };

  const handleIdentitySelect = (option) => {
    setSelectedIdentity(option.id);
    setChosenMode(option.suggestedMode);
    applyTheme(option.suggestedMode);
    setStep(1);
  };

  const handlePurposeSelect = (pLabel) => {
    setPurpose(pLabel);
    setStep(2);
  };

  const activeModeObj = INTERACTION_MODES[chosenMode] || INTERACTION_MODES.aurora;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl">
      {/* Animated background glow orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[120px] opacity-20 transition-colors duration-700"
          style={{ backgroundColor: activeModeObj.accent }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-15 transition-colors duration-700"
          style={{ backgroundColor: activeModeObj.secondary }}
        />
      </div>

      {/* Main glass card modal */}
      <div className="relative w-full max-w-lg bg-[#0a0b10]/90 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Skip button */}
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 z-20"
        >
          <X className="w-3.5 h-3.5" /> Skip
        </button>

        {/* Step Indicator Header */}
        <div className="flex items-center gap-2 mb-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step
                  ? 'w-8 bg-white'
                  : i < step
                  ? 'w-4 bg-white/50'
                  : 'w-4 bg-white/10'
              }`}
            />
          ))}
          <span className="text-[11px] font-mono text-gray-400 ml-auto">
            Step {step + 1} of 3
          </span>
        </div>

        <AnimatePresence mode="wait">
          {/* ── STEP 1: Identity Picker ── */}
          {step === 0 && (
            <motion.div
              key="step-identity"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-gray-300">
                  <Sparkles className="w-3 h-3 text-[#00d4ff]" /> Identity Picker
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Who are you?
                </h2>
                <p className="text-gray-400 text-sm">
                  Hover to preview themes, click to choose your perspective.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {IDENTITY_OPTIONS.map((option) => {
                  const mode = INTERACTION_MODES[option.suggestedMode];
                  const isSelected = selectedIdentity === option.id;

                  return (
                    <button
                      key={option.id}
                      onMouseEnter={() => handleCardHover(option.suggestedMode)}
                      onMouseLeave={handleCardLeave}
                      onClick={() => handleIdentitySelect(option)}
                      className={`relative p-4 rounded-2xl text-left transition-all duration-200 cursor-pointer border-l-4 bg-white/5 hover:bg-white/10 border-t border-r border-b ${
                        isSelected
                          ? 'border-t-white/30 border-r-white/30 border-b-white/30 bg-white/15 scale-[1.02] shadow-lg'
                          : 'border-t-white/10 border-r-white/10 border-b-white/10'
                      }`}
                      style={{
                        borderLeftColor: mode?.accent || '#00d4ff',
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{option.icon}</span>
                        <span
                          className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border"
                          style={{
                            borderColor: `${mode?.accent}40`,
                            color: mode?.accent,
                            backgroundColor: `${mode?.accent}10`,
                          }}
                        >
                          {mode?.name.split(' ')[0]}
                        </span>
                      </div>
                      <div className="font-bold text-white text-sm">
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-400 mt-1 leading-snug">
                        {option.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: Purpose Quick Pick ── */}
          {step === 1 && (
            <motion.div
              key="step-purpose"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <button
                  onClick={() => setStep(0)}
                  className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to identity
                </button>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  What brings you here?
                </h2>
                <p className="text-gray-400 text-sm">
                  Select your primary objective to help personalize content.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {PURPOSE_OPTIONS.map((p) => {
                  const isSelected = purpose === p.label;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handlePurposeSelect(p.label)}
                      className={`p-4 rounded-2xl text-center font-bold text-sm transition-all duration-200 cursor-pointer border flex flex-col items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-white text-black border-white shadow-lg scale-[1.02]'
                          : 'bg-white/5 hover:bg-white/15 text-white border-white/15 hover:border-white/30'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span
                        className={`text-[11px] font-normal font-sans ${
                          isSelected ? 'text-black/70' : 'text-gray-400'
                        }`}
                      >
                        {p.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => setStep(0)}
                  className="px-4 py-2.5 rounded-xl border border-white/15 text-gray-300 hover:text-white hover:bg-white/5 text-xs font-semibold transition-all cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border border-white/15"
                >
                  Skip purpose <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 3: Mode Confirmation & Launch ── */}
          {step === 2 && (
            <motion.div
              key="step-launch"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <button
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change purpose
                </button>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Experience Ready
                </h2>
                <p className="text-gray-400 text-sm">
                  We've configured your personal theme mode based on your choices.
                </p>
              </div>

              {/* Mode Card Preview */}
              <div
                className="p-5 rounded-2xl border bg-white/5 space-y-4 relative overflow-hidden"
                style={{
                  borderColor: `${activeModeObj.accent}40`,
                  boxShadow: `0 0 30px ${activeModeObj.accent}15`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{activeModeObj.emoji}</span>
                    <div>
                      <h3 className="font-extrabold text-white text-lg">
                        {activeModeObj.name}
                      </h3>
                      <p className="text-xs text-gray-400">
                        {activeModeObj.tagline}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Swatches */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  <span className="text-xs text-gray-400 font-mono">Palette:</span>
                  <div className="flex items-center gap-1.5">
                    {activeModeObj.swatches.map((color, idx) => (
                      <span
                        key={idx}
                        className="w-5 h-5 rounded-full border border-white/20 shadow-sm"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                  {purpose && (
                    <span className="ml-auto text-[11px] font-mono text-gray-300 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15">
                      Goal: {purpose}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => setStep(0)}
                  className="px-4 py-3 rounded-2xl border border-white/15 text-gray-300 hover:text-white hover:bg-white/5 text-xs font-semibold transition-all cursor-pointer"
                >
                  Start Over
                </button>
                <button
                  onClick={handleFinish}
                  className="flex-1 py-3.5 rounded-2xl font-extrabold text-sm text-black transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:brightness-110 active:scale-[0.99]"
                  style={{
                    backgroundColor: activeModeObj.accent,
                    boxShadow: `0 0 25px ${activeModeObj.accent}60`,
                  }}
                >
                  Launch Experience <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

