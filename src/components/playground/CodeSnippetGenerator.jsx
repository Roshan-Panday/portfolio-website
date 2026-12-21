import React, { useState, useRef, useEffect } from 'react';
import { Code2, Copy, Check, Sliders, Monitor, Terminal, RotateCcw, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './entrantUtils';

const FRAME_THEMES = [
  { id: 'macos', name: 'macOS Dots' },
  { id: 'windows', name: 'Windows' },
  { id: 'minimal', name: 'Minimal Header' }
];

const SYNTAX_THEMES = [
  { id: 'onedark', name: 'One Dark Pro', bg: 'bg-[#1e1e2e]', text: 'text-slate-200', kw: 'text-purple-400', str: 'text-emerald-400', fn: 'text-cyan-400', num: 'text-amber-400' },
  { id: 'dracula', name: 'Dracula', bg: 'bg-[#282a36]', text: 'text-[#f8f8f2]', kw: 'text-[#ff79c6]', str: 'text-[#f1fa8c]', fn: 'text-[#50fa7b]', num: 'text-[#bd93f9]' },
  { id: 'nightowl', name: 'Night Owl', bg: 'bg-[#011627]', text: 'text-[#d6deeb]', kw: 'text-[#c792ea]', str: 'text-[#ecc48d]', fn: 'text-[#82aaff]', num: 'text-[#f78c6c]' },
  { id: 'light', name: 'GitHub Light', bg: 'bg-slate-50', text: 'text-slate-800', kw: 'text-red-600', str: 'text-blue-600', fn: 'text-purple-600', num: 'text-emerald-600' }
];

const BG_GRADIENTS = [
  { id: 'cyberpunk', name: 'Cyber Synth', style: 'bg-gradient-to-tr from-purple-900 via-pink-800 to-cyan-600' },
  { id: 'aurora', name: 'Aurora', style: 'bg-gradient-to-tr from-teal-900 via-emerald-800 to-indigo-900' },
  { id: 'sunset', name: 'Sunset Glow', style: 'bg-gradient-to-tr from-rose-900 via-orange-800 to-amber-700' },
  { id: 'darkglass', name: 'Dark Slate', style: 'bg-slate-950' }
];

const CODE_PRESETS = {
  react: `import React, { useState } from 'react';

export default function AudioVisualizer({ freqData }) {
  const [active, setActive] = useState(true);

  return (
    <div className="p-4 bg-slate-900 rounded-xl">
      <canvas width={300} height={100} />
      <span className="text-cyan-400">Status: {active ? 'Online' : 'Off'}</span>
    </div>
  );
}`,
  python: `def calculate_fibonacci(n: int) -> list[int]:
    """Generate Fibonacci sequence up to n terms."""
    if n <= 0:
        return []
    seq = [0, 1]
    while len(seq) < n:
        seq.append(seq[-1] + seq[-2])
    return seq

print(calculate_fibonacci(8))`,
  async: `async function fetchMarketData(ticker) {
  try {
    const response = await fetch(\`https://api.crypto.com/v1/\${ticker}\`);
    const data = await response.json();
    return { price: data.price, change: data.change24h };
  } catch (err) {
    console.error("Failed to fetch ticker:", err);
  }
}`
};

export default function CodeSnippetGenerator() {
  const [code, setCode] = useState(CODE_PRESETS.react);
  const [frameTheme, setFrameTheme] = useState('macos');
  const [syntaxTheme, setSyntaxTheme] = useState('onedark');
  const [bgGradient, setBgGradient] = useState('cyberpunk');
  const [padding, setPadding] = useState(48);
  const [borderRadius, setBorderRadius] = useState(16);
  const [shadow, setShadow] = useState('heavy');
  const [windowTitle, setWindowTitle] = useState('App.jsx');
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeSyntax = SYNTAX_THEMES.find(t => t.id === syntaxTheme) || SYNTAX_THEMES[0];
  const activeBg = BG_GRADIENTS.find(b => b.id === bgGradient) || BG_GRADIENTS[0];

  const handleCopyCode = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setCode(CODE_PRESETS.react);
    setFrameTheme('macos');
    setSyntaxTheme('onedark');
    setBgGradient('cyberpunk');
    setPadding(32);
    setBorderRadius(16);
    setShadow('heavy');
    setWindowTitle('App.jsx');
  };

  // Syntax highlighting renderer helper
  const renderSyntaxTokens = (lineText) => {
    // Simple regex token highlighter for display
    const tokens = lineText.split(/(\s+|=|=>|\(|\)|\{|\}|\[|\]|<|>|;|,|" opacity-|\'.*?\'|".*?"|\/\/.+)/g);

    return tokens.map((token, i) => {
      if (!token) return null;

      if (/^(import|export|default|function|const|let|var|return|async|await|try|catch|if|while|def|from|true|false)$/.test(token)) {
        return <span key={i} className={`${activeSyntax.kw} font-bold`}>{token}</span>;
      }
      if (/^('|").*?('|")$/.test(token)) {
        return <span key={i} className={activeSyntax.str}>{token}</span>;
      }
      if (/^\d+$/.test(token)) {
        return <span key={i} className={activeSyntax.num}>{token}</span>;
      }
      if (/^[A-Z][a-zA-Z0-9_]*$/.test(token) || /^(useState|useEffect|fetchMarketData|calculate_fibonacci|fetch|console|log|print)$/.test(token)) {
        return <span key={i} className={activeSyntax.fn}>{token}</span>;
      }
      if (token.startsWith('//') || token.startsWith('#')) {
        return <span key={i} className="text-slate-500 italic">{token}</span>;
      }
      return <span key={i}>{token}</span>;
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent flex items-center gap-2">
            <Code2 className="w-7 h-7 text-pink-400" />
            Cinematic Code Snippet Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Create high-resolution showcase code snippets with window frames, custom syntax themes & gradients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyCode}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-pink-950/50 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Code Copied!' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(windowTitle || 'snippet.txt', code)}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Save
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset Snippet Studio"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Canvas Preview Container (Left) */}
        <div className="lg:col-span-8 space-y-3 flex flex-col">
          <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1"><Monitor className="w-3.5 h-3.5" /> CANVAS PREVIEW</span>
            <span>Editable code box</span>
          </div>

          <div
            ref={canvasRef}
            className={`w-full rounded-2xl ${activeBg.style} transition-all duration-300 flex items-center justify-center border border-slate-800 shadow-2xl overflow-hidden`}
            style={{ padding: `clamp(12px, 4vw, ${padding}px)` }}
          >
            {/* Code Window Box */}
            <div
              className={`w-full max-w-2xl ${activeSyntax.bg} border border-slate-700/60 shadow-2xl transition-all duration-300 overflow-hidden`}
              style={{
                borderRadius: `${borderRadius}px`,
                boxShadow: shadow === 'heavy' ? '0 25px 50px -12px rgba(0, 0, 0, 0.7)' : shadow === 'neon' ? '0 0 30px rgba(236, 72, 153, 0.4)' : 'none'
              }}
            >
              {/* Window Header */}
              <div className="px-4 py-3 bg-black/20 border-b border-white/5 flex items-center justify-between">
                {frameTheme === 'macos' && (
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/90 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/90 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/90 inline-block" />
                  </div>
                )}

                {frameTheme === 'windows' && (
                  <div className="text-xs text-slate-400 font-mono flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Terminal</span>
                  </div>
                )}

                {frameTheme === 'minimal' && (
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">CODE CANVAS</span>
                )}

                <input
                  type="text"
                  value={windowTitle}
                  onChange={(e) => setWindowTitle(e.target.value)}
                  className="bg-transparent text-center font-mono text-xs text-slate-400 outline-none hover:text-slate-200 focus:text-cyan-300"
                />

                {frameTheme === 'windows' && (
                  <div className="flex items-center gap-3 text-slate-400 text-xs">
                    <span>—</span>
                    <span>▢</span>
                    <span>✕</span>
                  </div>
                )}
                {frameTheme !== 'windows' && <div className="w-12" />}
              </div>

              {/* Editable Code Box with Syntax Highlighting Backdrop */}
              <div className="relative p-4 font-mono text-xs md:text-sm leading-relaxed overflow-x-auto min-h-[200px]">
                {/* Syntax Highlighted Display Layer */}
                <div className={`pointer-events-none whitespace-pre select-none ${activeSyntax.text}`}>
                  {code.split('\n').map((line, idx) => (
                    <div key={idx} className="flex gap-4">
                      <span className="w-6 text-slate-600 text-right select-none text-xs">{idx + 1}</span>
                      <span>{renderSyntaxTokens(line)}</span>
                    </div>
                  ))}
                </div>

                {/* Invisible Editable Textarea Overlay */}
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck="false"
                  className="absolute inset-0 p-4 pl-14 bg-transparent text-transparent caret-pink-400 font-mono text-xs md:text-sm leading-relaxed resize-none outline-none overflow-hidden"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Customization Options (Right) */}
        <div className="lg:col-span-4 space-y-5 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-pink-400" /> CANVAS CONTROLS
          </h3>

          {/* Preset Code Loaders */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">LOAD CODE PRESET</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { setCode(CODE_PRESETS.react); setWindowTitle('App.jsx'); }}
                className="px-2 py-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 font-semibold"
              >
                React
              </button>
              <button
                onClick={() => { setCode(CODE_PRESETS.python); setWindowTitle('fibonacci.py'); }}
                className="px-2 py-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 font-semibold"
              >
                Python
              </button>
              <button
                onClick={() => { setCode(CODE_PRESETS.async); setWindowTitle('fetchData.js'); }}
                className="px-2 py-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 font-semibold"
              >
                Async JS
              </button>
            </div>
          </div>

          {/* Window Frame Theme */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">WINDOW FRAME STYLE</label>
            <div className="grid grid-cols-3 gap-2">
              {FRAME_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setFrameTheme(theme.id)}
                  className={`px-2 py-2 text-xs rounded-lg font-semibold border transition-all ${
                    frameTheme === theme.id
                      ? 'bg-pink-600/30 text-pink-200 border-pink-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Syntax Highlight Theme */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">SYNTAX THEME</label>
            <div className="grid grid-cols-2 gap-2">
              {SYNTAX_THEMES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSyntaxTheme(st.id)}
                  className={`px-3 py-2 text-xs rounded-lg font-semibold border transition-all text-left ${
                    syntaxTheme === st.id
                      ? 'bg-purple-600/30 text-purple-200 border-purple-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          {/* Background Gradient */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">CANVAS BACKGROUND</label>
            <div className="grid grid-cols-2 gap-2">
              {BG_GRADIENTS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => setBgGradient(bg.id)}
                  className={`px-3 py-2 text-xs rounded-lg font-semibold border transition-all text-left ${
                    bgGradient === bg.id
                      ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          {/* Padding & Radius Sliders */}
          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>CANVAS PADDING</span>
                <span className="text-pink-400 font-bold">{padding}px</span>
              </div>
              <input
                type="range"
                min="16"
                max="80"
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="w-full accent-pink-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>WINDOW RADIUS</span>
                <span className="text-purple-400 font-bold">{borderRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="32"
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
