import React, { useState, useEffect, useRef } from 'react';
import {
  Timer, Play, Pause, RotateCcw, SkipForward, Plus, Trash2,
  Volume2, VolumeX, Repeat, Trophy, Settings, ChevronUp, ChevronDown
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import { parseDurationSeconds, formatDuration, safeStorageLoad, safeStorageSave } from './entrantUtils';

const PHASES_KEY = 'pg_esports_phases_v1';

const PHASE_PRESETS = {
  moba: [
    { id: 'p1', name: 'Ready Check', seconds: 15, color: '#38BDF8' },
    { id: 'p2', name: 'Ban Phase', seconds: 30, color: '#F43F5E' },
    { id: 'p3', name: 'Pick Phase', seconds: 45, color: '#A855F7' },
    { id: 'p4', name: 'Match Active', seconds: 300, color: '#10B981' },
    { id: 'p5', name: 'Overtime', seconds: 60, color: '#FACC15' },
  ],
  turn: [
    { id: 't1', name: 'Player Turn', seconds: 45, color: '#38BDF8' },
    { id: 't2', name: 'Reserve Bank', seconds: 20, color: '#F59E0B' },
  ],
  pomodoro: [
    { id: 's1', name: 'Deep Focus', seconds: 1500, color: '#10B981' },
    { id: 's2', name: 'Short Break', seconds: 300, color: '#38BDF8' },
  ],
};

export default function EsportsPhaseTimer({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_esports_teams_v1',
    ['Team Alpha', 'Team Omega'],
    false
  );

  const [phases, setPhases] = useState(() => {
    const saved = safeStorageLoad(PHASES_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : PHASE_PRESETS.moba;
  });

  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(() => phases[0]?.seconds || 15);
  const [isRunning, setIsRunning] = useState(false);
  const [loopPhases, setLoopPhases] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [scores, setScores] = useState({});
  const [showRoster, setShowRoster] = useState(false);
  const [compactView, setCompactView] = useState(false);

  // Add phase inputs
  const [newPhaseName, setNewPhaseName] = useState('');
  const [newPhaseDur, setNewPhaseDur] = useState('30');
  const [newPhaseUnit, setNewPhaseUnit] = useState('s');

  const rafRef = useRef(null);
  const lastFrameRef = useRef(null);
  const lastBeepSecRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    safeStorageSave(PHASES_KEY, phases);
  }, [phases]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const playBeep = (freq = 660, dur = 0.08) => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // ignore WebAudio errors
    }
  };

  const currentPhase = phases[activePhaseIdx] || phases[0];

  // Delta-time animation loop
  useEffect(() => {
    if (!isRunning || phases.length === 0) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return undefined;
    }

    const tick = (ts) => {
      if (lastFrameRef.current === null) lastFrameRef.current = ts;
      const dt = Math.min(Math.max((ts - lastFrameRef.current) / 1000, 0), 0.25);
      lastFrameRef.current = ts;

      setRemainingSec((prev) => {
        const next = prev - dt;
        const ceilSec = Math.ceil(next);
        if (ceilSec >= 1 && ceilSec <= 3 && ceilSec !== lastBeepSecRef.current) {
          lastBeepSecRef.current = ceilSec;
          playBeep(520, 0.06);
        }
        if (next <= 0) {
          lastBeepSecRef.current = null;
          playBeep(880, 0.2);
          if (activePhaseIdx + 1 < phases.length) {
            const nxtIdx = activePhaseIdx + 1;
            setActivePhaseIdx(nxtIdx);
            return phases[nxtIdx].seconds;
          }
          if (loopPhases) {
            setActivePhaseIdx(0);
            return phases[0].seconds;
          }
          setIsRunning(false);
          return 0;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, activePhaseIdx, phases, loopPhases, soundOn]);

  const handleTogglePlay = () => {
    if (phases.length === 0) return;
    if (!isRunning && remainingSec <= 0) {
      const target = phases[activePhaseIdx]?.seconds || 10;
      setRemainingSec(target);
    }
    setIsRunning((r) => !r);
  };

  const handleRestart = () => {
    setIsRunning(false);
    setActivePhaseIdx(0);
    setRemainingSec(phases[0]?.seconds || 10);
    lastBeepSecRef.current = null;
  };

  const handleJumpPhase = (idx) => {
    if (idx < 0 || idx >= phases.length) return;
    setActivePhaseIdx(idx);
    setRemainingSec(phases[idx].seconds);
    lastBeepSecRef.current = null;
  };

  const addPhase = () => {
    const label = newPhaseName.trim() || `Phase ${phases.length + 1}`;
    const sec = parseDurationSeconds(newPhaseDur, newPhaseUnit);
    const palette = ['#38BDF8', '#F43F5E', '#A855F7', '#10B981', '#FACC15', '#FB923C'];
    const created = {
      id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: label,
      seconds: sec,
      color: palette[phases.length % palette.length],
    };
    setPhases((prev) => [...prev, created]);
    setNewPhaseName('');
  };

  const movePhase = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= phases.length) return;
    setPhases((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removePhase = (idx) => {
    if (phases.length <= 1) return;
    setPhases((prev) => prev.filter((_, i) => i !== idx));
    if (activePhaseIdx >= phases.length - 1) {
      setActivePhaseIdx(0);
      setRemainingSec(phases[0]?.seconds || 10);
    }
  };

  const loadPreset = (key) => {
    setIsRunning(false);
    const list = PHASE_PRESETS[key];
    setPhases(list);
    setActivePhaseIdx(0);
    setRemainingSec(list[0].seconds);
  };

  const pct = currentPhase
    ? Math.min(100, Math.max(0, (remainingSec / Math.max(1, currentPhase.seconds)) * 100))
    : 0;

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Timer className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="truncate">Multi-Phase Esports &amp; Draft Timer</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Unlimited sequential draft/match phases with custom durations, audio cues &amp; scoreboard
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Mute timer audio' : 'Enable timer audio'}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
              soundOn
                ? 'bg-sky-500/20 border-sky-400/40 text-sky-300'
                : 'bg-white/5 border-white/15 text-slate-400'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundOn ? 'Beep ON' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompactView((v) => !v)}
            className="min-h-[44px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold cursor-pointer"
          >
            {compactView ? 'Full Editor' : 'Stage View'}
          </button>

          <button
            type="button"
            onClick={() => setShowRoster((v) => !v)}
            className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>Teams ({activeEntrants.length})</span>
          </button>
        </div>
      </div>

      {/* Big Stage Display */}
      <div
        className="rounded-2xl border p-4 sm:p-6 space-y-4 transition-colors"
        style={{
          borderColor: (currentPhase?.color || '#38BDF8') + '55',
          background: 'linear-gradient(160deg, rgba(15,23,42,0.95), rgba(4,7,17,0.95))',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ backgroundColor: currentPhase?.color || '#38BDF8' }}
            />
            <span className="text-xs font-mono uppercase tracking-widest text-slate-300">
              Phase {activePhaseIdx + 1} of {phases.length}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Next: {phases[activePhaseIdx + 1]?.name || (loopPhases ? phases[0]?.name : 'End')}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <h3
              className="text-2xl sm:text-3xl font-black truncate"
              style={{ color: currentPhase?.color || '#38BDF8' }}
            >
              {currentPhase?.name || 'Phase'}
            </h3>
            <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white mt-1">
              {formatDuration(Math.max(0, remainingSec))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="min-h-[44px] px-5 py-2.5 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: isRunning ? '#FACC15' : 'var(--ed-accent, #38BDF8)' }}
            >
              {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isRunning ? 'Pause' : 'Start'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleJumpPhase(
                  activePhaseIdx + 1 < phases.length ? activePhaseIdx + 1 : 0
                )
              }
              className="min-h-[44px] px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" /> Skip
            </button>

            <button
              type="button"
              onClick={() => setLoopPhases((l) => !l)}
              className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
                loopPhases
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                  : 'bg-white/5 border-white/15 text-slate-400'
              }`}
            >
              <Repeat className="w-4 h-4" /> Loop
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Restart Timer"
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-white/10">
          <div
            className="h-full transition-all duration-100"
            style={{ width: `${pct}%`, backgroundColor: currentPhase?.color || '#38BDF8' }}
          />
        </div>

        {/* Compact Live Score Strip */}
        {activeEntrants.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-white/10">
            {activeEntrants.slice(0, 8).map((team) => {
              const sc = Number(scores[team.id] || 0);
              return (
                <div
                  key={team.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-white/10 text-xs"
                >
                  <span className="font-bold truncate text-white">{team.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setScores((p) => ({ ...p, [team.id]: sc - 1 }))}
                      className="min-w-[32px] min-h-[32px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-300 font-mono font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono font-black text-sm w-6 text-center text-sky-300">
                      {sc}
                    </span>
                    <button
                      type="button"
                      onClick={() => setScores((p) => ({ ...p, [team.id]: sc + 1 }))}
                      className="min-w-[32px] min-h-[32px] rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-mono font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Phase Queue Builder (hidden in Stage View) */}
      {!compactView && (
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> Sequential Phase Queue
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'moba', label: 'MOBA Draft' },
                { key: 'turn', label: 'Turn + Bank' },
                { key: 'pomodoro', label: 'Focus Sprint' },
              ].map((pr) => (
                <button
                  key={pr.key}
                  type="button"
                  onClick={() => loadPreset(pr.key)}
                  className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-mono text-slate-200 cursor-pointer"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newPhaseName}
              onChange={(e) => setNewPhaseName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPhase()}
              placeholder="Phase name (e.g. Ban Phase)"
              className="flex-1 min-w-[150px] min-h-[44px] bg-slate-950 border border-white/15 rounded-xl px-3 text-xs text-white placeholder-slate-500 outline-none"
            />
            <input
              type="text"
              inputMode="decimal"
              value={newPhaseDur}
              onChange={(e) => setNewPhaseDur(e.target.value)}
              className="w-20 min-h-[44px] bg-slate-950 border border-white/15 rounded-xl px-3 text-xs font-mono text-white outline-none"
            />
            <select
              value={newPhaseUnit}
              onChange={(e) => setNewPhaseUnit(e.target.value)}
              className="min-h-[44px] bg-slate-950 border border-white/15 rounded-xl px-2 text-xs font-mono text-white outline-none"
            >
              <option value="s">sec</option>
              <option value="m">min</option>
            </select>
            <button
              type="button"
              onClick={addPhase}
              className="min-h-[44px] px-4 rounded-xl font-bold text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            >
              <Plus className="w-4 h-4" /> Add Phase
            </button>
          </div>

          <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
            {phases.map((ph, idx) => (
              <div
                key={ph.id}
                className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs ${
                  idx === activePhaseIdx
                    ? 'bg-sky-500/10 border-sky-400/40'
                    : 'bg-slate-950/90 border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleJumpPhase(idx)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: ph.color }}
                  />
                  <span className="font-mono text-slate-400 shrink-0">#{idx + 1}</span>
                  <span className="font-bold text-white truncate">{ph.name}</span>
                  <span className="font-mono text-sky-300 shrink-0 ml-auto">
                    {formatDuration(ph.seconds)}
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhase(idx, -1)}
                    aria-label="Move phase up"
                    className="min-w-[34px] min-h-[34px] rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === phases.length - 1}
                    onClick={() => movePhase(idx, 1)}
                    aria-label="Move phase down"
                    className="min-w-[34px] min-h-[34px] rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {phases.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePhase(idx)}
                      aria-label="Delete phase"
                      className="min-w-[34px] min-h-[34px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          storageWarning={storageWarning}
          itemLabel="Team"
        />
      )}
    </div>
  );
}
