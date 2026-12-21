import React, { useState, useEffect, useRef } from 'react';
import { Layers, RotateCcw, Trophy, Play } from 'lucide-react';

export default function TowerStackGame({ className = '' }) {
  const [stack, setStack] = useState([
    { id: 0, width: 200, x: 0, color: 'hsl(200, 80%, 55%)' }
  ]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('tower_stack_highscore') || 0);
    } catch {
      return 0;
    }
  });
  const [isGameOver, setIsGameOver] = useState(false);

  const canvasRef = useRef(null);
  const currentXRef = useRef(0);
  const directionRef = useRef(1);
  const reqRef = useRef(null);

  const topBlock = stack[stack.length - 1];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const loop = () => {
      if (!isGameOver) {
        currentXRef.current += directionRef.current * (2.5 + Math.min(3, score * 0.1));
        if (currentXRef.current > 140) directionRef.current = -1;
        if (currentXRef.current < -140) directionRef.current = 1;
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const blockHeight = 28;
      const blockGap = 2;
      const visibleStack = stack.slice(-12);

      // Render stacked blocks
      visibleStack.forEach((block, idx) => {
        const y = canvas.height - 34 - idx * (blockHeight + blockGap);
        const x = centerX + block.x - block.width / 2;
        ctx.fillStyle = block.color;
        ctx.fillRect(x, y, block.width, blockHeight);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, block.width, blockHeight);
      });

      // Render horizontal moving top block if playing
      if (!isGameOver) {
        const topY = 32;
        const currentBlockWidth = topBlock.width;
        const x = centerX + currentXRef.current - currentBlockWidth / 2;
        const hue = (stack.length * 20) % 360;
        ctx.fillStyle = `hsl(${hue}, 85%, 60%)`;
        ctx.fillRect(x, topY, currentBlockWidth, blockHeight);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, topY, currentBlockWidth, blockHeight);
      }

      reqRef.current = requestAnimationFrame(loop);
    };

    reqRef.current = requestAnimationFrame(loop);
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [isGameOver, stack, score, topBlock]);

  const dropBlock = () => {
    if (isGameOver) return;

    const currentX = currentXRef.current;
    const prevBlock = topBlock;
    const prevLeft = prevBlock.x - prevBlock.width / 2;
    const prevRight = prevBlock.x + prevBlock.width / 2;

    const currLeft = currentX - prevBlock.width / 2;
    const currRight = currentX + prevBlock.width / 2;

    const overlapLeft = Math.max(prevLeft, currLeft);
    const overlapRight = Math.min(prevRight, currRight);
    const overlap = overlapRight - overlapLeft;

    if (overlap <= 0) {
      setIsGameOver(true);
      if (score > highScore) {
        setHighScore(score);
        try {
          localStorage.setItem('tower_stack_highscore', String(score));
        } catch (e) {
          console.error(e);
        }
      }
      return;
    }

    const newX = (overlapLeft + overlapRight) / 2;
    const hue = (stack.length * 20) % 360;
    const newBlock = {
      id: stack.length,
      width: overlap,
      x: newX,
      color: `hsl(${hue}, 85%, 60%)`
    };

    setStack(prev => [...prev, newBlock]);
    setScore(s => s + 1);
    currentXRef.current = 0;
  };

  const restartGame = () => {
    setStack([{ id: 0, width: 200, x: 0, color: 'hsl(200, 80%, 55%)' }]);
    currentXRef.current = 0;
    setScore(0);
    setIsGameOver(false);
  };

  return (
    <div className={`relative w-full min-w-0 bg-slate-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-2xl flex flex-col items-center gap-4 touch-pan-y ${className}`}>
      <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold">Tower Block Stacker</h2>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs">
          <div>Height: <span className="text-yellow-400 font-bold">{score}</span></div>
          <div>Best: <span className="text-amber-400 font-bold">{highScore}</span></div>
        </div>
      </div>

      <div
        onClick={dropBlock}
        className="relative w-full max-w-[320px] aspect-[8/9] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer select-none"
      >
        <canvas
          ref={canvasRef}
          width={320}
          height={360}
          className="block w-full h-full"
        />

        {isGameOver && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6 text-center z-20">
            <h3 className="text-xl font-bold text-rose-400">TOWER COLLAPSED!</h3>
            <p className="text-xs text-slate-400 font-mono">Final Height: {score}</p>
            <button
              onClick={(e) => { e.stopPropagation(); restartGame(); }}
              className="min-h-[44px] px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Rebuild Tower
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
