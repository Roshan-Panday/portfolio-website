import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Trophy, Timer, Play, Pause, RotateCcw, Copy, Download,
  Search, Settings, Plus, Flag, Volume2, VolumeX
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  parseDurationSeconds,
  formatDuration,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  safeStorageLoad,
  safeStorageSave,
} from './entrantUtils';

const SCORE_STORAGE_KEY = 'pg_scoreboard_scores_v2';

export default function ScoreboardTimerStudio({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_scoreboard_roster_v2',
    ['Player 1', 'Player 2', 'Player 3', 'Player 4'],
    false
  );

  // Score map keyed by entrant.id
  const [scores, setScores] = useState(() => safeStorageLoad(SCORE_STORAGE_KEY, {}) || {});
  const [searchQuery, setSearchQuery] = useState('');
  const [pageLimit, setPageLimit] = useState(50);
  const [showRoster, setShowRoster] = useState(false);
  const [copyMsg, setCopyMsg] = useState('');

  // Uncapped Timer / Stopwatch state
  const [timerMode, setTimerMode] = useState('countdown'); // 'countdown' | 'stopwatch'
  const [targetSeconds, setTargetSeconds] = useState(60);
  const [customDurInput, setCustomDurInput] = useState('60');
  const [customUnit, setCustomUnit] = useState('s');
  const [isCustomDur, setIsCustomDur] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState([]);
  const [chimeEnabled, setChimeEnabled] = useState(true);

  const rafRef = useRef(null);
  const lastFrameRef = useRef(null);
  const chimePlayedRef = useRef(false);
  const audioCtxRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    safeStorageSave(SCORE_STORAGE_KEY, scores);
  }, [scores]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const playChime = () => {
    if (!chimeEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
        gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.35);
      });
    } catch {
      // ignore WebAudio restrictions
    }
  };

  // High-accuracy delta timer loop
  useEffect(() => {
    if (!timerRunning) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return undefined;
    }

    const tick = (ts) => {
      if (lastFrameRef.current === null) lastFrameRef.current = ts;
      const dtMs = Math.max(0, ts - lastFrameRef.current);
      lastFrameRef.current = ts;

      setElapsedMs((prev) => {
        const next = prev + dtMs;
        if (timerMode === 'countdown' && next >= targetSeconds * 1000) {
          setTimerRunning(false);
          if (!chimePlayedRef.current) {
            chimePlayedRef.current = true;
            playChime();
          }
          return targetSeconds * 1000;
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
  }, [timerRunning, timerMode, targetSeconds]);

  const toggleTimer = () => {
    if (timerMode === 'countdown' && elapsedMs >= targetSeconds * 1000) {
      setElapsedMs(0);
      chimePlayedRef.current = false;
    }
    setTimerRunning((r) => !r);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setElapsedMs(0);
    setLaps([]);
    chimePlayedRef.current = false;
  };

  const recordLap = () => {
    setLaps((prev) => [
      { id: `${Date.now()}_${prev.length}`, ms: elapsedMs, num: prev.length + 1 },
      ...prev,
    ]);
  };

  const updateScore = (id, delta) => {
    setScores((prev) => {
      const cur = Number(prev[id] || 0);
      return { ...prev, [id]: cur + delta };
    });
  };

  const setExactScore = (id, rawVal) => {
    const parsed = Number(rawVal);
    setScores((prev) => ({
      ...prev,
      [id]: Number.isFinite(parsed) ? parsed : 0,
    }));
  };

  const resetAllScores = () => {
    setScores({});
  };

  const rankedPlayers = useMemo(() => {
    const rows = activeEntrants.map((ent, idx) => ({
      ...ent,
      score: Number(scores[ent.id] || 0),
      originalIndex: idx,
    }));
    rows.sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);

    // Tie-aware ranking (1, 1, 3...)
    let currentRank = 1;
    return rows.map((row, idx) => {
      if (idx > 0 && row.score < rows[idx - 1].score) {
        currentRank = idx + 1;
      }
      return { ...row, rank: currentRank };
    });
  }, [activeEntrants, scores]);

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rankedPlayers;
    return rankedPlayers.filter((p) => p.name.toLowerCase().includes(q));
  }, [rankedPlayers, searchQuery]);

  const handleCopyStandings = async () => {
    if (rankedPlayers.length === 0) return;
    const text = rankedPlayers.map((p) => `${p.rank}. ${p.name}: ${p.score}`).join('\n');
    const ok = await copyTextToClipboard(text);
    setCopyMsg(ok ? 'Copied!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const handleExportCsv = () => {
    if (rankedPlayers.length === 0) return;
    const header = 'Rank,Name,Score';
    const rows = rankedPlayers.map((p) => [p.rank, toCsvCell(p.name), p.score].join(','));
    downloadTextFile('scoreboard-standings.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const displaySeconds =
    timerMode === 'countdown'
      ? Math.max(0, targetSeconds - elapsedMs / 1000)
      : elapsedMs / 1000;
  const pct =
    timerMode === 'countdown'
      ? Math.min(100, Math.max(0, (displaySeconds / Math.max(1, targetSeconds)) * 100))
      : 100;

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Trophy className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="truncate">Live Scoreboard &amp; Uncapped Timer</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Players
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Unlimited team/player scoring with live rank sorting &amp; precision timer
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRoster((v) => !v)}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
          <span>{showRoster ? 'Hide Roster' : 'Manage Players'}</span>
        </button>
      </div>

      {/* Timer Module */}
      <div className="rounded-2xl border border-white/15 bg-slate-900/75 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setTimerMode('countdown');
                resetTimer();
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                timerMode === 'countdown' ? 'text-slate-950' : 'text-slate-300'
              }`}
              style={timerMode === 'countdown' ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Countdown
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerMode('stopwatch');
                resetTimer();
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                timerMode === 'stopwatch' ? 'text-slate-950' : 'text-slate-300'
              }`}
              style={timerMode === 'stopwatch' ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Stopwatch
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setChimeEnabled((c) => !c)}
              aria-label={chimeEnabled ? 'Mute chime' : 'Enable chime'}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center cursor-pointer"
            >
              {chimeEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
          </div>
        </div>

        {timerMode === 'countdown' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: '10s', sec: 10 },
              { label: '30s', sec: 30 },
              { label: '1m', sec: 60 },
              { label: '3m', sec: 180 },
              { label: '5m', sec: 300 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={timerRunning}
                onClick={() => {
                  setIsCustomDur(false);
                  setTargetSeconds(p.sec);
                  setCustomDurInput(String(p.sec));
                  setElapsedMs(0);
                  chimePlayedRef.current = false;
                }}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold border cursor-pointer disabled:opacity-45 ${
                  !isCustomDur && targetSeconds === p.sec
                    ? 'text-slate-950 border-transparent'
                    : 'bg-white/5 text-slate-300 border-white/10'
                }`}
                style={!isCustomDur && targetSeconds === p.sec ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              disabled={timerRunning}
              onClick={() => setIsCustomDur(true)}
              className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold border cursor-pointer disabled:opacity-45 ${
                isCustomDur ? 'text-slate-950 border-transparent' : 'bg-white/5 text-slate-300 border-white/10'
              }`}
              style={isCustomDur ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Custom
            </button>
            {isCustomDur && (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="decimal"
                  value={customDurInput}
                  disabled={timerRunning}
                  onChange={(e) => {
                    setCustomDurInput(e.target.value);
                    setTargetSeconds(parseDurationSeconds(e.target.value, customUnit));
                    setElapsedMs(0);
                    chimePlayedRef.current = false;
                  }}
                  className="min-h-[38px] w-24 bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none"
                />
                <select
                  value={customUnit}
                  disabled={timerRunning}
                  onChange={(e) => {
                    setCustomUnit(e.target.value);
                    setTargetSeconds(parseDurationSeconds(customDurInput, e.target.value));
                    setElapsedMs(0);
                  }}
                  className="min-h-[38px] bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none"
                >
                  <option value="s">sec</option>
                  <option value="m">min</option>
                </select>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Timer className="w-6 h-6 text-sky-400 shrink-0" />
            <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white">
              {formatDuration(displaySeconds)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTimer}
              className="min-h-[44px] px-4 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: timerRunning ? '#FACC15' : 'var(--ed-accent, #38BDF8)' }}
            >
              {timerRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{timerRunning ? 'Pause' : 'Start'}</span>
            </button>

            {timerMode === 'stopwatch' && (
              <button
                type="button"
                onClick={recordLap}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Lap
              </button>
            )}

            <button
              type="button"
              onClick={resetTimer}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {timerMode === 'countdown' && (
          <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-white/10">
            <div
              className="h-full transition-all duration-100"
              style={{ width: `${pct}%`, backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            />
          </div>
        )}

        {laps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 max-h-20 overflow-y-auto">
            {laps.map((lap) => (
              <span
                key={lap.id}
                className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-slate-300"
              >
                Lap {lap.num}: {formatDuration(lap.ms / 1000)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Scoreboard Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPageLimit(50);
            }}
            placeholder="Search player score..."
            className="w-full min-h-[42px] bg-slate-900 border border-white/15 rounded-xl pl-8 pr-3 text-xs font-mono text-white placeholder-slate-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {copyMsg && <span className="text-xs font-mono text-emerald-400">{copyMsg}</span>}
          <button
            type="button"
            disabled={rankedPlayers.length === 0}
            onClick={handleCopyStandings}
            className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5" /> Copy
          </button>
          <button
            type="button"
            disabled={rankedPlayers.length === 0}
            onClick={handleExportCsv}
            className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" /> .CSV
          </button>
          <button
            type="button"
            onClick={resetAllScores}
            className="min-h-[42px] px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Zero Scores
          </button>
        </div>
      </div>

      {/* Live Sorted Scoreboard Rows */}
      <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
        {filteredPlayers.length === 0 ? (
          <p className="text-xs font-mono text-slate-500 text-center py-6">
            No players found. Open &ldquo;Manage Players&rdquo; to add names or numbers.
          </p>
        ) : (
          filteredPlayers.slice(0, pageLimit).map((p) => (
            <div
              key={p.id}
              className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border ${
                p.rank === 1 && p.score > 0
                  ? 'bg-yellow-500/10 border-yellow-400/35'
                  : 'bg-slate-900/75 border-white/10'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-black text-xs shrink-0 ${
                    p.rank === 1
                      ? 'bg-yellow-400 text-slate-950'
                      : p.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : p.rank === 3
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {p.rank}
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: p.color }}
                />
                <span className="font-bold text-sm text-white truncate">{p.name}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateScore(p.id, -1)}
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 text-xs font-mono font-bold text-rose-300 cursor-pointer"
                >
                  -1
                </button>
                <input
                  type="number"
                  value={p.score}
                  onChange={(e) => setExactScore(p.id, e.target.value)}
                  className="min-h-[40px] w-16 bg-slate-950 border border-white/20 rounded-lg px-2 text-center text-xs font-mono font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateScore(p.id, 1)}
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-xs font-mono font-bold text-emerald-300 cursor-pointer"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => updateScore(p.id, 5)}
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-xs font-mono font-bold text-sky-300 cursor-pointer"
                >
                  +5
                </button>
              </div>
            </div>
          ))
        )}

        {filteredPlayers.length > pageLimit && (
          <button
            type="button"
            onClick={() => setPageLimit((n) => n + 50)}
            className="w-full min-h-[44px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold cursor-pointer"
          >
            Show +50 more ({(filteredPlayers.length - pageLimit).toLocaleString()} left)
          </button>
        )}
      </div>

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          storageWarning={storageWarning}
          itemLabel="Player"
        />
      )}
    </div>
  );
}
