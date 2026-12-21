import React, { useRef, useState } from 'react';
import { Layers, Sparkles, Cpu, Flame, RotateCcw } from 'lucide-react';

const CARDS = [
  {
    id: 'cyber-knight',
    title: 'Cyber Knight Genesis',
    subtitle: 'Ultra-Rare Holographic Pass',
    badge: 'LEGENDARY #088',
    gradient: 'from-cyan-500 via-indigo-600 to-purple-700',
    icon: Cpu,
  },
  {
    id: 'solar-syndicate',
    title: 'Solar Syndicate Gold',
    subtitle: 'Founder Vault Access Key',
    badge: 'VIP EXECUTIVE',
    gradient: 'from-amber-400 via-orange-500 to-rose-600',
    icon: Flame,
  },
];

export default function TiltCardStudio({ className = '' }) {
  const cardRef = useRef(null);

  const [maxTilt, setMaxTilt] = useState(25);
  const [perspective, setPerspective] = useState(1000);
  const [enableShimmer, setEnableShimmer] = useState(true);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovered: false });

  const handlePointerMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const normX = (x - cx) / cx;
    const normY = (y - cy) / cy;

    setTilt({
      rotateX: -normY * maxTilt,
      rotateY: normX * maxTilt,
      glareX: Math.min(100, Math.max(0, (x / rect.width) * 100)),
      glareY: Math.min(100, Math.max(0, (y / rect.height) * 100)),
      isHovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovered: false });
  };

  const card = CARDS[activeCardIdx];
  const IconComp = card.icon;

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">3D Holographic Parallax Tilt Cards</h3>
            <p className="text-xs text-slate-400">Multi-layer depth `translateZ` & specular glare angle tracking</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {CARDS.map((c, idx) => (
            <button
              key={c.id}
              onClick={() => setActiveCardIdx(idx)}
              className={`px-3 py-1 text-xs rounded-lg border transition ${activeCardIdx === idx ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
            >
              {c.title.split(' ')[0]}
            </button>
          ))}
          <button
            onClick={() => setEnableShimmer(!enableShimmer)}
            className={`min-h-[40px] px-3 py-1 text-xs rounded-lg border transition cursor-pointer ${enableShimmer ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
          >
            Foil Shimmer: {enableShimmer ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => { setMaxTilt(25); setPerspective(1000); setEnableShimmer(true); setActiveCardIdx(0); handlePointerLeave(); }}
            aria-label="Reset Tilt Studio"
            className="min-w-[40px] min-h-[40px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Card Stage */}
      <div
        style={{ perspective: `${perspective}px` }}
        className="p-4 sm:p-10 bg-slate-950 flex items-center justify-center min-h-[340px] sm:min-h-[420px]"
      >
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerLeave}
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transformStyle: 'preserve-3d',
            transition: tilt.isHovered ? 'none' : 'transform 0.5s ease-out',
          }}
          className="relative w-full max-w-[320px] h-80 sm:h-96 rounded-3xl p-6 border border-white/20 bg-slate-900/90 shadow-2xl flex flex-col justify-between overflow-hidden cursor-pointer select-none"
        >
          {/* Holographic Foil Shimmer Overlay */}
          {enableShimmer && (
            <div
              style={{
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.45) 0%, rgba(255,0,128,0.25) 25%, rgba(0,240,255,0.2) 50%, transparent 80%)`,
                opacity: tilt.isHovered ? 0.9 : 0.2,
              }}
              className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-30"
            />
          )}

          {/* Background Gradient Layer */}
          <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-20`} />

          {/* Card Content Top Layer (translateZ 30px) */}
          <div style={{ transform: 'translateZ(30px)' }} className="relative z-10 flex justify-between items-start">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-white/10 text-white border border-white/20 backdrop-blur-md">
              {card.badge}
            </span>
            <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
          </div>

          {/* Middle Icon Artwork Layer (translateZ 60px) */}
          <div style={{ transform: 'translateZ(60px)' }} className="relative z-10 flex justify-center py-6">
            <div className="p-6 rounded-3xl bg-white/10 border border-white/30 backdrop-blur-xl shadow-2xl text-white">
              <IconComp className="w-16 h-16" />
            </div>
          </div>

          {/* Bottom Info Layer (translateZ 40px) */}
          <div style={{ transform: 'translateZ(40px)' }} className="relative z-10 flex flex-col gap-1">
            <h4 className="text-lg font-bold text-white tracking-wide">{card.title}</h4>
            <p className="text-xs text-slate-300 font-medium">{card.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Max Tilt Angle</span>
            <span className="text-indigo-400 font-mono font-bold">{maxTilt}°</span>
          </div>
          <input
            type="range"
            min="10"
            max="45"
            step="1"
            value={maxTilt}
            onChange={(e) => setMaxTilt(Number(e.target.value))}
            className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Perspective Distance</span>
            <span className="text-cyan-400 font-mono font-bold">{perspective}px</span>
          </div>
          <input
            type="range"
            min="500"
            max="2000"
            step="50"
            value={perspective}
            onChange={(e) => setPerspective(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
