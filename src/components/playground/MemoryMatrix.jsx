import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Zap, RotateCcw, Trophy, Heart, Sparkles, CheckCircle, XCircle } from 'lucide-react';

export default function MemoryMatrix({ className = '' }) {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('memory_matrix_highscore') || 0);
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState('idle'); // idle, memorize, recall, success, failed, gameover
  const [pattern, setPattern] = useState([]);
  const [userSelection, setUserSelection] = useState(new Set());
  const [wrongSelection, setWrongSelection] = useState(new Set());

  const isMountedRef = useRef(true);
  const timeoutsRef = useRef([]);

  const clearAllTimeouts = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  };

  const safeSetTimeout = (fn, delay) => {
    const id = setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter(tId => tId !== id);
      if (isMountedRef.current) {
        fn();
      }
    }, delay);
    timeoutsRef.current.push(id);
    return id;
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearAllTimeouts();
    };
  }, []);

  // Grid Size based on level
  const getGridSize = (lvl) => {
    if (lvl <= 3) return 3;
    if (lvl <= 7) return 4;
    if (lvl <= 11) return 5;
    return 6;
  };

  const gridSize = getGridSize(level);
  const totalTiles = gridSize * gridSize;

  const startLevel = (nextLevel = level) => {
    clearAllTimeouts();
    const size = getGridSize(nextLevel);
    const count = 3 + Math.floor(nextLevel * 0.7);
    const newPattern = [];
    while (newPattern.length < Math.min(count, size * size - 1)) {
      const randomIdx = Math.floor(Math.random() * (size * size));
      if (!newPattern.includes(randomIdx)) {
        newPattern.push(randomIdx);
      }
    }
    setPattern(newPattern);
    setUserSelection(new Set());
    setWrongSelection(new Set());
    setGameState('memorize');

    // Memorization duration scales with pattern size
    const memorizeTime = Math.max(1200, 2500 - nextLevel * 100);
    safeSetTimeout(() => {
      setGameState('recall');
    }, memorizeTime);
  };

  const handleTileClick = (idx) => {
    if (gameState !== 'recall') return;
    if (userSelection.has(idx) || wrongSelection.has(idx)) return;

    if (pattern.includes(idx)) {
      const nextSelection = new Set(userSelection).add(idx);
      setUserSelection(nextSelection);

      // Check if pattern completed
      if (nextSelection.size === pattern.length) {
        setGameState('success');
        const points = level * 100 + pattern.length * 50;
        const newScore = score + points;
        setScore(newScore);
        if (newScore > highScore) {
          setHighScore(newScore);
          try {
            localStorage.setItem('memory_matrix_highscore', String(newScore));
          } catch (e) {
            console.error(e);
          }
        }

        safeSetTimeout(() => {
          setLevel(l => l + 1);
          startLevel(level + 1);
        }, 1000);
      }
    } else {
      // Wrong tile pressed
      const nextWrong = new Set(wrongSelection).add(idx);
      setWrongSelection(nextWrong);
      const remainingLives = lives - 1;
      setLives(remainingLives);

      if (remainingLives <= 0) {
        setGameState('gameover');
      } else {
        setGameState('failed');
        safeSetTimeout(() => {
          startLevel(level);
        }, 1200);
      }
    }
  };

  const restartGame = () => {
    clearAllTimeouts();
    setLevel(1);
    setScore(0);
    setLives(3);
    startLevel(1);
  };

  return (
    <div className={`relative w-full min-w-0 bg-slate-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-2xl flex flex-col items-center gap-5 touch-pan-y ${className}`}>
      {/* Header Stat Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-400" />
          <div>
            <h2 className="text-lg font-bold text-white">Memory Matrix</h2>
            <p className="text-xs text-slate-400">Pattern Recall Training</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1 text-red-400">
            {[...Array(3)].map((_, i) => (
              <Heart key={i} className={`w-4 h-4 ${i < lives ? 'fill-current' : 'opacity-20'}`} />
            ))}
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
            Level <span className="text-purple-400 font-bold">{level}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
            Score <span className="text-yellow-400 font-bold">{score}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300 hidden sm:block">
            Best <span className="text-amber-400 font-bold">{highScore}</span>
          </div>
        </div>
      </div>

      {/* Main Matrix Grid Container */}
      <div className="flex flex-col items-center gap-4 my-4">
        {gameState === 'idle' ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Brain className="w-16 h-16 text-purple-400 animate-pulse" />
            <button
              onClick={() => startLevel(1)}
              className="min-h-[44px] px-6 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm rounded-xl shadow-lg shadow-purple-500/20 transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4" /> Start Memory Test
            </button>
          </div>
        ) : (
          <div
            className="grid gap-2 bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-800 shadow-inner w-full aspect-square"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              maxWidth: `${Math.min(340, gridSize * 64)}px`,
            }}
          >
            {[...Array(totalTiles)].map((_, idx) => {
              const isPatternTile = pattern.includes(idx);
              const isUserSelected = userSelection.has(idx);
              const isWrongSelected = wrongSelection.has(idx);

              let tileBg = 'bg-slate-950 border-slate-800 hover:bg-slate-800/50';
              if (gameState === 'memorize' && isPatternTile) {
                tileBg = 'bg-purple-500 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.6)] scale-95';
              } else if (isUserSelected) {
                tileBg = 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]';
              } else if (isWrongSelected) {
                tileBg = 'bg-red-500 border-red-400 shadow-[0_0_12px_rgba(239,68,68,0.5)]';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleTileClick(idx)}
                  disabled={gameState !== 'recall'}
                  className={`w-full h-full rounded-xl border transition-all duration-200 cursor-pointer ${tileBg}`}
                />
              );
            })}
          </div>
        )}

        {/* Phase Status Banner */}
        <div className="h-6 text-xs font-mono text-center">
          {gameState === 'memorize' && <span className="text-purple-400 animate-pulse">Memorize the pattern!</span>}
          {gameState === 'recall' && <span className="text-cyan-400">Recall & click the tiles! ({userSelection.size}/{pattern.length})</span>}
          {gameState === 'success' && <span className="text-emerald-400 font-bold flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4" /> Perfect Recall! Leveling up...</span>}
          {gameState === 'failed' && <span className="text-red-400 flex items-center justify-center gap-1"><XCircle className="w-4 h-4" /> Missed! Retrying level...</span>}
        </div>
      </div>

      {/* Gameover Overlay */}
      <AnimatePresence>
        {gameState === 'gameover' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 bg-black/85 backdrop-blur-md z-20 flex items-center justify-center p-6 rounded-2xl"
          >
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full text-center flex flex-col items-center gap-4">
              <Brain className="w-12 h-12 text-purple-400" />
              <div>
                <h3 className="text-xl font-bold text-white">Game Over</h3>
                <p className="text-xs text-slate-400 mt-1">You reached Level {level}</p>
              </div>
              <div className="w-full bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between text-xs font-mono">
                <span className="text-slate-400">Final Score:</span>
                <span className="text-yellow-400 font-bold">{score}</span>
              </div>
              <button
                onClick={restartGame}
                className="w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
