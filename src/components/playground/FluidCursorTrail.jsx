import React, { useRef, useEffect, useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

const PALETTES = {
  rainbow: { name: 'Rainbow', colors: ['#FF007F', '#00F0FF', '#00FF66', '#FFD700', '#9D00FF'] },
  cyber: { name: 'Cyber Neon', colors: ['#00F0FF', '#7000FF', '#FF007F'] },
  sunset: { name: 'Sunset Glow', colors: ['#FF3300', '#FF9900', '#FF007F'] },
  emerald: { name: 'Emerald Wave', colors: ['#00FF41', '#008F11', '#00FF66'] },
};

export default function FluidCursorTrail({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [profile, setProfile] = useState('sparkle'); // 'sparkle' | 'smoke' | 'fire'
  const [paletteKey, setPaletteKey] = useState('rainbow');
  const [decay, setDecay] = useState(0.03);
  const [size, setSize] = useState(12);

  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = container.clientWidth || 800);
    let height = (canvas.height = Math.max(400, container.clientHeight || 450));

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || 800;
      height = canvas.height = Math.max(400, container.clientHeight || 450);
    };
    window.addEventListener('resize', handleResize);

    let raf;
    const render = () => {
      ctx.fillStyle = 'rgba(5, 11, 20, 0.2)';
      ctx.fillRect(0, 0, width, height);

      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= decay;

        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        if (profile === 'smoke') {
          const currentRadius = Math.max(0.1, p.size * (2 - p.life));
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, currentRadius);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.arc(p.x, p.y, Math.max(0.1, p.size * p.life), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [profile, paletteKey, decay, size]);

  // Scaled Event Handler for Canvas Mouse & Touch Coordinates
  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const palette = PALETTES[paletteKey].colors;
    const color = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < 3; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3,
        vy: profile === 'fire' ? -Math.random() * 3 - 1 : (Math.random() - 0.5) * 3,
        life: 1.0,
        size,
        color,
      });
    }
  };

  const clearTrail = () => {
    particlesRef.current = [];
  };

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Fluid Cursor Trail Generator</h3>
            <p className="text-xs text-slate-400">Custom particle decay, smoke diffusion, and glow spectrums</p>
          </div>
        </div>
        <button
          onClick={clearTrail}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Canvas</span>
        </button>
      </div>

      {/* Main Canvas Area */}
      <div ref={containerRef} className="relative flex-1 min-h-[380px] bg-slate-950 overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onTouchMove={handlePointerMove}
          className="w-full h-full block"
        />
      </div>

      {/* Control Panel */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Profile */}
        <div className="flex flex-col gap-2">
          <label className="text-slate-400 font-medium">Trail Profile</label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
            {['sparkle', 'smoke', 'fire'].map((p) => (
              <button
                key={p}
                onClick={() => setProfile(p)}
                className={`py-1 capitalize text-center rounded font-semibold transition ${profile === p ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Palette */}
        <div className="flex flex-col gap-2">
          <label className="text-slate-400 font-medium">Color Palette</label>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
            {Object.keys(PALETTES).map((key) => (
              <button
                key={key}
                onClick={() => setPaletteKey(key)}
                className={`py-1 text-center rounded font-semibold text-[11px] transition ${paletteKey === key ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {PALETTES[key].name}
              </button>
            ))}
          </div>
        </div>

        {/* Decay */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Particle Decay Speed</span>
            <span className="text-purple-400 font-mono">{decay.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0.01"
            max="0.08"
            step="0.005"
            value={decay}
            onChange={(e) => setDecay(Number(e.target.value))}
            className="w-full accent-purple-500 bg-slate-800 rounded-lg h-2"
          />
        </div>

        {/* Size */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Particle Size</span>
            <span className="text-cyan-400 font-mono">{size}px</span>
          </div>
          <input
            type="range"
            min="4"
            max="30"
            step="2"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
