import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles, Play, SkipForward, RotateCcw, Copy, Download,
  History, Trash2, Trophy, Settings, Check, Ticket, Undo2
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  cryptoRandomFloat,
  cryptoRandomInt,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  safeStorageLoad,
  safeStorageSave,
} from './entrantUtils';

const HISTORY_KEY = 'pg_multi_raffle_history_v1';
const WEIGHTS_KEY = 'pg_multi_raffle_weights_v1';

function parseTicketSuffix(name) {
  const m = String(name || '').match(/\s+[x*](\d+)\s*$/i);
  if (m) {
    const num = parseInt(m[1], 10);
    if (Number.isFinite(num) && num >= 1) return num;
  }
  return null;
}

function drawWeightedUnique(pool, weights, count) {
  const remaining = pool.map((item, idx) => ({
    item,
    weight: Math.max(1, Number(weights[idx]) || 1),
  }));
  const k = Math.min(count, remaining.length);
  const picked = [];

  for (let draw = 0; draw < k; draw++) {
    let totalW = 0;
    for (let i = 0; i < remaining.length; i++) totalW += remaining[i].weight;
    let r = cryptoRandomFloat() * totalW;
    let chosenIdx = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      r -= remaining[i].weight;
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(remaining[chosenIdx].item);
    remaining.splice(chosenIdx, 1);
  }
  return picked;
}

