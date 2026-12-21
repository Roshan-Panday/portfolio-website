import React, { useState, useRef, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';
import { Sliders, Copy, Check, Sparkles, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

const PRESETS = {
  bouncy: { stiffness: 400, damping: 10, mass: 1, label: 'Bouncy Fun' },
  snappy: { stiffness: 500, damping: 30, mass: 0.8, label: 'Snappy UI' },
  smooth: { stiffness: 200, damping: 25, mass: 1.2, label: 'Smooth Gentle' },
  heavy: { stiffness: 150, damping: 40, mass: 4.0, label: 'Heavy Inertia' },
  wobbly: { stiffness: 180, damping: 6, mass: 1.5, label: 'Wobbly Jelly' },
};

export default function SpringPhysicsSliders({ className = '' }) {
  const [stiffness, setStiffness] = useState(300);
  const [damping, setDamping] = useState(20);
  const [mass, setMass] = useState(1);
  const [activeTarget, setActiveTarget] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Framer Motion spring values
  const springX = useSpring(0, { stiffness, damping, mass });

  const targetPositions = [0, 80, 160, 240, 320];

  const handleTargetClick = (index) => {
    setActiveTarget(index);
    springX.set(targetPositions[index]);
  };

  const applyPreset = (key) => {
    const p = PRESETS[key];
    setStiffness(p.stiffness);
    setDamping(p.damping);
    setMass(p.mass);
  };

  const codeSnippet = `<motion.div
  animate={{ x: ${targetPositions[activeTarget]} }}
  transition={{
    type: "spring",
    stiffness: ${stiffness},
    damping: ${damping},
    mass: ${mass}
  }}
/>`;

  const copyCode = async () => {
    const ok = await copyTextToClipboard(codeSnippet);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetSpring = () => {
    setStiffness(300);
    setDamping(20);
    setMass(1);
    setActiveTarget(0);
    springX.set(0);
  };

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Spring Physics Sliders Studio</h3>
            <p className="text-xs text-slate-400">Framer Motion harmonic oscillator parameter tuning</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.keys(PRESETS).map((key) => (
            <button
              key={key}
              onClick={() => applyPreset(key)}
              className="min-h-[38px] px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-800 hover:bg-purple-950 hover:text-purple-300 border border-slate-700 transition cursor-pointer"
            >
              {PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetSpring}
            aria-label="Reset Spring Physics"
            className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="p-4 sm:p-6 bg-slate-950 flex flex-col gap-6">
        {/* Track & Target Markers */}
        <div className="relative w-full h-32 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center px-4 sm:px-8 overflow-x-auto">
          {/* Track line */}
          <div className="absolute inset-x-8 h-1 bg-slate-800 rounded-full" />

          {/* Step Snap Target Buttons */}
          <div className="relative w-full flex justify-between items-center z-0 max-w-xs md:max-w-md">
            {targetPositions.map((pos, idx) => (
              <button
                key={pos}
                onClick={() => handleTargetClick(idx)}
                className={`flex flex-col items-center gap-1 group transition ${activeTarget === idx ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <div className={`w-4 h-4 rounded-full border-2 transition ${activeTarget === idx ? 'bg-purple-500 border-purple-300 shadow-lg shadow-purple-500/50 scale-125' : 'bg-slate-900 border-slate-700'}`} />
                <span className="text-[10px] font-mono">{pos}px</span>
              </button>
            ))}
          </div>

          {/* Animated Spring Motion Object */}
          <motion.div
            style={{ x: springX }}
            className="absolute left-8 w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 border-2 border-purple-300 shadow-xl shadow-purple-500/30 flex items-center justify-center cursor-grab active:cursor-grabbing z-10"
          >
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </motion.div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 p-5 bg-slate-900/50 rounded-xl border border-slate-800">
          {/* Stiffness */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Stiffness (k)</span>
              <span className="font-mono text-purple-400 font-bold">{stiffness}</span>
            </div>
            <input
              type="range"
              min="10"
              max="1000"
              step="10"
              value={stiffness}
              onChange={(e) => setStiffness(Number(e.target.value))}
              className="w-full accent-purple-500 bg-slate-800 rounded-lg h-2"
            />
            <p className="text-[10px] text-slate-500">Restoring force intensity. Higher = faster snap.</p>
          </div>

          {/* Damping */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Damping (c)</span>
              <span className="font-mono text-indigo-400 font-bold">{damping}</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={damping}
              onChange={(e) => setDamping(Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-2"
            />
            <p className="text-[10px] text-slate-500">Friction force. Lower = more spring oscillation/overshoot.</p>
          </div>

          {/* Mass */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Mass (m)</span>
              <span className="font-mono text-cyan-400 font-bold">{mass}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="10"
              step="0.1"
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg h-2"
            />
            <p className="text-[10px] text-slate-500">Inertia of object. Higher = heavier feel, longer period.</p>
          </div>
        </div>

        {/* Live Framer Motion Code Output */}
        <div className="relative bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
            <span>Live Code Configuration</span>
            <button
              onClick={copyCode}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 transition text-[11px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-purple-200 overflow-x-auto bg-slate-950">
            {codeSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
