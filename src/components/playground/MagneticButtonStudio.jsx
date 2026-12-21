import React, { useRef, useState, useEffect } from 'react';
import { Magnet, Sparkles, Send, Flame, MousePointer, Eye } from 'lucide-react';

function MagneticButton({ pointerPosRef, pullStrength, proximityRadius, showDebug, onBurst, className, children }) {
  const buttonRef = useRef(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let animationFrameId;

    const updatePosition = () => {
      if (!buttonRef.current) {
        animationFrameId = requestAnimationFrame(updatePosition);
        return;
      }

      const { clientX, clientY } = pointerPosRef.current;

      if (clientX >= 0 && clientY >= 0) {
        const rect = buttonRef.current.getBoundingClientRect();
        const currentX = offsetRef.current.x;
        const currentY = offsetRef.current.y;
        const cx = rect.left + rect.width / 2 - currentX;
        const cy = rect.top + rect.height / 2 - currentY;

        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < proximityRadius) {
          const factor = (1 - dist / proximityRadius) * pullStrength;
          const targetX = dx * factor;
          const targetY = dy * factor;

          if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
            offsetRef.current = { x: targetX, y: targetY };
            buttonRef.current.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
            buttonRef.current.style.transition = 'transform 0.1s ease-out';
          }
        } else if (currentX !== 0 || currentY !== 0) {
          offsetRef.current = { x: 0, y: 0 };
          buttonRef.current.style.transform = 'translate3d(0px, 0px, 0)';
          buttonRef.current.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        }
      } else if (offsetRef.current.x !== 0 || offsetRef.current.y !== 0) {
        offsetRef.current = { x: 0, y: 0 };
        buttonRef.current.style.transform = 'translate3d(0px, 0px, 0)';
        buttonRef.current.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      }

      animationFrameId = requestAnimationFrame(updatePosition);
    };

    animationFrameId = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(animationFrameId);
  }, [pointerPosRef, pullStrength, proximityRadius]);

  const handleClick = (e) => {
    if (!buttonRef.current) return;
    const stage = buttonRef.current.closest('[data-magnetic-stage="true"]');
    if (!stage) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const clickX = rect.left + rect.width / 2 - stageRect.left;
    const clickY = rect.top + rect.height / 2 - stageRect.top;
    if (onBurst) onBurst(clickX, clickY);
  };

  return (
    <div className="relative flex items-center justify-center p-2">
      {/* Debug Proximity Ring */}
      {showDebug && (
        <div
          style={{ width: proximityRadius * 2, height: proximityRadius * 2 }}
          className="absolute rounded-full border border-pink-500/20 pointer-events-none animate-pulse"
        />
      )}

      <button
        ref={buttonRef}
        onClick={handleClick}
        className={className}
      >
        {children}
      </button>
    </div>
  );
}

export default function MagneticButtonStudio({ className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [pullStrength, setPullStrength] = useState(0.45);
  const [proximityRadius, setProximityRadius] = useState(160);
  const [showDebugRadius, setShowDebugRadius] = useState(true);
  const [enableBurst] = useState(true);

  const pointerPosRef = useRef({ x: -1000, y: -1000, clientX: -1000, clientY: -1000 });
  const particlesRef = useRef([]);

  // Resize canvas overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const handleResize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Particle Burst Spawner
  const spawnBurst = (x, y, color = '#00F0FF') => {
    if (!enableBurst) return;
    const newParticles = [];
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      newParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: Math.random() * 0.03 + 0.02,
        size: Math.random() * 4 + 2,
        color,
      });
    }
    particlesRef.current.push(...newParticles);
  };

  // Canvas Particle Loop with RAF Cleanup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.1, p.size * p.life), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Scaled Event Handler for Mouse & Touch
  const handlePointerMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    pointerPosRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      clientX,
      clientY,
    };
  };

  const handlePointerLeave = () => {
    pointerPosRef.current = {
      x: -1000,
      y: -1000,
      clientX: -1000,
      clientY: -1000,
    };
  };

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-400">
            <Magnet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Magnetic Button Studio</h3>
            <p className="text-xs text-slate-400">Cursor attraction physics & tactile click particle bursts</p>
          </div>
        </div>
        <button
          onClick={() => setShowDebugRadius(!showDebugRadius)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition ${showDebugRadius ? 'bg-pink-500/20 text-pink-300 border-pink-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Debug Radius: {showDebugRadius ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Main Interactive Stage */}
      <div
        ref={containerRef}
        data-magnetic-stage="true"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerLeave}
        className="relative flex-1 min-h-[380px] bg-slate-950 p-8 flex items-center justify-center overflow-hidden"
      >
        {/* Canvas Overlay for Particle Burst */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        />

        {/* Buttons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 z-10 max-w-xl w-full">
          <MagneticButton
            pointerPosRef={pointerPosRef}
            pullStrength={pullStrength}
            proximityRadius={proximityRadius}
            showDebug={showDebugRadius}
            onBurst={(x, y) => spawnBurst(x, y, '#00F0FF')}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Cyber Pill CTA</span>
          </MagneticButton>

          <MagneticButton
            pointerPosRef={pointerPosRef}
            pullStrength={pullStrength}
            proximityRadius={proximityRadius}
            showDebug={showDebugRadius}
            onBurst={(x, y) => spawnBurst(x, y, '#FF007F')}
            className="bg-slate-900 border border-pink-500/40 text-pink-300 hover:bg-pink-950 px-6 py-3.5 rounded-2xl shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span>Glassmorphic Neon</span>
          </MagneticButton>

          <MagneticButton
            pointerPosRef={pointerPosRef}
            pullStrength={pullStrength}
            proximityRadius={proximityRadius}
            showDebug={showDebugRadius}
            onBurst={(x, y) => spawnBurst(x, y, '#FF9900')}
            className="bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all"
          >
            <Flame className="w-4 h-4" />
            <span>Solar Flame</span>
          </MagneticButton>

          <MagneticButton
            pointerPosRef={pointerPosRef}
            pullStrength={pullStrength}
            proximityRadius={proximityRadius}
            showDebug={showDebugRadius}
            onBurst={(x, y) => spawnBurst(x, y, '#00FF66')}
            className="bg-emerald-950 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900 px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-colors"
          >
            <MousePointer className="w-4 h-4 text-emerald-400" />
            <span>Emerald Trigger</span>
          </MagneticButton>
        </div>
      </div>

      {/* Control Sliders */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Magnetic Pull Strength</span>
            <span className="text-pink-400 font-mono font-bold">{(pullStrength * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={pullStrength}
            onChange={(e) => setPullStrength(Number(e.target.value))}
            className="w-full accent-pink-500 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Proximity Activation Radius</span>
            <span className="text-cyan-400 font-mono font-bold">{proximityRadius}px</span>
          </div>
          <input
            type="range"
            min="80"
            max="280"
            step="10"
            value={proximityRadius}
            onChange={(e) => setProximityRadius(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
