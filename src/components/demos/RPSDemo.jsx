import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, RotateCcw, Swords, Flame, User, Bot, Sparkles, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const CHOICES = [
  { id: 'rock', name: 'Rock', emoji: '✊', beats: 'scissors' },
  { id: 'paper', name: 'Paper', emoji: '✋', beats: 'rock' },
  { id: 'scissors', name: 'Scissors', emoji: '✌️', beats: 'paper' }
];

export const RPSDemo = ({ isOpen, onClose }) => {
  const [playerScore, setPlayerScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [gameState, setGameState] = useState('IDLE'); // 'IDLE' | 'SHAKING' | 'REVEAL' | 'MATCH_OVER'
  const [playerMove, setPlayerMove] = useState(null);
  const [cpuMove, setCpuMove] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const [roundResult, setRoundResult] = useState(null); // 'win' | 'loss' | 'draw'
  const [history, setHistory] = useState([]);
  const [winStreak, setWinStreak] = useState(0);
  const [lossStreak, setLossStreak] = useState(0);

  // Countdown timer logic during SHAKING state
  useEffect(() => {
    let timer;
    if (gameState === 'SHAKING') {
      if (countdown > 1) {
        timer = setTimeout(() => {
          setCountdown(prev => prev - 1);
        }, 400);
      } else {
        // Reveal choices!
        timer = setTimeout(() => {
          evaluateRound();
        }, 400);
      }
    }
    return () => clearTimeout(timer);
  }, [gameState, countdown]);

  const handlePlayerChoice = (choiceId) => {
    if (gameState === 'SHAKING' || gameState === 'MATCH_OVER') return;

    const chosenMove = CHOICES.find(c => c.id === choiceId);
    setPlayerMove(chosenMove);
    setCpuMove(null);
    setCountdown(3);
    setGameState('SHAKING');
  };

  const evaluateRound = () => {
    const randomCpu = CHOICES[Math.floor(Math.random() * CHOICES.length)];
    setCpuMove(randomCpu);

    let result = 'draw';
    if (playerMove.beats === randomCpu.id) {
      result = 'win';
    } else if (randomCpu.beats === playerMove.id) {
      result = 'loss';
    }

    setRoundResult(result);

    let newPlayerScore = playerScore;
    let newCpuScore = cpuScore;

    if (result === 'win') {
      newPlayerScore += 1;
      setPlayerScore(newPlayerScore);
      setWinStreak(prev => prev + 1);
      setLossStreak(0);
    } else if (result === 'loss') {
      newCpuScore += 1;
      setCpuScore(newCpuScore);
      setLossStreak(prev => prev + 1);
      setWinStreak(0);
    }

    // Append to round history
    setHistory(prev => [
      {
        round: prev.length + 1,
        player: playerMove,
        cpu: randomCpu,
        result
      },
      ...prev
    ]);

    // Check match winner (Best of 5 -> First to 3)
    if (newPlayerScore >= 3 || newCpuScore >= 3) {
      setGameState('MATCH_OVER');
    } else {
      setGameState('REVEAL');
    }
  };

  const handleResetMatch = () => {
    setPlayerScore(0);
    setCpuScore(0);
    setGameState('IDLE');
    setPlayerMove(null);
    setCpuMove(null);
    setRoundResult(null);
    setHistory([]);
    setWinStreak(0);
    setLossStreak(0);
    setCountdown(3);
  };

  const matchWinner = playerScore >= 3 ? 'player' : cpuScore >= 3 ? 'cpu' : null;

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Rock Paper Scissors — Best of 5"
      subtitle="First to 3 round wins takes the match champion title"
      icon={Swords}
      badge="BEST OF 5"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Scoreboard Header */}
        <div className="grid grid-cols-3 items-center p-4 rounded-2xl bg-white/5 border border-white/10 text-center relative overflow-hidden">
          {/* Player Score */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-semibold uppercase tracking-wider">
              <User className="w-4 h-4" /> You (Player)
            </div>
            <div className="text-3xl font-black text-white font-mono">{playerScore}</div>
            {winStreak > 1 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 flex items-center gap-1">
                <Flame className="w-3 h-3 fill-amber-400" /> {winStreak} Win Streak
              </span>
            )}
          </div>

          {/* Target & Match Info */}
          <div className="flex flex-col items-center justify-center space-y-1">
            <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-[11px] font-mono text-gray-300 uppercase tracking-widest">
              FIRST TO 3 WINS
            </span>
            <div className="text-xs text-gray-400 font-mono">
              Round #{history.length + 1}
            </div>
          </div>

          {/* CPU Score */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5 text-xs text-purple-400 font-semibold uppercase tracking-wider">
              <Bot className="w-4 h-4" /> CPU Bot
            </div>
            <div className="text-3xl font-black text-white font-mono">{cpuScore}</div>
            {lossStreak > 1 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-bold border border-red-500/30">
                {lossStreak} Loss Streak
              </span>
            )}
          </div>
        </div>

        {/* Battle Arena Stage */}
        <div className="p-6 rounded-3xl bg-black/40 border border-white/10 flex flex-col items-center justify-center min-h-[240px] relative overflow-hidden">
          {gameState === 'IDLE' && (
            <div className="text-center space-y-2">
              <div className="text-4xl animate-pulse">✊ ✋ ✌️</div>
              <p className="text-sm font-semibold text-gray-300">
                Make your move below to start Round #{history.length + 1}!
              </p>
            </div>
          )}

          {gameState === 'SHAKING' && (
            <div className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-12 text-6xl">
                {/* Player Bouncing Fist */}
                <motion.div
                  animate={{ y: [0, -25, 0, -25, 0] }}
                  transition={{ repeat: Infinity, duration: 0.4 }}
                >
                  ✊
                </motion.div>

                {/* VS Indicator */}
                <span className="text-2xl font-black text-purple-400 font-mono">VS</span>

                {/* CPU Bouncing Fist */}
                <motion.div
                  animate={{ y: [0, -25, 0, -25, 0] }}
                  transition={{ repeat: Infinity, duration: 0.4 }}
                  className="-scale-x-100"
                >
                  ✊
                </motion.div>
              </div>

              {/* Countdown Number */}
              <motion.div
                key={countdown}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-4xl font-black text-cyan-400 font-mono"
              >
                {countdown}
              </motion.div>
            </div>
          )}

          {(gameState === 'REVEAL' || gameState === 'MATCH_OVER') && playerMove && cpuMove && (
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="flex items-center justify-around w-full max-w-md">
                {/* Player Revealed Move */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs text-cyan-400 font-mono">You Picked</span>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-6xl p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/30"
                  >
                    {playerMove.emoji}
                  </motion.div>
                  <span className="text-sm font-bold text-white">{playerMove.name}</span>
                </div>

                <div className="text-xl font-bold font-mono text-gray-500">VS</div>

                {/* CPU Revealed Move */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs text-purple-400 font-mono">CPU Picked</span>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-6xl p-4 rounded-2xl bg-purple-500/10 border border-purple-400/30"
                  >
                    {cpuMove.emoji}
                  </motion.div>
                  <span className="text-sm font-bold text-white">{cpuMove.name}</span>
                </div>
              </div>

              {/* Round Result Text */}
              {gameState !== 'MATCH_OVER' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-2 px-4 py-1.5 rounded-xl font-bold text-sm flex items-center gap-2 ${
                    roundResult === 'win'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : roundResult === 'loss'
                      ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                      : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                  }`}
                >
                  {roundResult === 'win' && <CheckCircle2 className="w-4 h-4" />}
                  {roundResult === 'loss' && <XCircle className="w-4 h-4" />}
                  {roundResult === 'draw' && <MinusCircle className="w-4 h-4" />}
                  {roundResult === 'win'
                    ? 'Round Won!'
                    : roundResult === 'loss'
                    ? 'Round Lost!'
                    : 'Tie / Draw!'}
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Choice Controls Buttons */}
        {gameState !== 'MATCH_OVER' && (
          <div className="grid grid-cols-3 gap-3">
            {CHOICES.map(c => (
              <button
                key={c.id}
                onClick={() => handlePlayerChoice(c.id)}
                disabled={gameState === 'SHAKING'}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-400 hover:bg-cyan-500/10 disabled:opacity-50 flex flex-col items-center gap-2 transition-all cursor-pointer group"
              >
                <span className="text-4xl group-hover:scale-110 transition-transform">
                  {c.emoji}
                </span>
                <span className="text-xs font-bold text-white tracking-wider uppercase">
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Match Winner Modal Overlay */}
        <AnimatePresence>
          {gameState === 'MATCH_OVER' && matchWinner && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="p-6 rounded-3xl bg-gradient-to-b from-purple-950/80 to-slate-950 border border-purple-400/50 flex flex-col items-center text-center space-y-4 shadow-2xl relative overflow-hidden"
            >
              {/* Confetti particles */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <Sparkles className="w-32 h-32 text-amber-400/20 animate-spin" />
              </div>

              <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 text-3xl shadow-lg">
                <Trophy className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-2xl font-black text-white tracking-tight">
                  {matchWinner === 'player' ? '🏆 VICTORY! YOU WON THE MATCH!' : '🤖 CPU WINS THE MATCH!'}
                </h3>
                <p className="text-xs text-gray-300 mt-1 font-mono">
                  Final Score: Player {playerScore} — {cpuScore} CPU
                </p>
              </div>

              <button
                onClick={handleResetMatch}
                className="py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Rematch / Play Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Round History Log */}
        {history.length > 0 && (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="font-mono text-cyan-400">Round History Log</span>
              <button
                onClick={handleResetMatch}
                className="text-[10px] text-gray-500 hover:text-white flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> Reset Match
              </button>
            </div>

            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {history.map(item => (
                <div
                  key={item.round}
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs"
                >
                  <span className="font-mono text-gray-400">Round #{item.round}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-200">
                      You {item.player.emoji} vs {item.cpu.emoji} CPU
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        item.result === 'win'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : item.result === 'loss'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                          : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                      }`}
                    >
                      {item.result}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DemoOverlayFrame>
  );
};

export default RPSDemo;
