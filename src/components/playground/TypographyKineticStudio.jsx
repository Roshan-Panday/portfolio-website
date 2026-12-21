import React, { useState, useEffect, useRef } from 'react';
import { Type, Sliders, Zap, Eye, RotateCcw } from 'lucide-react';

const KINETIC_PRESETS = [
  { id: 'magnet', name: 'Proximity Magnet', desc: 'Text scales, attracts and morphs font weight as cursor gets close' },
  { id: 'wave', name: 'Kinetic Wave', desc: 'Sine wave ripple oscillation amplified by cursor proximity' },
  { id: 'glitch', name: 'Glitch Split', desc: 'RGB chromatic aberration offset and jitter distortion on mouse approach' },
  { id: 'elastic', name: 'Elastic Stretch', desc: 'Vertical scale expansion and letter spacing stretching' }
];

const GRADIENT_PRESETS = [
  { id: 'neon', name: 'Neon Cyber', style: 'from-cyan-400 via-purple-400 to-pink-500' },
  { id: 'sunset', name: 'Sunset Gold', style: 'from-amber-400 via-rose-500 to-purple-600' },
  { id: 'acid', name: 'Acid Lime', style: 'from-lime-400 via-emerald-400 to-cyan-500' },
  { id: 'monochrome', name: 'Monochrome', style: 'from-white via-slate-300 to-slate-500' }
];

