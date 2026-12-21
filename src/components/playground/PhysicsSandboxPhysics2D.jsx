import React, { useState, useEffect, useRef } from 'react';
import { Atom, RotateCcw, Plus, Sparkles } from 'lucide-react';

export default function PhysicsSandboxPhysics2D({ className = '' }) {
  const [gravity, setGravity] = useState(9.8);
  const [restitution, setRestitution] = useState(0.8);
  const [friction, setFriction] = useState(0.01);
  const [ballCount, setBallCount] = useState(6);

  const canvasRef = useRef(null);
  const ballsRef = useRef([]);
  const draggedBallRef = useRef(null);
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const currentDragPosRef = useRef({ x: 0, y: 0 });

  const spawnBalls = (count = 6) => {
    const balls = [];
    const colors = ['#EF4444', '#3B82F6', '#10B981', '#FACC15', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];
    for (let i = 0; i < count; i++) {
      balls.push({
        id: Math.random(),
        x: 50 + Math.random() * 300,
        y: 40 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 4,
        radius: 12 + Math.random() * 8,
        color: colors[i % colors.length]
      });
    }
    ballsRef.current = balls;
    setBallCount(balls.length);
  };

  const addBall = () => {
    const colors = ['#EF4444', '#3B82F6', '#10B981', '#FACC15', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];
    const newBall = {
      id: Math.random(),
      x: 100 + Math.random() * 200,
      y: 50,
      vx: (Math.random() - 0.5) * 10,
      vy: Math.random() * 4,
      radius: 12 + Math.random() * 8,
      color: colors[ballsRef.current.length % colors.length]
    };
    ballsRef.current.push(newBall);
    setBallCount(ballsRef.current.length);
  };

  useEffect(() => {
    spawnBalls(6);
  }, []);

  const handlePointerDown = (e) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const mx = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const my = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);

    // Check if clicked inside any ball
    const clickedBall = ballsRef.current.find(b => Math.hypot(b.x - mx, b.y - my) <= b.radius + 6);
    if (clickedBall) {
      draggedBallRef.current = clickedBall;
      dragStartPosRef.current = { x: mx, y: my };
      currentDragPosRef.current = { x: mx, y: my };
    }
  };

  const handlePointerMove = (e) => {
    if (!draggedBallRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const mx = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const my = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    currentDragPosRef.current = { x: mx, y: my };
    draggedBallRef.current.x = mx;
    draggedBallRef.current.y = my;
    draggedBallRef.current.vx = 0;
    draggedBallRef.current.vy = 0;
  };

  const handlePointerUp = () => {
    if (draggedBallRef.current) {
      const dx = currentDragPosRef.current.x - dragStartPosRef.current.x;
      const dy = currentDragPosRef.current.y - dragStartPosRef.current.y;
      draggedBallRef.current.vx = dx * 0.2;
      draggedBallRef.current.vy = dy * 0.2;
      draggedBallRef.current = null;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;

    const loop = () => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const balls = ballsRef.current;

      balls.forEach((ball, idx) => {
        if (ball === draggedBallRef.current) return;

        // Apply Gravity & Friction
        ball.vy += (gravity * 0.05);
        ball.vx *= (1 - friction);
        ball.vy *= (1 - friction);

        // Integrate Position
        ball.x += ball.vx;
        ball.y += ball.vy;

        // Bottom Wall Collision
        if (ball.y + ball.radius > canvas.height) {
          ball.y = canvas.height - ball.radius;
          ball.vy = -ball.vy * restitution;
        }

        // Top Wall Collision
        if (ball.y - ball.radius < 0) {
          ball.y = ball.radius;
          ball.vy = -ball.vy * restitution;
        }

        // Left / Right Walls
        if (ball.x - ball.radius < 0) {
          ball.x = ball.radius;
          ball.vx = -ball.vx * restitution;
        }
        if (ball.x + ball.radius > canvas.width) {
          ball.x = canvas.width - ball.radius;
          ball.vx = -ball.vx * restitution;
        }

        // Simple Ball-to-Ball Collision Resolution
        for (let j = idx + 1; j < balls.length; j++) {
          const b2 = balls[j];
          if (b2 === draggedBallRef.current) continue;
          const dx = b2.x - ball.x;
          const dy = b2.y - ball.y;
          const dist = Math.hypot(dx, dy);
          const minDist = ball.radius + b2.radius;

          if (dist < minDist && dist > 0) {
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            // Separate balls
            ball.x -= nx * overlap * 0.5;
            ball.y -= ny * overlap * 0.5;
            b2.x += nx * overlap * 0.5;
            b2.y += ny * overlap * 0.5;

            // Elastic bounce impulse
            const kx = ball.vx - b2.vx;
            const ky = ball.vy - b2.vy;
            const p = 2 * (nx * kx + ny * ky) / 2;

            ball.vx -= p * nx * restitution;
            ball.vy -= p * ny * restitution;
            b2.vx += p * nx * restitution;
            b2.vy += p * ny * restitution;
          }
        }
      });

      // Render Balls & Aim Line if dragging
      balls.forEach(ball => {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = ball.color;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      if (draggedBallRef.current) {
        ctx.beginPath();
        ctx.moveTo(dragStartPosRef.current.x, dragStartPosRef.current.y);
        ctx.lineTo(currentDragPosRef.current.x, currentDragPosRef.current.y);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gravity, restitution, friction]);

  const applyPreset = (preset) => {
    if (preset === 'space') {
      setGravity(0); setRestitution(0.9); setFriction(0.001);
    } else if (preset === 'moon') {
      setGravity(1.6); setRestitution(0.85); setFriction(0.005);
    } else if (preset === 'earth') {
      setGravity(9.8); setRestitution(0.8); setFriction(0.01);
    } else if (preset === 'bouncy') {
      setGravity(9.8); setRestitution(0.98); setFriction(0.001);
    }
  };

  return (
    <div className={`relative w-full bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl flex flex-col gap-6 ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Atom className="w-5 h-5 text-purple-400" />
          <h2 className="text-base font-bold">2D Physics Sandbox</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={addBall} className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Ball
          </button>
          <button onClick={() => spawnBalls(6)} className="px-3 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl overflow-hidden border border-slate-800 touch-none">
          <canvas
            ref={canvasRef}
            width={460}
            height={300}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="bg-slate-950 block w-full cursor-grab active:cursor-grabbing"
          />
        </div>

        {/* Physics Control Sliders & Presets */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col gap-4 text-xs font-mono">
          <div>
            <span className="text-slate-400 font-sans text-[11px] font-bold block mb-2">PHYSICS PRESETS</span>
            <div className="grid grid-cols-2 gap-1.5 font-sans text-[11px]">
              <button onClick={() => applyPreset('earth')} className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left cursor-pointer">🌍 Earth</button>
              <button onClick={() => applyPreset('moon')} className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left cursor-pointer">🌕 Moon</button>
              <button onClick={() => applyPreset('space')} className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left cursor-pointer">🚀 Zero-G</button>
              <button onClick={() => applyPreset('bouncy')} className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left cursor-pointer">⚽ Super Bouncy</button>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">Gravity:</span>
              <span className="text-purple-400 font-bold">{gravity} m/s²</span>
            </div>
            <input type="range" min="0" max="25" step="0.5" value={gravity} onChange={e => setGravity(Number(e.target.value))} className="w-full accent-purple-400 cursor-pointer" />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">Restitution (Bounce):</span>
              <span className="text-yellow-400 font-bold">{restitution}</span>
            </div>
            <input type="range" min="0.1" max="0.98" step="0.02" value={restitution} onChange={e => setRestitution(Number(e.target.value))} className="w-full accent-yellow-400 cursor-pointer" />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">Friction:</span>
              <span className="text-cyan-400 font-bold">{friction}</span>
            </div>
            <input type="range" min="0" max="0.05" step="0.005" value={friction} onChange={e => setFriction(Number(e.target.value))} className="w-full accent-cyan-400 cursor-pointer" />
          </div>
        </div>
      </div>
    </div>
  );
}
