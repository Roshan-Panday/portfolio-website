import React, { useState, useRef, useEffect } from 'react';
import { Box, Sparkles, Copy, Check, ChevronDown, Zap, Tag, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

const PRESET_SCHEMES = [
  { id: 'acid', name: 'Acid Pop', bg: 'bg-[#facc15]', cardBg: 'bg-[#ff70a6]', accent: 'bg-[#70d6ff]', border: '#000000' },
  { id: 'cyber', name: 'Cyber Mint', bg: 'bg-[#a7f3d0]', cardBg: 'bg-[#67e8f9]', accent: 'bg-[#f472b6]', border: '#000000' },
  { id: 'arcade', name: 'Retro Arcade', bg: 'bg-[#fb923c]', cardBg: 'bg-[#facc15]', accent: 'bg-[#c084fc]', border: '#000000' },
  { id: 'monochrome', name: 'Monochrome Raw', bg: 'bg-[#e2e8f0]', cardBg: 'bg-white', accent: 'bg-[#94a3b8]', border: '#000000' }
];

export default function NeobrutalismStudio() {
  const [borderWidth, setBorderWidth] = useState(3);
  const [shadowOffset, setShadowOffset] = useState(5);
  const [shadowColor, setShadowColor] = useState('#000000');
  const [activeScheme, setActiveScheme] = useState('acid');
  const [fontFamily, setFontFamily] = useState('mono');

  // Interactive UI states for showcase
  const [toggleState, setToggleState] = useState(true);
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [inputValue, setInputValue] = useState('Neo-Brutalist Component');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const scheme = PRESET_SCHEMES.find(s => s.id === activeScheme) || PRESET_SCHEMES[0];

  // Dynamic Brutalist Style Generator
  const getBrutalistStyle = (pressed = false) => {
    const off = pressed ? 0 : shadowOffset;
    const trans = pressed ? `translate(${shadowOffset}px, ${shadowOffset}px)` : 'none';

    return {
      borderWidth: `${borderWidth}px`,
      borderStyle: 'solid',
      borderColor: scheme.border,
      boxShadow: `${off}px ${off}px 0px ${shadowColor}`,
      transform: trans,
      transition: 'all 0.1s ease'
    };
  };

  const getTailwindCode = () => {
    const bw = borderWidth;
    const so = shadowOffset;
    const sc = shadowColor;
    return '<button className="px-6 py-3 font-mono font-bold bg-[#facc15] border-[' + bw + 'px] border-black shadow-[' + so + 'px_' + so + 'px_0px_' + sc + '] active:translate-x-1 active:translate-y-1 active:shadow-none hover:bg-[#eab308]">\n  Brutalist Button\n</button>';
  };

  const copyCode = async () => {
    const ok = await copyTextToClipboard(getTailwindCode());
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetBrutalism = () => {
    setBorderWidth(3);
    setShadowOffset(5);
    setShadowColor('#000000');
    setActiveScheme('acid');
    setFontFamily('mono');
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
            <Box className="w-7 h-7 text-yellow-400" />
            Neo-Brutalism Component Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Raw high-contrast UI playground with thick borders, hard box-shadow offsets & vibrant retro accents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESET_SCHEMES.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveScheme(s.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all border cursor-pointer ${
                activeScheme === s.id
                  ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_#000]'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {s.name}
            </button>
          ))}
          <button
            type="button"
            onClick={resetBrutalism}
            aria-label="Reset Neobrutalism Studio"
            className="min-w-[40px] min-h-[40px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Component Showcase Canvas (Left / Top) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
            <span>NEO-BRUTALIST LIVE CANVAS</span>
            <span>Interactive Components</span>
          </div>

          <div className={`w-full p-6 md:p-8 rounded-2xl ${scheme.bg} text-slate-950 space-y-6 transition-colors duration-300 border-4 border-black shadow-[6px_6px_0px_#000]`}>
            {/* Header Badge Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                style={getBrutalistStyle()}
                className="px-3 py-1 bg-white font-mono text-xs font-black tracking-wider uppercase flex items-center gap-1"
              >
                <Tag className="w-3.5 h-3.5 text-pink-600" /> 100% RAW UI
              </span>

              <span
                style={getBrutalistStyle()}
                className="px-3 py-1 bg-pink-400 font-mono text-xs font-black uppercase text-black"
              >
                BETA v4.0
              </span>
            </div>

            {/* Brutalist Hero Card */}
            <div
              style={getBrutalistStyle()}
              className={`p-5 rounded-none ${scheme.cardBg} space-y-3 text-black ${fontFamily === 'mono' ? 'font-mono' : 'font-sans'}`}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-xl tracking-tight uppercase">Raw Brutalist Card</h3>
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <p className="text-xs md:text-sm font-semibold opacity-90 leading-relaxed">
                Embrace functional minimalism, unpolished geometry, bold solid shadows, and electric color combinations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  style={getBrutalistStyle()}
                  className="px-4 py-2 bg-white hover:bg-slate-100 font-black text-xs uppercase cursor-pointer"
                >
                  Action Primary
                </button>
                <button
                  style={getBrutalistStyle()}
                  className="px-4 py-2 bg-black text-white hover:bg-slate-900 font-black text-xs uppercase cursor-pointer"
                >
                  Dark Secondary
                </button>
              </div>
            </div>

            {/* Input & Search Controls Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold uppercase">BRUTALIST INPUT</label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  style={getBrutalistStyle()}
                  className="w-full px-3 py-2 bg-white font-mono text-xs font-bold text-black outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold uppercase">TOGGLE SWITCH</label>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={() => setToggleState(!toggleState)}
                    style={getBrutalistStyle()}
                    className={`w-14 h-8 px-1 flex items-center transition-all ${
                      toggleState ? 'bg-emerald-400 justify-end' : 'bg-rose-400 justify-start'
                    }`}
                  >
                    <span className="w-6 h-6 bg-white border-2 border-black inline-block shadow-[1px_1px_0px_#000]" />
                  </button>
                  <span className="font-mono text-xs font-bold uppercase">
                    {toggleState ? 'ACTIVE' : 'MUTED'}
                  </span>
                </div>
              </div>
            </div>

            {/* Accordion Component */}
            <div style={getBrutalistStyle()} className="bg-white text-black overflow-hidden font-mono">
              <button
                onClick={() => setAccordionOpen(!accordionOpen)}
                className="w-full p-3 font-bold text-xs uppercase flex items-center justify-between bg-yellow-300 border-b-2 border-black"
              >
                <span>Interactive Accordion Module</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${accordionOpen ? 'rotate-180' : ''}`} />
              </button>

              {accordionOpen && (
                <div className="p-4 text-xs font-medium space-y-2 bg-slate-50">
                  <p>Neo-brutalism rejects soft rounded subtle shadows in favor of intentional hard edges and hyper-visible structural outlines.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customization Inspector (Right) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-yellow-400" /> STYLING PARAMETERS
          </h3>

          {/* Border Thickness Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>BORDER THICKNESS</span>
              <span className="text-yellow-400 font-bold">{borderWidth}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              value={borderWidth}
              onChange={(e) => setBorderWidth(Number(e.target.value))}
              className="w-full accent-yellow-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Shadow Offset Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>HARD SHADOW OFFSET</span>
              <span className="text-amber-400 font-bold">{shadowOffset}px</span>
            </div>
            <input
              type="range"
              min="2"
              max="12"
              value={shadowOffset}
              onChange={(e) => setShadowOffset(Number(e.target.value))}
              className="w-full accent-amber-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Font Family Selection */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">TYPOGRAPHY FACE</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFontFamily('mono')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-lg border transition-all ${
                  fontFamily === 'mono'
                    ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_#000]'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                Monospace
              </button>
              <button
                onClick={() => setFontFamily('sans')}
                className={`px-3 py-2 text-xs font-sans font-extrabold rounded-lg border transition-all ${
                  fontFamily === 'sans'
                    ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_#000]'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                Heavy Grotesk
              </button>
            </div>
          </div>

          {/* Code Output Snippet Box */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">GENERATED TAILWIND CODE</span>
              <button
                onClick={copyCode}
                className="flex items-center gap-1 px-3 py-1 bg-yellow-400 hover:bg-yellow-300 text-black rounded font-mono font-bold text-[11px] border border-black shadow-[2px_2px_0px_#000]"
              >
                {copied ? <Check className="w-3 h-3 text-black" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs text-yellow-300 overflow-x-auto">
              {getTailwindCode()}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
