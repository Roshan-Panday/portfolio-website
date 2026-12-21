import React, { useState, useEffect, useRef } from 'react';
import { Gamepad2, Shield, RotateCcw, Trophy, Play } from 'lucide-react';

export default function RetroSpaceDodger({ className = '' }) {
  const [gameState, setGameState] = useState('menu'); // menu, playing, gameover
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('space_dodger_highscore') || 0);
    } catch {
      return 0;
    }
  });
  const [shield, setShield] = useState(100);

  const canvasRef = useRef(null);

  // Game Engine State Refs
  const playerRef = useRef({ x: 240, y: 300, vx: 0, vy: 0, radius: 14 });
  const keysRef = useRef({});
  const asteroidsRef = useRef([]);
  const particlesRef = useRef([]);
  const gameLoopStateRef = useRef({ lastSpawn: 0, score: 0, shield: 100 });

  const scoreRef = useRef(0);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    scoreRef.current = 0;
    setShield(100);
    playerRef.current = { x: 240, y: 300, vx: 0, vy: 0, radius: 14 };
    asteroidsRef.current = [];
    particlesRef.current = [];
    gameLoopStateRef.current = { lastSpawn: performance.now(), score: 0, shield: 100 };
  };

  useEffect(() => {
    const handleKeyDown = (e) => { keysRef.current[e.code] = true; };
    const handleKeyUp = (e) => { keysRef.current[e.code] = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (gameState !== 'playing' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const touchX = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const touchY = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    playerRef.current.x = Math.max(14, Math.min(canvasRef.current.width - 14, touchX));
    playerRef.current.y = Math.max(14, Math.min(canvasRef.current.height - 14, touchY));
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;

    const loop = (time) => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Starfield background
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 30; i++) {
        const sx = (Math.sin(i * 99 + time * 0.001) * 0.5 + 0.5) * canvas.width;
        const sy = (time * 0.05 + i * 40) % canvas.height;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Handle Player Keyboard Input
      const player = playerRef.current;
      const speed = 5.0;
      if (keysRef.current['KeyA'] || keysRef.current['ArrowLeft']) player.x -= speed;
      if (keysRef.current['KeyD'] || keysRef.current['ArrowRight']) player.x += speed;
      if (keysRef.current['KeyW'] || keysRef.current['ArrowUp']) player.y -= speed;
      if (keysRef.current['KeyS'] || keysRef.current['ArrowDown']) player.y += speed;

      // Bound Player
      player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
      player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

      // Draw Player Ship
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.fillStyle = '#00d4ff';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(-12, 12);
      ctx.lineTo(0, 6);
      ctx.lineTo(12, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Spawn Asteroids
      if (time - gameLoopStateRef.current.lastSpawn > Math.max(300, 600 - Math.floor(gameLoopStateRef.current.score / 50) * 20)) {
        asteroidsRef.current.push({
          x: Math.random() * canvas.width,
          y: -20,
          vy: 2 + Math.random() * 3 + Math.min(4, gameLoopStateRef.current.score / 200),
          radius: 12 + Math.random() * 16,
          rotation: 0,
          vrot: (Math.random() - 0.5) * 0.05
        });
        gameLoopStateRef.current.lastSpawn = time;
      }

      // Update & Draw Asteroids
      for (let idx = asteroidsRef.current.length - 1; idx >= 0; idx--) {
        const ast = asteroidsRef.current[idx];
        ast.y += ast.vy;
        ast.rotation += ast.vrot;

        ctx.save();
        ctx.translate(ast.x, ast.y);
        ctx.rotate(ast.rotation);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, ast.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Remove off-screen asteroids
        if (ast.y > canvas.height + 30) {
          asteroidsRef.current.splice(idx, 1);
          continue;
        }

        // Collision Check with Player
        const dist = Math.hypot(ast.x - player.x, ast.y - player.y);
        if (dist < ast.radius + player.radius) {
          // Explosion particles
          for (let p = 0; p < 12; p++) {
            particlesRef.current.push({
              x: ast.x, y: ast.y,
              vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6,
              life: 1
            });
          }

          asteroidsRef.current.splice(idx, 1);
          gameLoopStateRef.current.shield -= 25;
          const remainingShield = Math.max(0, gameLoopStateRef.current.shield);
          setShield(remainingShield);

          if (remainingShield <= 0) {
            setGameState('gameover');
            const finalScore = Math.floor(gameLoopStateRef.current.score / 10);
            if (finalScore > highScore) {
              setHighScore(finalScore);
              try {
                localStorage.setItem('space_dodger_highscore', String(finalScore));
              } catch (e) {
                console.error(e);
              }
            }
          }
        }
      }

      // Update Particles
      for (let pIdx = particlesRef.current.length - 1; pIdx >= 0; pIdx--) {
        const p = particlesRef.current[pIdx];
        p.x += p.vx; p.y += p.vy; p.life -= 0.04;
        ctx.fillStyle = `rgba(239, 68, 68, ${Math.max(0, p.life)})`;
        ctx.fillRect(p.x, p.y, 3, 3);
        if (p.life <= 0) particlesRef.current.splice(pIdx, 1);
      }

      // Increment Score
      gameLoopStateRef.current.score += 1;
      const newScore = Math.floor(gameLoopStateRef.current.score / 10);
      if (newScore !== scoreRef.current) {
        scoreRef.current = newScore;
        setScore(newScore);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, highScore]);

  return (
    <div className={`relative w-full bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl flex flex-col items-center gap-4 ${className}`}>
      <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold">Retro Space Dodger</h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-cyan-400">
            <Shield className="w-4 h-4" />
            <div className="w-20 bg-slate-900 border border-slate-800 h-3 rounded-full overflow-hidden">
              <div className="bg-cyan-400 h-full transition-all duration-150" style={{ width: `${Math.max(0, shield)}%` }} />
            </div>
          </div>
          <div>Score: <span className="text-yellow-400 font-bold">{score}</span></div>
          <div className="hidden sm:block">Best: <span className="text-amber-400 font-bold">{highScore}</span></div>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-slate-800 touch-none">
        <canvas
          ref={canvasRef}
          width={480}
          height={360}
          onPointerMove={handlePointerMove}
          className="bg-slate-950 block max-w-full"
        />

        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <Gamepad2 className="w-12 h-12 text-cyan-400 animate-pulse" />
            <h3 className="text-xl font-bold text-white">Asteroid Dodger 2D</h3>
            <p className="text-xs text-slate-400">Use WASD, Arrow keys or Drag mouse/touch to dodge asteroids!</p>
            <button onClick={startGame} className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer">
              <Play className="w-4 h-4 fill-current" /> Start Mission
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <h3 className="text-2xl font-black text-rose-500">MISSION FAILED</h3>
            <p className="text-xs text-slate-400 font-mono">Final Score: {score}</p>
            <button onClick={startGame} className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> Restart Mission
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
