import React, { useRef, useEffect, useState } from 'react';
import { Grid, Scissors, Pin, RotateCcw, Play, Pause } from 'lucide-react';

export default function ClothSimulation2D({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  const [gravity, setGravity] = useState(0.4);
  const [wind, setWind] = useState(0.2);
  const [tool, setTool] = useState('drag'); // 'drag' | 'tear'
  const [isRunning, setIsRunning] = useState(true);

  const mouseRef = useRef({ x: -1000, y: -1000, down: false });
  const clothRef = useRef({ points: [], constraints: [] });

  const COLS = 28;
  const ROWS = 18;
  const SPACING = 14;

  const initCloth = () => {
    const points = [];
    const constraints = [];

    const startX = 140;
    const startY = 40;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = {
          x: startX + c * SPACING,
          y: startY + r * SPACING,
          oldX: startX + c * SPACING,
          oldY: startY + r * SPACING,
          pinned: r === 0 && (c % 4 === 0 || c === COLS - 1),
        };
        points.push(p);

        if (c > 0) {
          constraints.push({ p1: points[r * COLS + c - 1], p2: p, dist: SPACING });
        }
        if (r > 0) {
          constraints.push({ p1: points[(r - 1) * COLS + c], p2: p, dist: SPACING });
        }
      }
    }
    clothRef.current = { points, constraints };
  };

  useEffect(() => {
    initCloth();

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

    const render = () => {
      if (isRunning) {
        ctx.clearRect(0, 0, width, height);

        const { points, constraints } = clothRef.current;
        const mouse = mouseRef.current;

        // Particle Verlet Integration Update
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          if (p.pinned) continue;

          const vx = (p.x - p.oldX) * 0.99 + wind;
          const vy = (p.y - p.oldY) * 0.99 + gravity;

          p.oldX = p.x;
          p.oldY = p.y;
          p.x += vx;
          p.y += vy;

          // Mouse Drag Interaction
          if (mouse.down && tool === 'drag') {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 45) {
              p.x += dx * 0.1;
              p.y += dy * 0.1;
            }
          }
        }

        // Mouse Tear Tool
        if (mouse.down && tool === 'tear') {
          for (let i = constraints.length - 1; i >= 0; i--) {
            const c = constraints[i];
            const midX = (c.p1.x + c.p2.x) / 2;
            const midY = (c.p1.y + c.p2.y) / 2;
            const dx = mouse.x - midX;
            const dy = mouse.y - midY;
            if (Math.sqrt(dx * dx + dy * dy) < 25) {
              constraints.splice(i, 1);
            }
          }
        }

        // Solve Distance Constraints (3 iterations)
        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < constraints.length; i++) {
            const c = constraints[i];
            const dx = c.p2.x - c.p1.x;
            const dy = c.p2.y - c.p1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const diff = (dist - c.dist) / dist;

            const offsetX = dx * 0.5 * diff;
            const offsetY = dy * 0.5 * diff;

            if (!c.p1.pinned) { c.p1.x += offsetX; c.p1.y += offsetY; }
            if (!c.p2.pinned) { c.p2.x -= offsetX; c.p2.y -= offsetY; }
          }
        }

        // Render Cloth Links
        ctx.beginPath();
        ctx.strokeStyle = '#00F0FF';
        ctx.lineWidth = 1;
        for (let i = 0; i < constraints.length; i++) {
          const c = constraints[i];
          ctx.moveTo(c.p1.x, c.p1.y);
          ctx.lineTo(c.p2.x, c.p2.y);
        }
        ctx.stroke();

        // Render Pinned Anchor Points
        ctx.fillStyle = '#FF007F';
        for (let i = 0; i < points.length; i++) {
          if (points[i].pinned) {
            ctx.beginPath();
            ctx.arc(points[i].x, points[i].y, 3.5, 0, Math.PI * 2);
            ctx.fill();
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
  }, [gravity, wind, tool, isRunning]);

  // Scaled Event Handlers for Responsive Canvas
  const updateMousePos = (e, isDown) => {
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
      down: isDown !== undefined ? isDown : mouseRef.current.down,
    };
  };

  const handlePointerDown = (e) => updateMousePos(e, true);
  const handlePointerUp = () => { mouseRef.current.down = false; };
  const handlePointerMove = (e) => updateMousePos(e);

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Grid className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Verlet Physics 2D Cloth Simulation</h3>
            <p className="text-xs text-slate-400">Tactile constraint mesh solver with tear tool & wind velocity</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
          </button>
          <button
            onClick={initCloth}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Cloth</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div ref={containerRef} className="relative flex-1 min-h-[380px] bg-slate-950 overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerMove={handlePointerMove}
          onTouchStart={handlePointerDown}
          onTouchEnd={handlePointerUp}
          onTouchMove={handlePointerMove}
          className="w-full h-full block"
        />
      </div>

      {/* Controls */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="flex flex-col gap-2">
          <label className="text-slate-400 font-medium">Interaction Tool Mode</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTool('drag')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded border transition ${tool === 'drag' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>Drag / Push</span>
            </button>
            <button
              onClick={() => setTool('tear')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded border transition ${tool === 'tear' ? 'bg-rose-500/20 text-rose-300 border-rose-500' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Tear / Cut</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Gravity Acceleration</span>
            <span className="text-cyan-400 font-mono font-bold">{gravity.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.2"
            step="0.05"
            value={gravity}
            onChange={(e) => setGravity(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Horizontal Wind Speed</span>
            <span className="text-indigo-400 font-mono font-bold">{wind.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="-1.0"
            max="1.0"
            step="0.05"
            value={wind}
            onChange={(e) => setWind(Number(e.target.value))}
            className="w-full accent-indigo-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
