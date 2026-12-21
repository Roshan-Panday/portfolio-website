import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Copy, Check, Download, Plus, Trash2, Sliders, RefreshCcw } from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const PRESET_GRADIENTS = [
  { name: 'Cyberpunk', stops: [{ color: '#00d4ff', stop: 0 }, { color: '#7b00ff', stop: 50 }, { color: '#ff006e', stop: 100 }], type: 'linear', angle: 135 },
  { name: 'Aurora', stops: [{ color: '#00f5d4', stop: 0 }, { color: '#00bbf9', stop: 50 }, { color: '#0b090a', stop: 100 }], type: 'linear', angle: 90 },
  { name: 'Sunset Drive', stops: [{ color: '#ff7b00', stop: 0 }, { color: '#ff006e', stop: 50 }, { color: '#3a0ca3', stop: 100 }], type: 'linear', angle: 180 },
  { name: 'Neon Glow', stops: [{ color: '#70e000', stop: 0 }, { color: '#38b000', stop: 50 }, { color: '#007200', stop: 100 }], type: 'radial', angle: 0 },
  { name: 'Cosmic Conic', stops: [{ color: '#ff006e', stop: 0 }, { color: '#8338ec', stop: 33 }, { color: '#3a86ff', stop: 66 }, { color: '#ff006e', stop: 100 }], type: 'conic', angle: 0 }
];