export default function TypographyKineticStudio() {
  const [text, setText] = useState('KINETIC TYPOGRAPHY');
  const [fontSize, setFontSize] = useState(48);
  const [radius, setRadius] = useState(180);
  const [intensity, setIntensity] = useState(1.5);
  const [waveSpeed, setWaveSpeed] = useState(3.0);
  const [preset, setPreset] = useState('magnet');
  const [gradientIdx, setGradientIdx] = useState(0);

  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const containerRef = useRef(null);
  const animFrameRef = useRef(null);
  const [time, setTime] = useState(0);

  // Pointer & touch movement listener
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setMousePos({
      x: clientX - rect.left,
      y: clientY - rect.top
    });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

  // Continuous timer tick for wave animations
  useEffect(() => {
    let startTime = Date.now();
    const updateTime = () => {
      setTime((Date.now() - startTime) / 1000);
      animFrameRef.current = requestAnimationFrame(updateTime);
    };
    animFrameRef.current = requestAnimationFrame(updateTime);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const activeGradient = GRADIENT_PRESETS[gradientIdx];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
            <Type className="w-7 h-7 text-purple-400" />
            Typography Kinetic Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Mouse-proximity distortion engine with variable font weight, wave math, and chromatic glitch physics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {KINETIC_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all border cursor-pointer ${
                preset === p.id
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-950/50'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => { setText('KINETIC TYPOGRAPHY'); setFontSize(48); setRadius(180); setIntensity(1.5); setWaveSpeed(3.0); setPreset('magnet'); setGradientIdx(0); }}
            aria-label="Reset Kinetic Typography"
            className="min-w-[38px] min-h-[38px] p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Kinetic Typography Canvas (Top / Center) */}
      <div className="space-y-3">
        <div className="flex justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-purple-400" /> PROXIMITY CANVAS (MOVE MOUSE OR TOUCH)</span>
          <span>EFFECT: {preset.toUpperCase()}</span>
        </div>

        <div
          ref={containerRef}
          onPointerMove={handleMouseMove}
          onPointerLeave={handleMouseLeave}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseLeave}
          className="relative w-full min-h-[260px] sm:h-80 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none cursor-crosshair shadow-inner"
        >
          {/* Subtle Cursor Pointer Indicator */}
          {mousePos.x > 0 && (
            <div
              className="absolute rounded-full border border-purple-500/40 bg-purple-500/10 pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
              style={{
                left: mousePos.x,
                top: mousePos.y,
                width: `${radius * 2}px`,
                height: `${radius * 2}px`
              }}
            />
          )}

          {/* Render Text Character by Character */}
          <div
            className="flex flex-wrap justify-center items-center gap-x-[0.15em] gap-y-2 text-center max-w-full"
            style={{ fontSize: `clamp(22px, 6vw, ${fontSize}px)` }}
          >
            {!text.trim() ? (
              <span className="text-sm font-mono text-slate-500">Type text below to preview kinetic motion</span>
            ) : text.split('').map((char, idx) => {
              if (char === ' ') {
                return <span key={idx} className="w-[0.4em] inline-block" />;
              }

              // Calculate character position estimation
              const totalChars = text.length;
              const charX = containerRef.current
                ? (containerRef.current.clientWidth / 2) + (idx - totalChars / 2) * (fontSize * 0.6)
                : 300;
              const charY = containerRef.current ? containerRef.current.clientHeight / 2 : 160;

              const dist = Math.sqrt(Math.pow(mousePos.x - charX, 2) + Math.pow(mousePos.y - charY, 2));
              const isNear = dist < radius;
              const proximityFactor = isNear ? Math.max(0, 1 - dist / radius) : 0;

              let scaleX = 1;
              let scaleY = 1;
              let translateY = 0;
              let translateX = 0;
              let fontWeight = 400;
              let textShadow = 'none';

              if (preset === 'magnet') {
                scaleX = 1 + proximityFactor * 0.6 * intensity;
                scaleY = 1 + proximityFactor * 0.6 * intensity;
                fontWeight = Math.round(300 + proximityFactor * 600);
                translateY = -proximityFactor * 25 * intensity;
              } else if (preset === 'wave') {
                const waveOffset = Math.sin(time * waveSpeed + idx * 0.4) * 15 * intensity;
                translateY = waveOffset + (proximityFactor * -20);
                scaleY = 1 + Math.abs(waveOffset) / 30;
                fontWeight = Math.round(400 + Math.abs(waveOffset) * 20);
              } else if (preset === 'glitch') {
                if (proximityFactor > 0.1) {
                  const glitchX = (Math.random() - 0.5) * 10 * intensity * proximityFactor;
                  const glitchY = (Math.random() - 0.5) * 10 * intensity * proximityFactor;
                  translateX = glitchX;
                  translateY = glitchY;
                  textShadow = `${proximityFactor * 8 * intensity}px 0 #ff0055, ${-proximityFactor * 8 * intensity}px 0 #00ffff`;
                }
              } else if (preset === 'elastic') {
                scaleY = 1 + proximityFactor * 1.5 * intensity;
                scaleX = 1 - proximityFactor * 0.3;
                translateY = -proximityFactor * 30 * intensity;
                fontWeight = Math.round(300 + proximityFactor * 500);
              }

              return (
                <span
                  key={idx}
                  className={`inline-block font-sans bg-gradient-to-r ${activeGradient.style} bg-clip-text text-transparent transition-transform duration-75 ease-out`}
                  style={{
                    fontWeight: fontWeight,
                    transform: `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`,
                    textShadow: textShadow
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Control Panel (Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
        {/* Custom Text Input */}
        <div className="lg:col-span-4 space-y-3">
          <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-purple-400" /> CUSTOM TEXT INPUT
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type custom kinetic text..."
            className="w-full bg-slate-900 border border-slate-700 focus:border-purple-500 text-slate-100 placeholder-slate-500 rounded-xl px-4 py-2.5 font-mono text-sm outline-none transition-all"
          />

          <div className="space-y-1 pt-1">
            <label className="text-xs font-mono text-slate-300">GRADIENT COLOR THEME</label>
            <div className="grid grid-cols-2 gap-2">
              {GRADIENT_PRESETS.map((g, idx) => (
                <button
                  key={g.id}
                  onClick={() => setGradientIdx(idx)}
                  className={`px-3 py-1.5 text-xs rounded-lg font-semibold border transition-all text-left ${
                    gradientIdx === idx
                      ? 'bg-purple-600/30 text-purple-200 border-purple-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sliders (Right) */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-pink-400" /> DISTORTION PARAMETERS
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>FONT SIZE</span>
                <span className="text-purple-400 font-bold">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="24"
                max="96"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>PROXIMITY RADIUS</span>
                <span className="text-pink-400 font-bold">{radius}px</span>
              </div>
              <input
                type="range"
                min="50"
                max="300"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-pink-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>DISTORTION INTENSITY</span>
                <span className="text-cyan-400 font-bold">{intensity}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>WAVE SPEED</span>
                <span className="text-amber-400 font-bold">{waveSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={waveSpeed}
                onChange={(e) => setWaveSpeed(Number(e.target.value))}
                className="w-full accent-amber-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
