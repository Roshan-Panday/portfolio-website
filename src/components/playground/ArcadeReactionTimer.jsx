import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, RotateCcw, Award, AlertTriangle, Trash2 } from 'lucide-react';

export default function ArcadeReactionTimer({ className = '' }) {
  const [stage, setStage] = useState('idle'); // idle, red, yellow, green, result, falsestart
  const [reactionTime, setReactionTime] = useState(null);
  const [history, setHistory] = useState([]);
  const [bestTime, setBestTime] = useState(null);

  const startTimeRef = useRef(null);
  const redTimerRef = useRef(null);
  const greenTimerRef = useRef(null);

  const clearTimers = () => {
    if (redTimerRef.current) clearTimeout(redTimerRef.current);
    if (greenTimerRef.current) clearTimeout(greenTimerRef.current);
  };

  const startTest = () => {
    clearTimers();
    setStage('red');
    setReactionTime(null);

    // Random delay between 1.2s and 2.2s for yellow
    const yellowDelay = 1200 + Math.random() * 1000;
    // Random delay between 1.0s and 2.8s for green
    const greenDelay = yellowDelay + 1000 + Math.random() * 1800;

    redTimerRef.current = setTimeout(() => {
      setStage('yellow');
    }, yellowDelay);

    greenTimerRef.current = setTimeout(() => {
      setStage('green');
      startTimeRef.current = performance.now();
    }, greenDelay);
  };

  const handleStageClick = () => {
    if (stage === 'idle' || stage === 'result' || stage === 'falsestart') {
      startTest();
    } else if (stage === 'red' || stage === 'yellow') {
      // False start!
      clearTimers();
      setStage('falsestart');
    } else if (stage === 'green') {
      // Successful reflex click!
      const endTime = performance.now();
      const timeTaken = Math.round(endTime - startTimeRef.current);
      setReactionTime(timeTaken);
      setStage('result');

      // Update best time
      setBestTime(prev => (!prev || timeTaken < prev) ? timeTaken : prev);

      // Add to history
      const newEntry = {
        id: String(Date.now()),
        time: timeTaken,
        rank: getRankTier(timeTaken),
        date: new Date().toLocaleTimeString()
      };
      setHistory(prev => [newEntry, ...prev]);
    }
  };

  const getRankTier = (ms) => {
    if (ms < 180) return 'Cyber-Reflex (Top 1%)';
    if (ms < 220) return 'Pro Gamer';
    if (ms < 260) return 'Fast Reflexes';
    if (ms < 320) return 'Average Human';
    return 'Turtle Mode';
  };

  const clearHistory = () => {
    setHistory([]);
    setBestTime(null);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  return (
    <div className={`relative w-full min-w-0 bg-slate-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-2xl flex flex-col gap-6 touch-pan-y ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-amber-400" />
          <div>
            <h2 className="text-lg font-bold text-white">Arcade Reflex Tester</h2>
            <p className="text-xs text-slate-400">Millisecond Traffic Light Reaction Speed Test</p>
          </div>
        </div>

        {bestTime && (
          <div className="bg-slate-900 border border-amber-500/30 px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 text-amber-400">
            <Award className="w-4 h-4" /> Personal Best: <span className="font-bold text-white">{bestTime}ms</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Interactive Light Stage */}
        <div
          onClick={handleStageClick}
          className={`lg:col-span-2 rounded-2xl border min-h-[300px] flex flex-col items-center justify-center p-6 cursor-pointer select-none transition-colors duration-300 relative overflow-hidden ${
            stage === 'idle' ? 'bg-slate-900 border-slate-800 hover:bg-slate-850' :
            stage === 'red' ? 'bg-red-950/80 border-red-500/50' :
            stage === 'yellow' ? 'bg-amber-950/80 border-amber-500/50' :
            stage === 'green' ? 'bg-emerald-600 border-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.4)]' :
            stage === 'falsestart' ? 'bg-rose-950/90 border-rose-500' :
            'bg-slate-900 border-slate-800'
          }`}
        >
          {/* Traffic Light Visual Indicator */}
          <div className="flex gap-4 mb-6">
            <div className={`w-8 h-8 rounded-full border transition-all ${stage === 'red' ? 'bg-red-500 border-red-300 shadow-[0_0_20px_rgba(239,68,68,0.8)]' : 'bg-slate-950/60 border-slate-800'}`} />
            <div className={`w-8 h-8 rounded-full border transition-all ${stage === 'yellow' ? 'bg-amber-400 border-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.8)]' : 'bg-slate-950/60 border-slate-800'}`} />
            <div className={`w-8 h-8 rounded-full border transition-all ${stage === 'green' ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_20px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-slate-950/60 border-slate-800'}`} />
          </div>

          {/* Stage Prompts & Text */}
          {stage === 'idle' && (
            <div className="text-center">
              <Zap className="w-12 h-12 text-amber-400 mx-auto mb-2 animate-bounce" />
              <h3 className="text-xl font-bold text-white">Click anywhere to start</h3>
              <p className="text-xs text-slate-400 mt-1">Wait for GREEN, then click as fast as possible!</p>
            </div>
          )}

          {(stage === 'red' || stage === 'yellow') && (
            <div className="text-center">
              <p className="text-lg font-bold text-amber-400 animate-pulse">GET READY...</p>
              <p className="text-xs text-slate-400 mt-1">Don't click yet!</p>
            </div>
          )}

          {stage === 'green' && (
            <div className="text-center">
              <h3 className="text-4xl font-black text-white tracking-widest animate-pulse">CLICK NOW!</h3>
            </div>
          )}

          {stage === 'falsestart' && (
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-2" />
              <h3 className="text-xl font-bold text-rose-400">Too Early! False Start</h3>
              <p className="text-xs text-slate-400 mt-1">Click to try again</p>
            </div>
          )}

          {stage === 'result' && (
            <div className="text-center">
              <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Reaction Time</span>
              <div className="text-5xl font-black font-mono text-white mt-1">{reactionTime} <span className="text-lg font-normal text-slate-400">ms</span></div>
              <div className="mt-3 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-bold inline-block">
                {getRankTier(reactionTime)}
              </div>
              <p className="text-xs text-slate-400 mt-4">Click anywhere to test again</p>
            </div>
          )}
        </div>

        {/* History List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> Recent Attempts
            </h3>
            {history.length > 0 && (
              <button onClick={clearHistory} aria-label="Clear attempts" className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-red-400 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[240px] pr-1">
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">No tests recorded yet</p>
            ) : (
              history.map((entry) => (
                <div key={entry.id} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-bold text-white">{entry.time} ms</span>
                    <p className="text-[10px] text-slate-400">{entry.rank}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{entry.date}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
