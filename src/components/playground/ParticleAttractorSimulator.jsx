import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Pause, RotateCcw, Zap, Compass } from 'lucide-react';

const THEMES = {
  cyber: { name: 'Cyber Neon', colors: ['#00F0FF', '#7000FF', '#FF007F', '#00FF66'], bg: '#050B14' },
  fire: { name: 'Fire Glow', colors: ['#FF3300', '#FF9900', '#FFCC00', '#CC0000'], bg: '#140505' },
  matrix: { name: 'Matrix Emerald', colors: ['#00FF41', '#008F11', '#88FF88', '#00FF66'], bg: '#021204' },
  cosmos: { name: 'Deep Cosmos', colors: ['#9D00FF', '#4B0082', '#00D4FF', '#E0A6FF'], bg: '#0A0518' },
  gold: { name: 'Solar Gold', colors: ['#FFD700', '#FFA500', '#DAA520', '#FFF8DC'], bg: '#140F02' },
};

export default function ParticleAttractorSimulator({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  const [particleCount, setParticleCount] = useState(800);
  const [mode, setMode] = useState('attract'); // 'attract' | 'repulse'
  const [gravity, setGravity] = useState(1.8);
  const [friction, setFriction] = useState(0.96);
  const [themeKey, setThemeKey] = useState('cyber');
  const [showConnections, setShowConnections] = useState(false);
  const [connectionDist, setConnectionDist] = useState(60);
  const [isRunning, setIsRunning] = useState(true);

  const mouseRef = useRef({ x: -1000, y: -1000, isHovered: false });
  const particlesRef = useRef([]);

  // Initialize Particles
  const initParticles = useCallback((count, width, height, themeColors) => {
    const list = [];
    const w = width || 800;
    const h = height || 500;
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        radius: Math.random() * 2 + 1,
        color: themeColors[Math.floor(Math.random() * themeColors.length)],
        mass: Math.random() * 0.5 + 0.8,
      });
    }
    particlesRef.current = list;
  }, []);

  // Main Canvas Setup & Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = container.clientWidth || 800);
    let height = (canvas.height = Math.max(400, container.clientHeight || 450));

    initParticles(particleCount, width, height, THEMES[themeKey].colors);

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || 800;
      height = canvas.height = Math.max(400, container.clientHeight || 450);
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      if (isRunning) {
        // Clear background with translucent overlay for smooth trail effect
        ctx.fillStyle = THEMES[themeKey].bg + '40';
        ctx.fillRect(0, 0, width, height);

        const particles = particlesRef.current;
        const mouse = mouseRef.current;

        // Draw Mouse Target Visual Indicator
        if (mouse.isHovered) {
          ctx.beginPath();
          ctx.arc(mouse.x, mouse.y, mode === 'attract' ? 24 : 36, 0, Math.PI * 2);
          ctx.strokeStyle = mode === 'attract' ? 'rgba(0,240,255,0.4)' : 'rgba(255,50,80,0.4)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Particle Physics Update & Draw
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (mouse.isHovered) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const distSq = dx * dx + dy * dy + 225; // epsilon squared = 15^2
            const dist = Math.sqrt(distSq);

            const force = (gravity * 180 * p.mass) / distSq;
            const dir = mode === 'attract' ? 1 : -1;

            p.vx += (dx / dist) * force * dir;
            p.vy += (dy / dist) * force * dir;
          }

          p.vx *= friction;
          p.vy *= friction;

          // Speed limit
          const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          const maxSpeed = 12;
          if (speed > maxSpeed) {
            p.vx = (p.vx / speed) * maxSpeed;
            p.vy = (p.vy / speed) * maxSpeed;
          }

          p.x += p.vx;
          p.y += p.vy;

          // Screen Bounds Bouncing
          if (p.x < 0) { p.x = 0; p.vx *= -0.8; }
          if (p.x > width) { p.x = width; p.vx *= -0.8; }
          if (p.y < 0) { p.y = 0; p.vy *= -0.8; }
          if (p.y > height) { p.y = height; p.vy *= -0.8; }

          // Render Particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          // Inter-particle Connection Lines
          if (showConnections) {
            for (let j = i + 1; j < particles.length; j++) {
              const p2 = particles[j];
              const cdx = p2.x - p.x;
              const cdy = p2.y - p.y;
              const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

              if (cdist < connectionDist) {
                const alpha = (1 - cdist / connectionDist) * 0.35;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
              }
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [particleCount, mode, gravity, friction, themeKey, showConnections, connectionDist, isRunning, initParticles]);

  // Scaled Event Handler for Mouse & Touch
  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    mouseRef.current = {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
      isHovered: true,
    };
  };

  const handlePointerLeave = () => {
    mouseRef.current.isHovered = false;
  };

  return (
    <div className={`flex flex-col w-full h-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white tracking-wide">Particle Attractor Simulator</h3>
            <p className="text-xs text-slate-400">Real-time gravitational n-body particle field dynamics</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isRunning ? 'Pause' : 'Resume'}</span>
          </button>
          <button
            onClick={() => {
              const canvas = canvasRef.current;
              if (canvas) initParticles(particleCount, canvas.width, canvas.height, THEMES[themeKey].colors);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div ref={containerRef} className="relative flex-1 min-h-[380px] bg-slate-950 overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerLeave}
          className="w-full h-full block"
        />

        {/* Live HUD Badge */}
        <div className="absolute top-4 left-4 pointer-events-none flex flex-col gap-1 px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300 backdrop-blur-md">
          <div>Mode: <span className={mode === 'attract' ? 'text-cyan-400 font-bold' : 'text-rose-400 font-bold'}>{mode.toUpperCase()}</span></div>
          <div>Particles: <span className="text-emerald-400 font-bold">{particleCount}</span></div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Mode Selector */}
        <div className="flex flex-col gap-2">
          <label className="text-slate-400 font-medium">Force Mode</label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
            <button
              onClick={() => setMode('attract')}
              className={`py-1 rounded font-semibold transition ${mode === 'attract' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Attract
            </button>
            <button
              onClick={() => setMode('repulse')}
              className={`py-1 rounded font-semibold transition ${mode === 'repulse' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Repulse
            </button>
          </div>
        </div>

        {/* Particle Count & Theme Selector */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-400">
            <span>Particles: {particleCount}</span>
          </div>
          <input
            type="range"
            min="200"
            max="2000"
            step="100"
            value={particleCount}
            onChange={(e) => setParticleCount(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
          <div className="flex items-center justify-between gap-1 mt-1">
            {Object.keys(THEMES).map((key) => (
              <button
                key={key}
                onClick={() => setThemeKey(key)}
                className={`px-2 py-0.5 text-[10px] rounded border capitalize transition ${themeKey === key ? 'border-cyan-400 bg-cyan-950 text-cyan-300' : 'border-slate-800 text-slate-400'}`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Gravity & Friction Sliders */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-400">
            <span>Gravity: {gravity.toFixed(1)}</span>
            <span>Friction: {friction.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="4.0"
            step="0.1"
            value={gravity}
            onChange={(e) => setGravity(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-1.5"
          />
          <input
            type="range"
            min="0.90"
            max="0.99"
            step="0.01"
            value={friction}
            onChange={(e) => setFriction(Number(e.target.value))}
            className="w-full accent-emerald-400 bg-slate-800 rounded-lg h-1.5"
          />
        </div>

        {/* Mesh Lines Toggle */}
        <div className="flex flex-col justify-between gap-2">
          <label className="text-slate-400 font-medium">Inter-Particle Constellation</label>
          <button
            onClick={() => setShowConnections(!showConnections)}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border font-medium transition ${showConnections ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
          >
            <Compass className="w-4 h-4" />
            <span>{showConnections ? 'Connections: ON' : 'Connections: OFF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