export default function MultiWinnerRaffleLog({ className = '' }) {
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
    'pg_multi_raffle_roster_v1',
    ['Ticket #101 x3', 'Ticket #102', 'Ticket #103 x2', 'Ticket #104', 'Ticket #105', 'Ticket #106'],
    true
  );

  const [drawCountInput, setDrawCountInput] = useState('2');
  const [drawMode, setDrawMode] = useState('simultaneous'); // 'simultaneous' | 'sequential'
  const [useWeightedTickets, setUseWeightedTickets] = useState(true);
  const [ticketWeights, setTicketWeights] = useState(() => safeStorageLoad(WEIGHTS_KEY, {}) || {});
  const [drawHistory, setDrawHistory] = useState(() => safeStorageLoad(HISTORY_KEY, []) || []);
  const [showRoster, setShowRoster] = useState(true);

  const [isDrawing, setIsDrawing] = useState(false);
  const [rollingDisplay, setRollingDisplay] = useState([]);
  const [countdownLabel, setCountdownLabel] = useState('');
  const [currentWinners, setCurrentWinners] = useState([]);
  const [copyMsg, setCopyMsg] = useState('');

  const rafRef = useRef(null);
  const seqTimerRef = useRef(null);
  const pendingRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    safeStorageSave(HISTORY_KEY, drawHistory);
  }, [drawHistory]);

  useEffect(() => {
    safeStorageSave(WEIGHTS_KEY, ticketWeights);
  }, [ticketWeights]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (seqTimerRef.current) clearInterval(seqTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const getTickets = (ent) => {
    if (!useWeightedTickets) return 1;
    if (Object.prototype.hasOwnProperty.call(ticketWeights, ent.id)) {
      const n = Math.floor(Number(ticketWeights[ent.id]));
      return Number.isFinite(n) && n >= 1 ? n : 1;
    }
    return parseTicketSuffix(ent.name) || 1;
  };

  const totalTickets = useMemo(
    () => activeEntrants.reduce((sum, ent) => sum + getTickets(ent), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeEntrants, useWeightedTickets, ticketWeights]
  );

  const targetCount = Math.max(
    1,
    Math.min(activeEntrants.length || 1, Math.floor(Number(drawCountInput) || 1))
  );

  const completeDraw = (winners, poolSize, totalPoolTickets) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (seqTimerRef.current) {
      clearInterval(seqTimerRef.current);
      seqTimerRef.current = null;
    }
    setIsDrawing(false);
    setCountdownLabel('');
    setRollingDisplay([]);
    setCurrentWinners(winners);

    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toLocaleTimeString(),
      winnerIds: winners.map((w) => w.id),
      winners: winners.map((w) => w.name),
      poolSize,
      totalTickets: totalPoolTickets,
      wasEliminated: Boolean(removeWinnerAfterDraw),
    };
    setDrawHistory((prev) => [entry, ...prev]);

    if (removeWinnerAfterDraw && winners.length > 0) {
      eliminateEntrantsByIds(winners.map((w) => w.id));
    }
  };

  const startDraw = () => {
    if (isDrawing || activeEntrants.length === 0) return;
    const pool = [...activeEntrants];
    const weights = pool.map((e) => getTickets(e));
    const winners = drawWeightedUnique(pool, weights, targetCount);
    pendingRef.current = { winners, poolSize: pool.length, totalPoolTickets: totalTickets };
    setCurrentWinners([]);
    setIsDrawing(true);

    if (drawMode === 'simultaneous') {
      const startTs = performance.now();
      const durMs = 1800;
      let lastSwap = 0;

      const loop = (now) => {
        if (now - startTs >= durMs) {
          completeDraw(winners, pool.length, totalTickets);
          return;
        }
        if (now - lastSwap > 55) {
          lastSwap = now;
          const slots = Math.min(winners.length, 6);
          setRollingDisplay(
            Array.from({ length: slots }, () => pool[cryptoRandomInt(pool.length)].name)
          );
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } else {
      // Sequential suspense countdown reveal
      let revealed = 0;
      let ticks = 3;
      setCountdownLabel(`Revealing #1 in ${ticks}...`);
      seqTimerRef.current = setInterval(() => {
        ticks -= 1;
        if (ticks > 0) {
          setCountdownLabel(`Revealing #${revealed + 1} in ${ticks}...`);
          return;
        }
        revealed += 1;
        setCurrentWinners(winners.slice(0, revealed));
        if (revealed >= winners.length) {
          completeDraw(winners, pool.length, totalTickets);
        } else {
          ticks = 2;
          setCountdownLabel(`Revealing #${revealed + 1} in ${ticks}...`);
        }
      }, 650);
    }
  };

  const skipReveal = () => {
    if (!isDrawing || !pendingRef.current) return;
    completeDraw(
      pendingRef.current.winners,
      pendingRef.current.poolSize,
      pendingRef.current.totalPoolTickets
    );
  };

  const handleUndoLastDraw = () => {
    if (drawHistory.length === 0 || isDrawing) return;
    const [latest, ...rest] = drawHistory;
    setDrawHistory(rest);
    if (latest.wasEliminated && Array.isArray(latest.winnerIds) && latest.winnerIds.length > 0) {
      const restoreSet = new Set(latest.winnerIds);
      setEntrants((prev) =>
        prev.map((e) => (restoreSet.has(e.id) ? { ...e, eliminated: false } : e))
      );
    }
    setCurrentWinners([]);
  };

  const handleCopyWinners = async () => {
    if (currentWinners.length === 0) return;
    const ok = await copyTextToClipboard(
      currentWinners.map((w, i) => `${i + 1}. ${w.name}`).join('\n')
    );
    setCopyMsg(ok ? 'Copied winners!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const handleExportCsv = () => {
    if (drawHistory.length === 0) return;
    const header = 'DrawNumber,Timestamp,PoolSize,TotalTickets,Winners';
    const rows = drawHistory.map((h, idx) =>
      [
        drawHistory.length - idx,
        toCsvCell(h.time),
        h.poolSize,
        h.totalTickets || h.poolSize,
        toCsvCell(h.winners.join(' | ')),
      ].join(',')
    );
    downloadTextFile('raffle-elimination-log.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="truncate">Multi-Winner Raffle &amp; Elimination Log</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Active
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Simultaneous or sequential suspense draws, weighted tickets (<code>Name x3</code>), &amp; undoable history
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRoster((v) => !v)}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
          <span>{showRoster ? 'Hide Entrants' : 'Edit Entrants'}</span>
        </button>
      </div>

      {/* Draw Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-mono text-slate-200">
            <span>Winners:</span>
            <input
              type="number"
              min={1}
              value={drawCountInput}
              disabled={isDrawing}
              onChange={(e) => setDrawCountInput(e.target.value)}
              className="min-h-[42px] w-16 bg-slate-950 border border-white/20 rounded-xl px-2.5 text-xs font-mono text-white outline-none"
            />
          </label>

          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-white/10">
            {[
              { id: 'simultaneous', label: 'Simultaneous' },
              { id: 'sequential', label: 'Sequential' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={isDrawing}
                onClick={() => setDrawMode(m.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  drawMode === m.id ? 'text-slate-950' : 'text-slate-300'
                }`}
                style={drawMode === m.id ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {m.label}
              </button>
            ))}
          </div>

          <label className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-white/15 flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={useWeightedTickets}
              disabled={isDrawing}
              onChange={(e) => setUseWeightedTickets(e.target.checked)}
              className="w-4 h-4 accent-amber-400 cursor-pointer"
            />
            <Ticket className="w-3.5 h-3.5 text-amber-400" />
            <span>Weighted ({totalTickets.toLocaleString()} tix)</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {isDrawing ? (
            <button
              type="button"
              onClick={skipReveal}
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
              className="min-h-[44px] px-5 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Draw {targetCount.toLocaleString()}</span>
            </button>
          )}
        </div>
      </div>

      {/* Stage & Persistent History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-slate-900/60 p-4 space-y-3">
          {isDrawing && (
            <div className="text-center space-y-2 py-2">
              <div className="text-xs font-mono uppercase tracking-widest text-amber-300 animate-pulse">
                {countdownLabel || `Drawing ${targetCount.toLocaleString()} winner(s)...`}
              </div>
              {rollingDisplay.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {rollingDisplay.map((lbl, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-sky-400/40 text-xs font-bold text-white"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentWinners.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-yellow-300 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" /> Drawn Winner{currentWinners.length > 1 ? 's' : ''}
                </span>
                <div className="flex items-center gap-2">
                  {copyMsg && (
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> {copyMsg}
                    </span>
                  )}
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
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-yellow-500/10 border border-yellow-400/35 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-yellow-400 text-slate-950 font-black flex items-center justify-center shrink-0 text-[11px]">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-white truncate">{w.name}</span>
                    </div>
                    {useWeightedTickets && (
                      <span className="text-[10px] font-mono text-amber-300 shrink-0">
                        {getTickets(w)}x
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : !isDrawing ? (
            <div className="py-8 text-center text-xs font-mono text-slate-400">
              {activeEntrants.length > 0
                ? `Ready: ${activeEntrants.length.toLocaleString()} entrants (${totalTickets.toLocaleString()} weighted tickets)`
                : 'No active entrants left. Restore eliminated or add entries below.'}
            </div>
          ) : null}
        </div>

        {/* Persistent History Log with Undo */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-slate-900/60 p-3 sm:p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 pb-2">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <History className="w-4 h-4 text-amber-400" />
              <span>Persistent Log ({drawHistory.length})</span>
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={drawHistory.length === 0 || isDrawing}
                onClick={handleUndoLastDraw}
                title="Undo Last Draw"
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="w-3 h-3" /> Undo
              </button>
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
                  aria-label="Clear log"
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[210px] overflow-y-auto space-y-1.5 pr-1">
            {drawHistory.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center py-6">No draws recorded.</p>
            ) : (
              drawHistory.map((h, i) => (
                <div key={h.id} className="rounded-xl bg-slate-950/90 border border-white/10 p-2 text-xs">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>#{drawHistory.length - i} • {h.poolSize} pool</span>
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
