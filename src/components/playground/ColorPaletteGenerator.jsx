import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Palette, Lock, Unlock, RefreshCw, Copy, Check, Eye, ShieldCheck, FileCode, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

// Color helper utilities
const sanitizeHex = (hex) => /^#[0-9A-Fa-f]{6}$/.test(String(hex || '')) ? hex : '#3B82F6';

const hexToHsl = (hex) => {
  const safe = sanitizeHex(hex);
  let r = parseInt(safe.slice(1, 3), 16) / 255;
  let g = parseInt(safe.slice(3, 5), 16) / 255;
  let b = parseInt(safe.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
};

const hslToHex = (h, s, l) => {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const hexToRgb = (hex) => {
  const safe = sanitizeHex(hex);
  const r = parseInt(safe.slice(1, 3), 16);
  const g = parseInt(safe.slice(3, 5), 16);
  const b = parseInt(safe.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
};

const getRandomHex = () => {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
};

const getRelativeLuminance = (hex) => {
  const safe = sanitizeHex(hex);
  const rgb = [
    parseInt(safe.slice(1, 3), 16) / 255,
    parseInt(safe.slice(3, 5), 16) / 255,
    parseInt(safe.slice(5, 7), 16) / 255
  ].map(val => (val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4)));

  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};

const getContrastRatio = (hex1, hex2) => {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

const HARMONIES = [
  { id: 'analogous', name: 'Analogous' },
  { id: 'monochromatic', name: 'Monochromatic' },
  { id: 'triadic', name: 'Triadic' },
  { id: 'complementary', name: 'Complementary' },
  { id: 'split', name: 'Split-Complementary' },
  { id: 'random', name: 'Random' }
];

export default function ColorPaletteGenerator() {
  const [colors, setColors] = useState([
    { hex: '#3B82F6', locked: false },
    { hex: '#6366F1', locked: false },
    { hex: '#8B5CF6', locked: false },
    { hex: '#EC4899', locked: false },
    { hex: '#F43F5E', locked: false }
  ]);

  const [harmony, setHarmony] = useState('analogous');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [previewFg, setPreviewFg] = useState('#FFFFFF');
  const [previewBg, setPreviewBg] = useState('#3B82F6');
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Generate color palette based on harmony mode
  const generatePalette = useCallback(() => {
    setColors(prevColors => {
      // Find base color (first locked or random new color)
      const firstLocked = prevColors.find(c => c.locked);
      const baseHex = firstLocked ? firstLocked.hex : getRandomHex();
      const [baseH, baseS, baseL] = hexToHsl(baseHex);

      return prevColors.map((colorObj, idx) => {
        if (colorObj.locked) return colorObj;

        let newH = baseH;
        let newS = baseS;
        let newL = baseL;

        switch (harmony) {
          case 'analogous':
            newH = (baseH + (idx - 2) * 30 + 360) % 360;
            break;
          case 'monochromatic':
            newS = Math.max(15, Math.min(95, baseS + (idx - 2) * 15));
            newL = Math.max(20, Math.min(85, baseL + (idx - 2) * 14));
            break;
          case 'triadic':
            newH = (baseH + (idx % 3) * 120 + Math.floor(idx / 3) * 20) % 360;
            break;
          case 'complementary':
            newH = idx % 2 === 0 ? baseH : (baseH + 180) % 360;
            newL = Math.max(25, Math.min(80, baseL + (idx - 2) * 12));
            break;
          case 'split':
            if (idx === 0) newH = baseH;
            else if (idx === 1 || idx === 2) newH = (baseH + 150) % 360;
            else newH = (baseH + 210) % 360;
            newL = Math.max(20, Math.min(85, 30 + idx * 12));
            break;
          case 'random':
          default:
            return { hex: getRandomHex(), locked: false };
        }

        return { hex: hslToHex(newH, newS, newL), locked: false };
      });
    });
  }, [harmony]);

  // Spacebar keypress event to generate palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (e.code === 'Space' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !e.target?.isContentEditable) {
        e.preventDefault();
        generatePalette();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generatePalette]);

  const toggleLock = (index) => {
    setColors(prev => {
      const next = [...prev];
      next[index] = { ...next[index], locked: !next[index].locked };
      return next;
    });
  };

  const updateColorHex = (index, newHex) => {
    setColors(prev => {
      const next = [...prev];
      next[index] = { ...next[index], hex: newHex };
      return next;
    });
  };

  const copyToClipboard = async (text, idx) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedIdx(idx);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedIdx(null), 2000);
    }
  };

  const copyTailwindConfig = async () => {
    const config = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        brand: {\n          100: '${colors[0].hex}',\n          200: '${colors[1].hex}',\n          300: '${colors[2].hex}',\n          400: '${colors[3].hex}',\n          500: '${colors[4].hex}',\n        }\n      }\n    }\n  }\n}`;
    const ok = await copyTextToClipboard(config);
    if (ok) {
      setCopiedConfig(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedConfig(false), 2000);
    }
  };

  const resetPalette = () => {
    setHarmony('analogous');
    setColors([
      { hex: '#3B82F6', locked: false },
      { hex: '#6366F1', locked: false },
      { hex: '#8B5CF6', locked: false },
      { hex: '#EC4899', locked: false },
      { hex: '#F43F5E', locked: false }
    ]);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
            <Palette className="w-7 h-7 text-emerald-400" />
            Color Palette Studio & WCAG Contrast Matrix
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Generate harmonized color schemes, verify WCAG 2.1 accessibility, and export Tailwind configs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Harmony Selector */}
          <select
            value={harmony}
            onChange={(e) => setHarmony(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-800 outline-none cursor-pointer"
          >
            {HARMONIES.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} Harmony
              </option>
            ))}
          </select>

          <button
            onClick={generatePalette}
            className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-emerald-950/50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Generate (Space)
          </button>
          <button
            type="button"
            onClick={resetPalette}
            aria-label="Reset Palette"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Color Palette Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:h-72">
        {colors.map((colorObj, idx) => {
          const [h, s, l] = hexToHsl(colorObj.hex);
          const isLight = l > 65;

          return (
            <div
              key={idx}
              className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-800/80 flex flex-col justify-between p-4 transition-all duration-300 group"
              style={{ backgroundColor: colorObj.hex }}
            >
              {/* Lock Button Top Right */}
              <div className="flex justify-between items-center">
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${isLight ? 'bg-black/20 text-black' : 'bg-white/20 text-white'}`}>
                  COL {idx + 1}
                </span>

                <button
                  onClick={() => toggleLock(idx)}
                  className={`p-2 rounded-xl border transition-all ${
                    colorObj.locked
                      ? isLight ? 'bg-black text-white border-black' : 'bg-white text-black border-white'
                      : isLight ? 'bg-black/10 text-black border-black/20 hover:bg-black/20' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                  title={colorObj.locked ? 'Unlock Color' : 'Lock Color'}
                >
                  {colorObj.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
              </div>

              {/* Color Details & Color Picker Bottom */}
              <div className={`space-y-1 font-mono ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                <div className="flex items-center justify-between">
                  <input
                    type="color"
                    value={colorObj.hex}
                    onChange={(e) => updateColorHex(idx, e.target.value.toUpperCase())}
                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
                  />
                  <span className="font-bold text-sm tracking-wider">{colorObj.hex}</span>
                </div>

                <div className="text-[11px] opacity-80 flex justify-between">
                  <span>RGB: {hexToRgb(colorObj.hex)}</span>
                </div>
                <div className="text-[11px] opacity-80 flex justify-between">
                  <span>HSL: {h}°, {s}%, {l}%</span>
                </div>

                <button
                  onClick={() => copyToClipboard(colorObj.hex, idx)}
                  className={`w-full mt-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    isLight ? 'bg-black/15 hover:bg-black/25 text-black' : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedIdx === idx ? 'Copied' : 'Copy HEX'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* WCAG 2.1 Accessibility Matrix & Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
        {/* Contrast Matrix Table */}
        <div className="lg:col-span-8 bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono text-slate-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> WCAG 2.1 CONTRAST MATRIX
            </h3>
            <span className="text-[11px] text-slate-400">Target AA ≥ 4.5:1 | AAA ≥ 7.0:1</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="p-2 text-left">BG \ FG</th>
                  {colors.map((c, i) => (
                    <th key={i} className="p-2 text-center" style={{ color: c.hex }}>C{i + 1}</th>
                  ))}
                  <th className="p-2 text-center text-white">WHITE</th>
                  <th className="p-2 text-center text-slate-400">DARK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {colors.map((bgCol, bgIdx) => (
                  <tr key={bgIdx} className="hover:bg-slate-900/60">
                    <td className="p-2 font-bold" style={{ color: bgCol.hex }}>C{bgIdx + 1} ({bgCol.hex})</td>
                    {colors.map((fgCol, fgIdx) => {
                      if (bgIdx === fgIdx) {
                        return <td key={fgIdx} className="p-2 text-center text-slate-600">—</td>;
                      }
                      const ratio = getContrastRatio(bgCol.hex, fgCol.hex);
                      const isAA = ratio >= 4.5;
                      const isAAA = ratio >= 7.0;

                      return (
                        <td key={fgIdx} className="p-2 text-center">
                          <button
                            onClick={() => {
                              setPreviewBg(bgCol.hex);
                              setPreviewFg(fgCol.hex);
                            }}
                            className="w-full py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 flex flex-col items-center"
                          >
                            <span className="font-bold">{ratio.toFixed(1)}:1</span>
                            <span className={`text-[9px] ${isAAA ? 'text-emerald-400 font-bold' : isAA ? 'text-cyan-400' : 'text-slate-500'}`}>
                              {isAAA ? 'AAA' : isAA ? 'AA' : 'FAIL'}
                            </span>
                          </button>
                        </td>
                      );
                    })}

                    {/* White & Dark comparison columns */}
                    {['#FFFFFF', '#0F172A'].map((targetHex, tIdx) => {
                      const ratio = getContrastRatio(bgCol.hex, targetHex);
                      const isAA = ratio >= 4.5;
                      return (
                        <td key={tIdx} className="p-2 text-center">
                          <button
                            onClick={() => {
                              setPreviewBg(bgCol.hex);
                              setPreviewFg(targetHex);
                            }}
                            className="w-full py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800"
                          >
                            <div className="font-bold">{ratio.toFixed(1)}:1</div>
                            <div className={`text-[9px] ${isAA ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {isAA ? 'PASS' : 'FAIL'}
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Legibility Preview & Export Config */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-cyan-400" /> LIVE READABILITY DEMO
            </h3>

            <div
              className="p-5 rounded-xl border border-slate-800 space-y-2 transition-colors duration-300"
              style={{ backgroundColor: previewBg, color: previewFg }}
            >
              <div className="text-xs font-mono font-bold uppercase tracking-wider opacity-80">
                ACCESSIBILITY PREVIEW CARD
              </div>
              <h4 className="text-lg font-extrabold leading-tight">
                Designed for legibility across digital interfaces.
              </h4>
              <p className="text-xs leading-relaxed opacity-90">
                Contrast Ratio: <strong>{getContrastRatio(previewBg, previewFg).toFixed(2)}:1</strong>
              </p>
            </div>
          </div>

          {/* Export Config Button */}
          <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-purple-400" /> EXPORT TAILWIND CONFIG
            </h3>

            <button
              onClick={copyTailwindConfig}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              {copiedConfig ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              {copiedConfig ? 'Copied tailwind.config.js!' : 'Copy Tailwind Config Snippet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
