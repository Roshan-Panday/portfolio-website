import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, RotateCcw, Trophy, Play, Pause, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400; // 400x400 logical canvas
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE; // 20px per cell

export const SnakeGameDemo = ({ isOpen, onClose }) => {
  const canvasRef = useRef(null);

  const [gameState, setGameState] = useState('IDLE'); // 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAMEOVER'
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isNewHigh, setIsNewHigh] = useState(false);

  // Snake engine refs for high-frequency game loop without re-render lags
  const snakeRef = useRef([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ]);
  const dirRef = useRef({ x: 1, y: 0 }); // Right
  const nextDirRef = useRef({ x: 1, y: 0 });
  const canTurnRef = useRef(true);
  const foodRef = useRef({ x: 15, y: 10 });
  const gameLoopRef = useRef(null);

  // Load high score from localStorage
  useEffect(() => {
    const savedHigh = localStorage.getItem('rp_snake_highscore');
    if (savedHigh) {
      setHighScore(parseInt(savedHigh, 10));
    }
  }, []);

  const spawnFood = () => {
    let newFood;
    while (true) {
      const fx = Math.floor(Math.random() * GRID_SIZE);
      const fy = Math.floor(Math.random() * GRID_SIZE);
      const onSnake = snakeRef.current.some(segment => segment.x === fx && segment.y === fy);
      if (!onSnake) {
        newFood = { x: fx, y: fy };
        break;
      }
    }
    foodRef.current = newFood;
  };

  const handleStartGame = () => {
    snakeRef.current = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    canTurnRef.current = true;
    setScore(0);
    setIsNewHigh(false);
    spawnFood();
    setGameState('PLAYING');
  };

  // Keyboard Event Listeners & Page Scroll Interception
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      const keysToPrevent = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
      if (keysToPrevent.includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'Spacebar') {
        if (gameState === 'GAMEOVER' || gameState === 'IDLE') {
          handleStartGame();
        } else if (gameState === 'PLAYING') {
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          setGameState('PLAYING');
        }
        return;
      }

      if (!canTurnRef.current) return;
      const cur = dirRef.current;

      if ((e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') && cur.y === 0) {
        nextDirRef.current = { x: 0, y: -1 };
        canTurnRef.current = false;
        if (gameState === 'IDLE') setGameState('PLAYING');
      } else if ((e.key === 'ArrowDown' || e.key.toLowerCase() === 's') && cur.y === 0) {
        nextDirRef.current = { x: 0, y: 1 };
        canTurnRef.current = false;
        if (gameState === 'IDLE') setGameState('PLAYING');
      } else if ((e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') && cur.x === 0) {
        nextDirRef.current = { x: -1, y: 0 };
        canTurnRef.current = false;
        if (gameState === 'IDLE') setGameState('PLAYING');
      } else if ((e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') && cur.x === 0) {
        nextDirRef.current = { x: 1, y: 0 };
        canTurnRef.current = false;
        if (gameState === 'IDLE') setGameState('PLAYING');
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, gameState]);

  // Main Canvas Game Engine Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      return;
    }

    // Dynamic speed scaling based on score
    const speedMs = Math.max(60, 130 - Math.floor(score / 30) * 8);

    const gameTick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Update direction and unlock turn for new tick
      dirRef.current = nextDirRef.current;
      canTurnRef.current = true;
      const head = { ...snakeRef.current[0] };
      head.x += dirRef.current.x;
      head.y += dirRef.current.y;

      // Wall collision check
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        handleGameOver();
        return;
      }

      // Self collision check
      if (snakeRef.current.some(s => s.x === head.x && s.y === head.y)) {
        handleGameOver();
        return;
      }

      // Move snake
      snakeRef.current.unshift(head);

      // Check food eaten
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore(prev => {
          const newScore = prev + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('rp_snake_highscore', newScore.toString());
            setIsNewHigh(true);
          }
          return newScore;
        });
        spawnFood();
      } else {
        snakeRef.current.pop();
      }

      // Draw frame
      drawCanvas(ctx);
    };

    gameLoopRef.current = setInterval(gameTick, speedMs);
    return () => clearInterval(gameLoopRef.current);
  }, [gameState, score, highScore]);

  // Initial draw when modal opens or state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) drawCanvas(ctx);
    }
  }, [gameState, isOpen]);

  const handleGameOver = () => {
    setGameState('GAMEOVER');
  };

  const drawCanvas = (ctx) => {
    // Clear canvas grid background
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw Food (Glowing Apple / Dot)
    const food = foodRef.current;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff006e';
    ctx.fillStyle = '#ff006e';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0; // reset shadow

    // Draw Snake
    snakeRef.current.forEach((seg, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? '#00d4ff' : `rgba(0, 212, 255, ${Math.max(0.4, 1 - i * 0.04)})`;
      ctx.shadowBlur = isHead ? 12 : 0;
      ctx.shadowColor = '#00d4ff';

      ctx.beginPath();
      ctx.roundRect(
        seg.x * CELL_SIZE + 1,
        seg.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2,
        isHead ? 6 : 4
      );
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  };

  // Mobile D-Pad press handler
  const handleDPadPress = (dir) => {
    if (!canTurnRef.current) return;
    const cur = dirRef.current;

    if (dir === 'UP' && cur.y === 0) {
      nextDirRef.current = { x: 0, y: -1 };
      canTurnRef.current = false;
    } else if (dir === 'DOWN' && cur.y === 0) {
      nextDirRef.current = { x: 0, y: 1 };
      canTurnRef.current = false;
    } else if (dir === 'LEFT' && cur.x === 0) {
      nextDirRef.current = { x: -1, y: 0 };
      canTurnRef.current = false;
    } else if (dir === 'RIGHT' && cur.x === 0) {
      nextDirRef.current = { x: 1, y: 0 };
      canTurnRef.current = false;
    }

    if (gameState === 'IDLE') setGameState('PLAYING');
  };

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Classic Snake Arcade"
      subtitle="HTML5 Canvas 2D matrix with keyboard WASD controls & speed scaling"
      icon={Gamepad2}
      badge="ARCADE GAME"
      maxWidth="max-w-4xl"
    >
      <div className="flex flex-col items-center space-y-6">
        {/* Score Header Bar */}
        <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <span>Score:</span>
            <span className="text-xl text-white font-black">{score}</span>
          </div>

          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <Trophy className="w-4 h-4" />
            <span>High Score:</span>
            <span className="text-xl text-white font-black">{highScore}</span>
          </div>

          <div className="flex items-center gap-2">
            {gameState === 'PLAYING' ? (
              <button
                onClick={() => setGameState('PAUSED')}
                className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-semibold flex items-center gap-1"
              >
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
            ) : gameState === 'PAUSED' ? (
              <button
                onClick={() => setGameState('PLAYING')}
                className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-semibold flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5" /> Resume
              </button>
            ) : null}
          </div>
        </div>

        {/* Canvas Display Stage Container */}
        <div className="relative rounded-3xl border-2 border-white/15 p-2 bg-black shadow-2xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="w-full max-w-[360px] md:max-w-[400px] aspect-square rounded-2xl block"
          />

          {/* Overlays inside canvas container */}
          {gameState === 'IDLE' && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
              <Gamepad2 className="w-16 h-16 text-cyan-400 animate-bounce" />
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">Ready to Play?</h3>
                <p className="text-xs text-gray-400 mt-1 font-mono">
                  Use Arrow keys or WASD to navigate. Spacebar to Pause.
                </p>
              </div>
              <button
                onClick={handleStartGame}
                className="py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs shadow-lg hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
              >
                <Play className="w-4 h-4" /> Start Arcade Game
              </button>
            </div>
          )}

          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-3">
              <h3 className="text-2xl font-black text-amber-400 tracking-wider">GAME PAUSED</h3>
              <p className="text-xs text-gray-400 font-mono">Press Spacebar or Resume to continue</p>
              <button
                onClick={() => setGameState('PLAYING')}
                className="py-2.5 px-5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold text-xs flex items-center gap-2"
              >
                <Play className="w-4 h-4" /> Resume Game
              </button>
            </div>
          )}

          {gameState === 'GAMEOVER' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4"
            >
              <div className="text-4xl">💥</div>
              <div>
                <h3 className="text-2xl font-black text-red-500 tracking-tight">GAME OVER</h3>
                <p className="text-xs text-gray-300 font-mono mt-1">Final Score: {score}</p>
                {isNewHigh && (
                  <span className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-xs font-bold font-mono">
                    <Sparkles className="w-3.5 h-3.5" /> NEW HIGH SCORE!
                  </span>
                )}
              </div>
              <button
                onClick={handleStartGame}
                className="py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs shadow-lg hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Play Again (Spacebar)
              </button>
            </motion.div>
          )}
        </div>

        {/* Onscreen Touch / Mobile D-Pad Controls */}
        <div className="flex flex-col items-center space-y-2 select-none pt-2">
          <button
            onClick={() => handleDPadPress('UP')}
            className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 active:bg-cyan-500/30 flex items-center justify-center text-white transition-all"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => handleDPadPress('LEFT')}
              className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 active:bg-cyan-500/30 flex items-center justify-center text-white transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleDPadPress('DOWN')}
              className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 active:bg-cyan-500/30 flex items-center justify-center text-white transition-all"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleDPadPress('RIGHT')}
              className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 active:bg-cyan-500/30 flex items-center justify-center text-white transition-all"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </DemoOverlayFrame>
  );
};

export default SnakeGameDemo;
