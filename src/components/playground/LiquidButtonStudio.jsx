import React, { useState, useRef, useEffect } from 'react';
import { Droplet, Copy, Check, Waves, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

export default function LiquidButtonStudio({ className = '' }) {
  const [blurRadius, setBlurRadius] = useState(10);
  const [contrast, setContrast] = useState(19);
  const [cutoff, setCutoff] = useState(9);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filterId = 'liquid-goo-filter';

  const codeSnippet = `<svg className="hidden">
  <defs>
    <filter id="goo">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${blurRadius}" result="blur" />
      <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${contrast} -${cutoff}" />
    </filter>
  </defs>
</svg>`;

  const copyCode = async () => {
    const ok = await copyTextToClipboard(codeSnippet);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetFilter = () => {
    setBlurRadius(10);
    setContrast(19);
    setCutoff(9);
  };

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* SVG Goo Filter Definition */}
      <svg className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={blurRadius} result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${contrast} -${cutoff}`}
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Liquid Button & SVG Filter Studio</h3>
            <p className="text-xs text-slate-400">Fluid wave dynamics and SVG `feColorMatrix` metaball merging</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetFilter}
            aria-label="Reset Liquid Filter"
            className="min-w-[44px] min-h-[44px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={copyCode}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Filter' : 'Copy SVG Filter'}</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Showcase */}
      <div className="p-4 sm:p-8 bg-slate-950 flex flex-col gap-8 items-center justify-center min-h-[300px] sm:min-h-[340px]">
        {/* Filtered Container applying the Goo Filter */}
        <div style={{ filter: `url(#${filterId})` }} className="flex flex-wrap items-center justify-center gap-16 py-8">
          {/* Liquid Blob Merge Button */}
          <div className="relative group cursor-pointer">
            <button className="relative z-10 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold px-7 py-3.5 rounded-full shadow-lg transition-transform duration-300">
              Gooey Liquid Merge
            </button>
            {/* Hovering Blob Satellites */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-cyan-400 transition-all duration-500 ease-out group-hover:left-[140%] group-hover:scale-125" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-blue-500 transition-all duration-500 ease-out group-hover:-left-[40%] group-hover:scale-110" />
          </div>

          {/* Fluid Wave Fill Button */}
          <button className="relative overflow-hidden group bg-slate-900 border-2 border-cyan-500/50 text-cyan-300 font-bold px-7 py-3.5 rounded-2xl cursor-pointer">
            <span className="relative z-10 flex items-center gap-2 group-hover:text-slate-950 transition duration-300">
              <Waves className="w-4 h-4" />
              <span>Fluid Wave Fill</span>
            </span>
            {/* Animated Wave Fill Layer */}
            <div className="absolute inset-0 bg-cyan-400 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
          </button>
        </div>
      </div>

      {/* Parameter Control Sliders */}
      <div className="p-5 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Gaussian Blur Radius</span>
            <span className="text-cyan-400 font-mono font-bold">{blurRadius}px</span>
          </div>
          <input
            type="range"
            min="2"
            max="25"
            step="1"
            value={blurRadius}
            onChange={(e) => setBlurRadius(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>ColorMatrix Contrast Multiplier</span>
            <span className="text-indigo-400 font-mono font-bold">{contrast}</span>
          </div>
          <input
            type="range"
            min="10"
            max="30"
            step="1"
            value={contrast}
            onChange={(e) => setContrast(Number(e.target.value))}
            className="w-full accent-indigo-400 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Alpha Threshold Cutoff Offset</span>
            <span className="text-pink-400 font-mono font-bold">-{cutoff}</span>
          </div>
          <input
            type="range"
            min="4"
            max="18"
            step="1"
            value={cutoff}
            onChange={(e) => setCutoff(Number(e.target.value))}
            className="w-full accent-pink-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
