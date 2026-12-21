import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Play, SkipForward, RotateCcw, Copy, Download,
  History, Trash2, Trophy, Settings
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  cryptoRandomInt,
  pickUniformSample,
  parseDurationSeconds,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
} from './entrantUtils';

export default function RafflePickerStudio({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    removeWinnerAfterDraw,
    setRemoveWinnerAfterDraw,
    eliminateEntrantsByIds,
    restoreAllEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_raffle_picker_v2',
    ['Ticket #101', 'Ticket #102', 'Ticket #103', 'Ticket #104', 'Ticket #105', 'Ticket #106'],
    true
  );

  const [drawCountInput, setDrawCountInput] = useState('1');
  const [revealSeconds, setRevealSeconds] = useState(2.5);
  const [isCustomReveal, setIsCustomReveal] = useState(false);
  const [customRevealInput, setCustomRevealInput] = useState('2.5');
  const [showRoster, setShowRoster] = useState(true);

  const [isDrawing, setIsDrawing] = useState(false);
  const [rollingNames, setRollingNames] = useState([]);
  const [currentWinners, setCurrentWinners] = useState([]);
  const [drawHistory, setDrawHistory] = useState([]);
  const [copyMsg, setCopyMsg] = useState('');

  const rafRef = useRef(null);
  const pendingWinnersRef = useRef([]);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const targetCount = Math.max(
    1,
    Math.min(activeEntrants.length || 1, Math.floor(Number(drawCountInput) || 1))
  );

  const finalizeDraw = (winners, poolSize) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsDrawing(false);
    setCurrentWinners(winners);
    setRollingNames([]);
    setDrawHistory((prev) => [
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString(),
        winners: winners.map((w) => w.name),
        poolSize,
      },
      ...prev,
    ]);
    if (removeWinnerAfterDraw && winners.length > 0) {
      eliminateEntrantsByIds(winners.map((w) => w.id));
    }
  };

  const startDraw = () => {
    if (isDrawing || activeEntrants.length === 0) return;
    const pool = [...activeEntrants];
    const picked = pickUniformSample(pool, targetCount);
    pendingWinnersRef.current = { winners: picked, poolSize: pool.length };
    setCurrentWinners([]);
    setIsDrawing(true);

    const durMs = Math.max(1000, revealSeconds * 1000);
    const startTs = performance.now();
    let lastSwap = 0;

    const loop = (now) => {
      const elapsed = now - startTs;
      if (elapsed >= durMs) {
        finalizeDraw(picked, pool.length);
        return;
      }
      if (now - lastSwap > 55) {
        lastSwap = now;
        const previewSlots = Math.min(picked.length, 6);
        const previews = [];
        for (let i = 0; i < previewSlots; i++) {
          previews.push(pool[cryptoRandomInt(pool.length)].name);
        }
        setRollingNames(previews);
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  const skipDrawAnimation = () => {
    if (!isDrawing || !pendingWinnersRef.current?.winners) return;
    finalizeDraw(pendingWinnersRef.current.winners, pendingWinnersRef.current.poolSize);
  };

  const handleCopyWinners = async () => {
    if (currentWinners.length === 0) return;
    const text = currentWinners.map((w, i) => `${i + 1}. ${w.name}`).join('\n');
    const ok = await copyTextToClipboard(text);
    setCopyMsg(ok ? 'Copied!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const handleExportCsv = () => {
    if (drawHistory.length === 0) return;
    const header = 'Draw,Time,PoolSize,Winners';
    const rows = drawHistory.map((h, idx) =>
      [drawHistory.length - idx, toCsvCell(h.time), h.poolSize, toCsvCell(h.winners.join(' | '))].join(',')
    );
    downloadTextFile('raffle-winners.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="truncate">Raffle &amp; Multi-Winner Picker</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Active
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Draw 1 or N unique winners at once with zero duplicates &amp; timestamped history
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRoster((v) => !v)}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
          <span>{showRoster ? 'Hide Entrants' : 'Show Entrants'}</span>
        </button>
      </div>

      {/* Draw Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/75 border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-mono text-slate-200">
            <span>Winners to Draw:</span>
            <input
              type="number"
              min={1}
              value={drawCountInput}
              disabled={isDrawing}
              onChange={(e) => setDrawCountInput(e.target.value)}
              className="min-h-[44px] w-20 bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none focus:border-[var(--ed-accent,#38BDF8)]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400">Roll:</span>
            {[1, 2.5, 5].map((s) => (
              <button
                key={s}
                type="button"
                disabled={isDrawing}
                onClick={() => {
                  setIsCustomReveal(false);
                  setRevealSeconds(s);
                  setCustomRevealInput(String(s));
                }}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  !isCustomReveal && revealSeconds === s
                    ? 'text-slate-950 border-transparent'
                    : 'bg-white/5 text-slate-300 border-white/10'
                }`}
                style={!isCustomReveal && revealSeconds === s ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {s}s
              </button>
            ))}
            <button
              type="button"
              disabled={isDrawing}
              onClick={() => setIsCustomReveal(true)}
              className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                isCustomReveal ? 'text-slate-950 border-transparent' : 'bg-white/5 text-slate-300 border-white/10'
              }`}
              style={isCustomReveal ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Custom
            </button>
            {isCustomReveal && (
              <input
                type="text"
                inputMode="decimal"
                value={customRevealInput}
                disabled={isDrawing}
                onChange={(e) => {
                  setCustomRevealInput(e.target.value);
                  setRevealSeconds(parseDurationSeconds(e.target.value, 's'));
                }}
                className="min-h-[38px] w-16 bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none"
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {isDrawing ? (
            <button
              type="button"
              onClick={skipDrawAnimation}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>Reveal Now</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={activeEntrants.length === 0}
              onClick={startDraw}
              className="min-h-[44px] px-5 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-40 active:scale-95"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Draw {targetCount.toLocaleString()} Winner{targetCount > 1 ? 's' : ''}</span>
            </button>
          )}
        </div>
      </div>

      {/* Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-slate-900/60 p-4 space-y-3">
          {isDrawing ? (
            <div className="py-6 text-center space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest text-sky-300 animate-pulse">
                Drawing {targetCount.toLocaleString()} Winner{targetCount > 1 ? 's' : ''}...
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {rollingNames.map((name, i) => (
                  <div
                    key={i}
                    className="px-4 py-2 rounded-xl bg-slate-950 border border-sky-400/40 text-sm sm:text-base font-black text-white shadow-lg"
                  >
                    {name}
                  </div>
                ))}
              </div>
            </div>
          ) : currentWinners.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-yellow-300 font-bold text-sm">
                  <Trophy className="w-5 h-5" />
                  <span>{currentWinners.length} Winner{currentWinners.length > 1 ? 's' : ''} Drawn!</span>
                </div>
                <div className="flex items-center gap-2">
                  {copyMsg && <span className="text-xs font-mono text-emerald-400">{copyMsg}</span>}
                  <button
                    type="button"
                    onClick={handleCopyWinners}
                    className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              </div>
              <div className="max-h-[220px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
                {currentWinners.map((w, idx) => (
                  <div
                    key={w.id}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-yellow-500/10 border border-yellow-400/35 text-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-yellow-400 text-slate-950 font-black flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-white truncate">{w.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs font-mono text-slate-400">
              {activeEntrants.length > 0
                ? `Ready to pick from ${activeEntrants.length.toLocaleString()} active entries.`
                : 'No active entrants remaining. Restore eliminated or add entries below.'}
            </div>
          )}
        </div>

        {/* Draw History */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-slate-900/60 p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <History className="w-4 h-4 text-amber-400" />
              <span>Draw Log ({drawHistory.length})</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={drawHistory.length === 0}
                onClick={handleExportCsv}
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3 h-3" /> .CSV
              </button>
              {drawHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDrawHistory([])}
                  aria-label="Clear draw log"
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
            {drawHistory.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center py-6">No draws yet.</p>
            ) : (
              drawHistory.map((h, i) => (
                <div key={h.id} className="rounded-xl bg-slate-950/90 border border-white/10 p-2 text-xs">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>#{drawHistory.length - i} • Pool {h.poolSize.toLocaleString()}</span>
                    <span>{h.time}</span>
                  </div>
                  <div className="font-semibold text-white break-words mt-0.5">
                    {h.winners.join(', ')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          disabled={isDrawing}
          showEliminationControls
          removeWinnerAfterDraw={removeWinnerAfterDraw}
          onToggleRemoveWinner={setRemoveWinnerAfterDraw}
          onRestoreEliminated={restoreAllEntrants}
          storageWarning={storageWarning}
          itemLabel="Ticket"
        />
      )}
    </div>
  );
}
