import React, { useState, useRef, useEffect } from 'react';
import { Layers, Copy, Check, Sparkles, CreditCard, Music, User, Wallet, Sliders, Eye, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

const TINT_PRESETS = [
  { name: 'White', hex: '#ffffff', rgba: (op) => `rgba(255, 255, 255, ${op})` },
  { name: 'Dark Slate', hex: '#0f172a', rgba: (op) => `rgba(15, 23, 42, ${op})` },
  { name: 'Cyber Cyan', hex: '#06b6d4', rgba: (op) => `rgba(6, 182, 212, ${op})` },
  { name: 'Sunset Violet', hex: '#8b5cf6', rgba: (op) => `rgba(139, 92, 246, ${op})` },
  { name: 'Emerald', hex: '#10b981', rgba: (op) => `rgba(16, 185, 129, ${op})` }
];

const BACKGROUND_SCENES = [
  { id: 'aurora', name: 'Aurora Mesh', style: 'bg-gradient-to-tr from-indigo-900 via-purple-900 to-pink-800' },
  { id: 'synthwave', name: 'Synthwave Sun', style: 'bg-gradient-to-b from-slate-950 via-purple-950 to-pink-900' },
  { id: 'cyber', name: 'Cyberpunk Neon', style: 'bg-gradient-to-r from-blue-950 via-cyan-900 to-teal-950' },
  { id: 'deepspace', name: 'Deep Space', style: 'bg-slate-950' }
];

export default function GlassmorphicCardStudio() {
  const [blur, setBlur] = useState(16);
  const [opacity, setOpacity] = useState(0.25);
  const [tintIdx, setTintIdx] = useState(0);
  const [borderOpacity, setBorderOpacity] = useState(0.3);
  const [borderWidth, setBorderWidth] = useState(1);
  const [borderRadius, setBorderRadius] = useState(24);
  const [sheen, setSheen] = useState(70);
  const [bgScene, setBgScene] = useState('aurora');
  const [cardPreset, setCardPreset] = useState('credit');
  const [codeType, setCodeType] = useState('tailwind');
  const [copied, setCopied] = useState(false);

  // 3D tilt reaction states
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });
  const cardRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -15; // max 15 deg
    const rotateY = ((x - centerX) / centerX) * 15;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTilt({ x: rotateX, y: rotateY, glareX, glareY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
  };

  const currentTint = TINT_PRESETS[tintIdx];
  const activeBg = BACKGROUND_SCENES.find(b => b.id === bgScene) || BACKGROUND_SCENES[0];

  // Generated styles
  const glassStyle = {
    backgroundColor: currentTint.rgba(opacity),
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    border: `${borderWidth}px solid ${currentTint.rgba(borderOpacity)}`,
    borderRadius: `${borderRadius}px`,
    boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37)`,
    transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
    transition: tilt.x === 0 ? 'transform 0.5s ease' : 'none'
  };

  const sheenStyle = {
    background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, ${sheen / 100}) 0%, transparent 60%)`
  };

  // Generate CSS/Tailwind Code
  const getTailwindCode = () => {
    const op = Math.round(opacity * 100);
    const bo = Math.round(borderOpacity * 100);
    return '<div className="backdrop-blur-[' + blur + 'px] bg-[' + currentTint.hex + ']/' + op + ' border border-[' + currentTint.hex + ']/' + bo + ' rounded-[' + borderRadius + 'px] shadow-2xl">\n  {/* Glassmorphic Content */}\n</div>';
  };

  const getCssCode = () => {
    return `.glass-card {
  background: ${currentTint.rgba(opacity)};
  backdrop-filter: blur(${blur}px);
  -webkit-backdrop-filter: blur(${blur}px);
  border: ${borderWidth}px solid ${currentTint.rgba(borderOpacity)};
  border-radius: ${borderRadius}px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}`;
  };

  const copyCode = async () => {
    const code = codeType === 'tailwind' ? getTailwindCode() : getCssCode();
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetStudio = () => {
    setBlur(16);
    setOpacity(0.25);
    setTintIdx(0);
    setBorderOpacity(0.3);
    setBorderWidth(1);
    setBorderRadius(24);
    setSheen(70);
    setBgScene('aurora');
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
            <Layers className="w-7 h-7 text-purple-400" />
            Glassmorphism Card Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Design interactive glassmorphic cards with live 3D tilt physics and instant CSS/Tailwind export.
          </p>
        </div>

        {/* Content Presets */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs">
          <span className="text-slate-400 font-mono pl-2">PRESET:</span>
          {[
            { id: 'credit', label: 'Pass', icon: CreditCard },
            { id: 'music', label: 'Audio', icon: Music },
            { id: 'user', label: 'Profile', icon: User },
            { id: 'wallet', label: 'Crypto', icon: Wallet }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCardPreset(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  cardPreset === item.id
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Interactive Preview Canvas (Left / Top) */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> LIVE 3D TILT PREVIEW</span>
            <span>Hover to tilt card</span>
          </div>

          <div className={`relative w-full min-h-[300px] sm:h-[420px] rounded-2xl ${activeBg.style} overflow-hidden flex items-center justify-center p-4 sm:p-6 border border-slate-800 shadow-2xl transition-all duration-500`}>
            {/* Ambient Background Blobs */}
            <div className="absolute top-10 left-10 w-48 h-48 bg-purple-500/40 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-10 right-10 w-56 h-56 bg-cyan-500/40 rounded-full blur-3xl animate-pulse" />

            {/* Glassmorphic Card Container */}
            <div
              ref={cardRef}
              onPointerMove={handleMouseMove}
              onPointerLeave={handleMouseLeave}
              style={glassStyle}
              className="relative w-full max-w-md p-6 text-white cursor-pointer select-none overflow-hidden group"
            >
              {/* Dynamic Glare Sheen Layer */}
              <div
                style={sheenStyle}
                className="absolute inset-0 pointer-events-none rounded-[inherit]"
              />

              {/* Card Preset Content */}
              {cardPreset === 'credit' && (
                <div className="space-y-6 relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono tracking-widest text-slate-300 uppercase">IGNITE VIP PASS</span>
                    <Sparkles className="w-6 h-6 text-amber-300" />
                  </div>
                  <div className="py-2">
                    <div className="w-12 h-9 bg-amber-400/80 rounded-md border border-amber-300/50 shadow-sm mb-4" />
                    <p className="font-mono text-xl tracking-wider text-slate-100">4920 •••• •••• 8819</p>
                  </div>
                  <div className="flex justify-between items-end text-xs font-mono">
                    <div>
                      <div className="text-slate-400 text-[10px]">CARD HOLDER</div>
                      <div className="font-semibold text-slate-200">ALEX MORGAN</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px]">EXPIRES</div>
                      <div className="font-semibold text-slate-200">08/29</div>
                    </div>
                  </div>
                </div>
              )}

              {cardPreset === 'music' && (
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <Music className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-white">Cybernetic Echoes</h4>
                      <p className="text-xs text-slate-300">Neon Synthwave Studio</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                      <div className="w-2/3 bg-cyan-400 h-full rounded-full" />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-300">
                      <span>02:14</span>
                      <span>03:45</span>
                    </div>
                  </div>
                </div>
              )}

              {cardPreset === 'user' && (
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 p-1 shadow-xl">
                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-cyan-400 font-bold text-xl">
                      RO
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-lg">Roshan Sharma</h4>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-cyan-500/30 border border-cyan-400/50 rounded-full text-cyan-200">PRO</span>
                    </div>
                    <p className="text-xs text-slate-300">Full Stack & Creative Engineer</p>
                  </div>
                </div>
              )}

              {cardPreset === 'wallet' && (
                <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-300">
                    <span>WALLET BALANCE</span>
                    <span className="text-emerald-400 font-bold">+12.4% THIS WEEK</span>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold font-mono text-white">$48,290.50</div>
                    <p className="text-xs text-slate-400 mt-0.5">0.842 ETH • 3,420 SOL</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customization Controls (Right) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-purple-400" /> GLASS CONTROLS
          </h3>

          {/* Backdrop Blur Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-300">BACKDROP BLUR</span>
              <span className="text-purple-400 font-bold">{blur}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              value={blur}
              onChange={(e) => setBlur(Number(e.target.value))}
              className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Glass Opacity Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-300">GLASS OPACITY</span>
              <span className="text-purple-400 font-bold">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Border Opacity & Radius */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">BORDER OPACITY</span>
                <span className="text-cyan-400 font-bold">{Math.round(borderOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={borderOpacity}
                onChange={(e) => setBorderOpacity(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">BORDER RADIUS</span>
                <span className="text-cyan-400 font-bold">{borderRadius}px</span>
              </div>
              <input
                type="range"
                min="8"
                max="48"
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>

          {/* Tint Color Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">GLASS TINT COLOR</label>
            <div className="flex items-center gap-2">
              {TINT_PRESETS.map((preset, idx) => (
                <button
                  key={preset.name}
                  onClick={() => setTintIdx(idx)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    tintIdx === idx ? 'border-white scale-110 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  title={preset.name}
                />
              ))}
            </div>
          </div>

          {/* Background Scene Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">BACKGROUND CANYON</label>
            <div className="grid grid-cols-2 gap-2">
              {BACKGROUND_SCENES.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => setBgScene(bg.id)}
                  className={`px-3 py-2 text-xs rounded-lg font-semibold border transition-all text-left ${
                    bgScene === bg.id
                      ? 'bg-purple-600/30 text-purple-200 border-purple-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Code Generator Output Box */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCodeType('tailwind')}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg border transition-all ${
                codeType === 'tailwind'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              Tailwind CSS
            </button>
            <button
              onClick={() => setCodeType('css')}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg border transition-all ${
                codeType === 'css'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              Pure CSS
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetStudio}
              aria-label="Reset Glass Settings"
              className="min-w-[40px] min-h-[40px] p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={copyCode}
              className="min-h-[40px] flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold text-xs transition-all shadow-md cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Code Snippet'}
            </button>
          </div>
        </div>

        <pre className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 font-mono text-xs text-purple-300 overflow-x-auto">
          {codeType === 'tailwind' ? getTailwindCode() : getCssCode()}
        </pre>
      </div>
    </div>
  );
}