export const GradientMakerDemo = ({ isOpen, onClose }) => {
  const [gradientType, setGradientType] = useState('linear'); // 'linear' | 'radial' | 'conic'
  const [angle, setAngle] = useState(135);
  const [colorStops, setColorStops] = useState([
    { id: '1', color: '#00d4ff', stop: 0 },
    { id: '2', color: '#7b00ff', stop: 50 },
    { id: '3', color: '#ff006e', stop: 100 }
  ]);

  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAddStop = () => {
    if (colorStops.length >= 4) {
      triggerToast('Maximum 4 color stops allowed!');
      return;
    }
    const newStopVal = Math.min(100, Math.max(0, Math.round(colorStops[colorStops.length - 1].stop / 2 + 50)));
    setColorStops([
      ...colorStops,
      { id: Date.now().toString(), color: '#f4d068', stop: newStopVal }
    ]);
  };

  const handleRemoveStop = (id) => {
    if (colorStops.length <= 2) {
      triggerToast('Minimum 2 color stops required!');
      return;
    }
    setColorStops(colorStops.filter(s => s.id !== id));
  };

  const handleUpdateStop = (id, field, value) => {
    setColorStops(colorStops.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  // Generate CSS string
  const generateCssString = () => {
    const sorted = [...colorStops].sort((a, b) => a.stop - b.stop);
    const stopsStr = sorted.map(s => `${s.color} ${s.stop}%`).join(', ');

    if (gradientType === 'linear') {
      return `linear-gradient(${angle}deg, ${stopsStr})`;
    } else if (gradientType === 'radial') {
      return `radial-gradient(circle at center, ${stopsStr})`;
    } else if (gradientType === 'conic') {
      return `conic-gradient(from ${angle}deg at 50% 50%, ${stopsStr})`;
    }
    return `linear-gradient(${angle}deg, ${stopsStr})`;
  };

  const cssCode = `background: ${generateCssString()};`;

  const handleCopyCss = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    triggerToast('CSS Gradient code copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  // HTML5 Canvas Export Engine (1920x1080)
  const handleExportPng = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sortedStops = [...colorStops].sort((a, b) => a.stop - b.stop);

      if (gradientType === 'linear') {
        const rad = (angle - 90) * (Math.PI / 180);
        const cx = 1920 / 2;
        const cy = 1080 / 2;
        const r = Math.sqrt(cx * cx + cy * cy);
        const x0 = cx - Math.cos(rad) * r;
        const y0 = cy - Math.sin(rad) * r;
        const x1 = cx + Math.cos(rad) * r;
        const y1 = cy + Math.sin(rad) * r;

        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        sortedStops.forEach(s => grad.addColorStop(s.stop / 100, s.color));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1920, 1080);
      } else if (gradientType === 'radial') {
        const grad = ctx.createRadialGradient(960, 540, 0, 960, 540, 1100);
        sortedStops.forEach(s => grad.addColorStop(s.stop / 100, s.color));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1920, 1080);
      } else {
        // Conic gradient canvas fallback
        if (typeof ctx.createConicGradient === 'function') {
          const rad = angle * (Math.PI / 180);
          const grad = ctx.createConicGradient(rad, 960, 540);
          sortedStops.forEach(s => grad.addColorStop(s.stop / 100, s.color));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 1920, 1080);
        } else {
          const grad = ctx.createLinearGradient(0, 0, 1920, 1080);
          sortedStops.forEach(s => grad.addColorStop(s.stop / 100, s.color));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 1920, 1080);
        }
      }

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.download = `gradient-${gradientType}-${Date.now()}.png`;
      a.href = dataUrl;
      a.click();

      triggerToast('Exported high-res 1920x1080 PNG!');
    } catch (e) {
      triggerToast('PNG export failed');
    }
  };

  const applyPreset = (preset) => {
    setGradientType(preset.type);
    setAngle(preset.angle);
    setColorStops(preset.stops.map((s, i) => ({ id: (i + 1).toString(), color: s.color, stop: s.stop })));
    triggerToast(`Applied ${preset.name} preset!`);
  };

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Gradient Studio"
      subtitle="Visual CSS gradient designer & high-res 1920x1080 PNG exporter"
      icon={Palette}
      badge="DESIGNER"
      maxWidth="max-w-6xl"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-purple-500 text-white font-semibold text-xs shadow-lg flex items-center gap-2 border border-purple-300"
          >
            <Check className="w-4 h-4" />
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Mode & Angle */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-purple-400 uppercase flex items-center gap-2">
              <Sliders className="w-4 h-4" /> Mode & Direction
            </h3>

            {/* Mode Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {['linear', 'radial', 'conic'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setGradientType(mode)}
                  className={`py-2 text-xs rounded-xl font-bold uppercase tracking-wider border transition-all ${
                    gradientType === mode
                      ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-md'
                      : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Angle Slider (for Linear & Conic) */}
            {gradientType !== 'radial' && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Angle</span>
                  <span className="font-mono text-purple-400 font-bold">{angle}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={angle}
                  onChange={e => setAngle(Number(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />

                {/* Direction Presets */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {[
                    { label: 'To Top', val: 0 },
                    { label: 'To Right', val: 90 },
                    { label: 'To Bottom', val: 180 },
                    { label: 'To Left', val: 270 }
                  ].map(dir => (
                    <button
                      key={dir.label}
                      onClick={() => setAngle(dir.val)}
                      className="py-1 text-[11px] rounded-lg bg-black/40 border border-white/10 text-gray-300 hover:bg-white/10 transition-all"
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Color Stops Manager */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold tracking-wider text-purple-400 uppercase flex items-center gap-2">
                <Palette className="w-4 h-4" /> Color Stops ({colorStops.length}/4)
              </h3>
              <button
                onClick={handleAddStop}
                disabled={colorStops.length >= 4}
                className="px-3 py-1.5 rounded-xl bg-purple-500/20 border border-purple-400/50 text-purple-300 text-xs font-semibold hover:bg-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Color
              </button>
            </div>

            <div className="space-y-3">
              {colorStops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center gap-3"
                >
                  {/* Color Picker Swatch */}
                  <div className="relative">
                    <input
                      type="color"
                      value={stop.color}
                      onChange={e => handleUpdateStop(stop.id, 'color', e.target.value)}
                      className="w-9 h-9 rounded-lg border-0 cursor-pointer bg-transparent"
                    />
                  </div>

                  {/* Hex Text */}
                  <input
                    type="text"
                    value={stop.color}
                    onChange={e => handleUpdateStop(stop.id, 'color', e.target.value)}
                    className="w-20 px-2 py-1 rounded-lg bg-black/60 border border-white/10 text-white font-mono text-xs focus:outline-none"
                  />

                  {/* Position Slider */}
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={stop.stop}
                      onChange={e => handleUpdateStop(stop.id, 'stop', Number(e.target.value))}
                      className="w-full accent-purple-500 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-gray-400 w-10 text-right">
                      {stop.stop}%
                    </span>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleRemoveStop(stop.id)}
                    disabled={colorStops.length <= 2}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Curated Presets Bar */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-xs text-gray-400 font-mono">Curated Presets:</span>
            <div className="flex flex-wrap gap-2">
              {PRESET_GRADIENTS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className="px-3 py-1 rounded-xl bg-black/40 border border-white/10 hover:border-purple-400 text-xs text-gray-300 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${preset.stops.map(s => s.color).join(', ')})`
                    }}
                  />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Gradient Preview & CSS Box */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Display Card */}
          <div className="space-y-2">
            <span className="text-xs text-gray-400 font-mono">Live Gradient Canvas</span>
            <div
              className="w-full aspect-video rounded-2xl border border-white/20 p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden transition-all duration-300 group"
              style={{ background: generateCssString() }}
            >
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-mono border border-white/20 uppercase tracking-widest">
                  {gradientType}
                </span>
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-mono border border-white/20">
                  {gradientType !== 'radial' ? `${angle}°` : 'Circle'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-black/50 backdrop-blur-md border border-white/15 text-white space-y-1">
                <h4 className="font-bold text-lg">Roshan Panday</h4>
                <p className="text-xs text-gray-200">High-definition CSS & WebGL Canvas Visualizer</p>
              </div>
            </div>
          </div>

          {/* CSS Output Container */}
          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="font-mono text-purple-400">CSS Snippet</span>
              <span className="text-[10px] text-gray-500">Ready to paste</span>
            </div>
            <pre className="p-3 rounded-xl bg-black/80 text-purple-200 font-mono text-xs overflow-x-auto whitespace-pre-wrap border border-white/5 break-all">
              {cssCode}
            </pre>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleCopyCss}
                className="py-2.5 px-3 rounded-xl bg-purple-500/20 border border-purple-400/50 text-purple-300 font-bold text-xs flex items-center justify-center gap-2 hover:bg-purple-500/30 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy CSS'}
              </button>

              <button
                onClick={handleExportPng}
                className="py-2.5 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 hover:bg-cyan-500/30 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export PNG
              </button>
            </div>
          </div>
        </div>
      </div>
    </DemoOverlayFrame>
  );
};

export default GradientMakerDemo;
