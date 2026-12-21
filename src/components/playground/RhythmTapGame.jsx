import React, { useState, useEffect, useRef } from 'react';
import { Music, Zap, RotateCcw } from 'lucide-react';

const LANES = [
  { key: 'KeyD', label: 'D', color: '#EF4444' },
  { key: 'KeyF', label: 'F', color: '#3B82F6' },
  { key: 'KeyJ', label: 'J', color: '#10B981' },
  { key: 'KeyK', label: 'K', color: '#FACC15' }
];

export default function RhythmTapGame({ className = '' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [accuracyText, setAccuracyText] = useState('');
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('rhythm_tap_highscore') || 0);
    } catch {
      return 0;
    }
  });

  const notesRef = useRef([]);
  const audioCtxRef = useRef(null);
  const reqRef = useRef(null);
  const containerRef = useRef(null);

  const startSynthTrack = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    setIsPlaying(true);
    setScore(0);
    setCombo(0);
    setMultiplier(1);
    setAccuracyText('');
    notesRef.current = [];
  };

  const playSynthBeep = (freq = 440) => {
    if (!audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.error(e);
    }
  };

  const stopGame = () => {
    setIsPlaying(false);
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    setScore(currentScore => {
      if (currentScore > highScore) {
        setHighScore(currentScore);
        try {
          localStorage.setItem('rhythm_tap_highscore', String(currentScore));
        } catch (e) {
          console.error(e);
        }
      }
      return currentScore;
    });
  };

  const handleKeyPress = (laneIdx) => {
    if (!isPlaying) return;
    playSynthBeep(300 + laneIdx * 100);

    const targetY = 250; // Target line Y inside container
    const laneNotes = notesRef.current.filter(n => n.lane === laneIdx && !n.hit);

    if (laneNotes.length === 0) return;

    const closestNote = laneNotes[0];
    const diff = Math.abs(closestNote.y - targetY);

    if (diff < 25) {
      closestNote.hit = true;
      setAccuracyText('PERFECT!');
      setScore(s => {
        const nextS = s + 100 * multiplier;
        return nextS;
      });
      setCombo(c => {
        const nextC = c + 1;
        setMultiplier(Math.min(8, 1 + Math.floor(nextC / 10)));
        return nextC;
      });
    } else if (diff < 50) {
      closestNote.hit = true;
      setAccuracyText('GREAT!');
      setScore(s => s + 50 * multiplier);
      setCombo(c => c + 1);
    } else {
      setAccuracyText('MISS!');
      setCombo(0);
      setMultiplier(1);
    }
  };

  const [, setRenderTick] = useState(0);

  useEffect(() => {
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const idx = LANES.findIndex(l => l.key === e.code);
      if (idx !== -1) handleKeyPress(idx);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, multiplier]);

  useEffect(() => {
    if (!isPlaying) return;

    let lastSpawn = performance.now();

    const loop = (time) => {
      // Spawn notes periodically
      if (time - lastSpawn > 450) {
        const randomLane = Math.floor(Math.random() * 4);
        notesRef.current.push({ id: Math.random(), lane: randomLane, y: 0, hit: false });
        lastSpawn = time;
      }

      // Move notes down
      notesRef.current.forEach(n => { n.y += 4.5; });

      // Clean missed notes
      notesRef.current.forEach(n => {
        if (n.y > 280 && !n.hit) {
          n.hit = true;
          setAccuracyText('MISS!');
          setCombo(0);
          setMultiplier(1);
        }
      });

      notesRef.current = notesRef.current.filter(n => n.y <= 310);

      setRenderTick(time);
      reqRef.current = requestAnimationFrame(loop);
    };

    reqRef.current = requestAnimationFrame(loop);
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [isPlaying]);

  return (
    <div className={`relative w-full min-w-0 bg-slate-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-2xl flex flex-col items-center gap-4 touch-pan-y ${className}`}>
      <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold">Rhythm Tap Simulator</h2>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs">
          <div>Combo: <span className="text-yellow-400 font-bold">{combo}x</span></div>
          <div>Mult: <span className="text-cyan-400 font-bold">{multiplier}x</span></div>
          <div>Score: <span className="text-emerald-400 font-bold">{score}</span></div>
          {isPlaying && (
            <button onClick={stopGame} className="min-h-[36px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[11px] cursor-pointer">
              Stop
            </button>
          )}
        </div>
      </div>

      <div ref={containerRef} className="relative w-full max-w-[300px] h-[320px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex">
        {/* 4 Lanes */}
        {LANES.map((lane, idx) => (
          <div key={lane.key} className="flex-1 border-r last:border-r-0 border-slate-800 relative flex flex-col justify-end">
            {/* Target Hit Line */}
            <div className="absolute top-[250px] left-0 right-0 h-1 bg-white/30 z-10" />

            {/* Note Renderer */}
            {notesRef.current.filter(n => n.lane === idx && !n.hit).map(n => (
              <div
                key={n.id}
                className="absolute left-2 right-2 h-4 rounded-full border shadow-md"
                style={{ top: `${n.y}px`, backgroundColor: lane.color, borderColor: '#ffffff' }}
              />
            ))}

            {/* Mobile Touch / Visual Key Button */}
            <button
              onClick={() => handleKeyPress(idx)}
              className="h-12 bg-slate-950 hover:bg-slate-800 border-t border-slate-800 text-xs font-bold font-mono transition-colors active:scale-95 cursor-pointer"
              style={{ color: lane.color }}
            >
              {lane.label}
            </button>
          </div>
        ))}

        {/* Start Game Overlay */}
        {!isPlaying && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 p-4 text-center z-20">
            <Music className="w-12 h-12 text-emerald-400 animate-bounce" />
            <h3 className="text-lg font-bold text-white">Tap to the Rhythm</h3>
            <p className="text-xs text-slate-400">Use D - F - J - K keys or touch the lane pads!</p>
            <button onClick={startSynthTrack} className="min-h-[44px] px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer">
              <Zap className="w-4 h-4" /> Start Beat Test
            </button>
          </div>
        )}
      </div>

      <div className="h-4 text-xs font-mono font-bold text-yellow-400">
        {accuracyText}
      </div>
    </div>
  );
}
