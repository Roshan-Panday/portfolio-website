import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play, RotateCcw, Trophy, Settings, Copy, Download,
  Trash2, History, Volume2, VolumeX, Sparkles
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  cryptoRandomInt,
  pickUniformSample,
  parseDurationSeconds,
  formatDuration,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  getEntrantColor,
} from './entrantUtils';

const SPIN_PRESETS = [
  { label: '2s', sec: 2 },
  { label: '5s', sec: 5 },
  { label: '10s', sec: 10 },
];

export default function SpinWheelStudio({ className = '' }) {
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
    'pg_spin_wheel_v2',
    ['Prize A', 'Prize B', 'Prize C', 'Prize D', 'Prize E', 'Prize F'],
    false
  );

  const [spinDuration, setSpinDuration] = useState(5);
  const [isCustomDur, setIsCustomDur] = useState(false);
  const [customDurInput, setCustomDurInput] = useState('5');
  const [pickCountInput, setPickCountInput] = useState('1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showRoster, setShowRoster] = useState(false);

  const [isSpinning, setIsSpinning] = useState(false);
  const [tickerLabel, setTickerLabel] = useState('');
  const [lastWinners, setLastWinners] = useState([]);
  const [drawHistory, setDrawHistory] = useState([]);
  const [copyMsg, setCopyMsg] = useState('');

  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const angleRef = useRef(0); // radians
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const lastSliceSoundRef = useRef(-1);
  const copyTimerRef = useRef(null);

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

  const playTick = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {
      // ignore WebAudio restrictions
    }
  }, [soundEnabled]);

  const drawWheel = useCallback(
    (rotationRad) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = canvas.width / dpr;
      const cx = size / 2;
      const cy = size / 2;
      const radius = Math.max(40, size / 2 - 14);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const n = activeEntrants.length;
      if (n === 0) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Add entrants to spin', cx, cy);
        ctx.restore();
        return;
      }

      const isLargeCrowd = n > 60;
      const sliceCount = isLargeCrowd ? 36 : n;
      const sliceAngle = (Math.PI * 2) / sliceCount;

      for (let i = 0; i < sliceCount; i++) {
        const startA = rotationRad + i * sliceAngle;
        const endA = startA + sliceAngle;
        const color = isLargeCrowd
          ? getEntrantColor(i)
          : activeEntrants[i].color || getEntrantColor(i);

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startA, endA);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = 'rgba(4, 7, 17, 0.75)';
        ctx.lineWidth = isLargeCrowd ? 1.5 : n > 24 ? 1 : 2;
        ctx.stroke();

        // Draw crisp slice label when <= 60 slices
        if (!isLargeCrowd) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(startA + sliceAngle / 2);
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#040711';
          const fontSize = n > 36 ? 8 : n > 20 ? 10 : n > 10 ? 11 : 13;
          ctx.font = `800 ${fontSize}px sans-serif`;
          const maxW = radius * 0.68;
          let label = activeEntrants[i].name;
          if (ctx.measureText(label).width > maxW) {
            while (label.length > 2 && ctx.measureText(label + '…').width > maxW) {
              label = label.slice(0, -1);
            }
            label += '…';
          }
          ctx.fillText(label, radius - 10, 0);
          ctx.restore();
        }
      }

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Center hub
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.19, 0, Math.PI * 2);
      ctx.fillStyle = '#070B16';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#E3EFFB';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n > 60 ? `${n}` : 'SPIN', cx, cy);

      // Top pointer arrow (12 o'clock = -PI/2)
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius + 8);
      ctx.lineTo(cx - 10, cy - radius - 10);
      ctx.lineTo(cx + 10, cy - radius - 10);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.strokeStyle = '#040711';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    },
    [activeEntrants]
  );

  // DPR canvas sizing
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const size = Math.max(220, Math.min(360, Math.floor(rect.width)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      drawWheel(angleRef.current);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(wrap);
    window.addEventListener('resize', resize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [drawWheel]);

  useEffect(() => {
    drawWheel(angleRef.current);
  }, [activeEntrants, drawWheel]);

  const parsedPickCount = Math.max(
    1,
    Math.min(activeEntrants.length || 1, Math.floor(Number(pickCountInput) || 1))
  );

  const handleSpin = () => {
    if (isSpinning || activeEntrants.length === 0) return;

    const pool = [...activeEntrants];
    const winners = pickUniformSample(pool, parsedPickCount);
    const primaryWinner = winners[0];
    const winnerIdx = pool.findIndex((e) => e.id === primaryWinner.id);

    const n = pool.length;
    const visualSlices = n > 60 ? 36 : n;
    const sliceAngle = (Math.PI * 2) / visualSlices;
    const targetVisualIdx = n > 60 ? winnerIdx % visualSlices : winnerIdx;

    // Pointer is at -Math.PI / 2 (12 o'clock).
    // Slice i center is at rotation + (i + 0.5) * sliceAngle.
    // Solve rotation such that rotation + (targetVisualIdx + 0.5) * sliceAngle === -Math.PI/2 (mod 2PI)
    const pointerAngle = -Math.PI / 2;
    const desiredMod =
      (((pointerAngle - (targetVisualIdx + 0.5) * sliceAngle) % (Math.PI * 2)) +
        Math.PI * 2) %
      (Math.PI * 2);
    const currentMod =
      ((angleRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaMod = desiredMod - currentMod;
    if (deltaMod <= 0) deltaMod += Math.PI * 2;

    const extraTurns = Math.max(4, Math.min(16, Math.round(spinDuration * 1.4))) * Math.PI * 2;
    const startAngle = angleRef.current;
    const targetAngle = startAngle + extraTurns + deltaMod;

    const durMs = Math.max(1000, spinDuration * 1000);
    const startTime = performance.now();
    setIsSpinning(true);
    setLastWinners([]);
    lastSliceSoundRef.current = -1;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / durMs);
      // Smooth quintic ease-out
      const eased = 1 - Math.pow(1 - t, 4.2);
      const curAngle = startAngle + (targetAngle - startAngle) * eased;
      angleRef.current = curAngle;

      // Determine current slice under pointer for live ticker & sound
      const norm =
        (((pointerAngle - curAngle) % (Math.PI * 2)) + Math.PI * 2) %
        (Math.PI * 2);
      const currentVisualSlice = Math.floor(norm / sliceAngle) % visualSlices;
      if (currentVisualSlice !== lastSliceSoundRef.current) {
        lastSliceSoundRef.current = currentVisualSlice;
        playTick();
      }

      if (n <= 60) {
        setTickerLabel(pool[currentVisualSlice]?.name || '');
      } else {
        // High-speed cycling readout across all N entrants during spin, landing on primaryWinner at t=1
        const cycleIdx =
          t >= 0.99
            ? winnerIdx
            : Math.floor((eased * n * 3 + currentVisualSlice) % n);
        setTickerLabel(pool[cycleIdx]?.name || '');
      }

      drawWheel(curAngle);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        angleRef.current = targetAngle % (Math.PI * 2);
        setIsSpinning(false);
        setTickerLabel(primaryWinner.name);
        setLastWinners(winners);
        setDrawHistory((prev) => [
          {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            time: new Date().toLocaleTimeString(),
            winners: winners.map((w) => w.name),
            poolSize: n,
          },
          ...prev,
        ]);
        if (removeWinnerAfterDraw) {
          eliminateEntrantsByIds(winners.map((w) => w.id));
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleCopyHistory = async () => {
    if (drawHistory.length === 0) return;
    const text = drawHistory
      .map((h, i) => `#${drawHistory.length - i} [${h.time}] (${h.poolSize} pool): ${h.winners.join(', ')}`)
      .join('\n');
    const ok = await copyTextToClipboard(text);
    setCopyMsg(ok ? 'Copied log!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const handleExportHistory = () => {
    if (drawHistory.length === 0) return;
    const header = 'DrawNumber,Timestamp,PoolSize,Winners';
    const rows = drawHistory.map((h, idx) =>
      [
        drawHistory.length - idx,
        toCsvCell(h.time),
        h.poolSize,
        toCsvCell(h.winners.join(' | ')),
      ].join(',')
    );
    downloadTextFile('spin-wheel-history.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <span>🎡</span>
            <span className="truncate">Unlimited Spin Wheel</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Active
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Exact uniform selection for 2 to 10,000+ slices &amp; multi-winner draws
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowRoster((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>{showRoster ? 'Hide Roster' : 'Edit Entrants'}</span>
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-white/10 rounded-xl p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-400 mr-1">Spin Time:</span>
          {SPIN_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              disabled={isSpinning}
              onClick={() => {
                setIsCustomDur(false);
                setSpinDuration(p.sec);
                setCustomDurInput(String(p.sec));
              }}
              className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer disabled:opacity-45 ${
                !isCustomDur && spinDuration === p.sec
                  ? 'text-slate-950 border-transparent'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
              style={!isCustomDur && spinDuration === p.sec ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => setIsCustomDur(true)}
            className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer disabled:opacity-45 ${
              isCustomDur ? 'text-slate-950 border-transparent' : 'bg-white/5 text-slate-300 border-white/10'
            }`}
            style={isCustomDur ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
          >
            Custom
          </button>
          {isCustomDur && (
            <input
              type="text"
              inputMode="decimal"
              value={customDurInput}
              disabled={isSpinning}
              onChange={(e) => {
                setCustomDurInput(e.target.value);
                setSpinDuration(parseDurationSeconds(e.target.value, 's'));
              }}
              placeholder="sec"
              className="min-h-[38px] w-20 bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
            <span>Pick Winners:</span>
            <input
              type="number"
              min={1}
              value={pickCountInput}
              disabled={isSpinning}
              onChange={(e) => setPickCountInput(e.target.value)}
              className="min-h-[40px] w-16 bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none"
            />
          </label>

          <button
            type="button"
            disabled={isSpinning || activeEntrants.length === 0}
            onClick={handleSpin}
            className="min-h-[44px] px-5 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-40 active:scale-95"
            style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isSpinning ? 'Spinning...' : `Spin (${formatDuration(spinDuration)})`}</span>
          </button>
        </div>
      </div>

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          disabled={isSpinning}
          showEliminationControls
          removeWinnerAfterDraw={removeWinnerAfterDraw}
          onToggleRemoveWinner={setRemoveWinnerAfterDraw}
          onRestoreEliminated={restoreAllEntrants}
          storageWarning={storageWarning}
          itemLabel="Slice"
        />
      )}

      {/* Wheel + Winner & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col items-center gap-3 bg-slate-900/50 border border-white/10 rounded-2xl p-4">
          <div ref={wrapRef} className="w-full max-w-[360px] flex justify-center">
            <canvas ref={canvasRef} className="block" />
          </div>

          {/* Live Cycling Ticker Readout */}
          <div className="w-full max-w-sm rounded-xl bg-slate-950 border border-white/15 px-4 py-2.5 text-center">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {isSpinning ? 'Live Ticker' : lastWinners.length > 0 ? 'Selected Winner(s)' : 'Ready to Spin'}
            </div>
            <div className="text-sm sm:text-base font-black text-yellow-300 truncate mt-0.5">
              {tickerLabel || (activeEntrants.length > 0 ? activeEntrants[0].name : 'No active entrants')}
            </div>
          </div>

          {lastWinners.length > 0 && !isSpinning && (
            <div className="w-full rounded-xl border border-yellow-400/35 bg-yellow-500/10 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-yellow-300">
                <Trophy className="w-4 h-4" />
                <span>
                  {lastWinners.length === 1 ? 'Winner Selected!' : `${lastWinners.length} Winners Selected!`}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lastWinners.map((w, idx) => (
                  <span
                    key={w.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-yellow-400/30 text-xs font-bold text-white"
                  >
                    <span className="text-yellow-400 font-mono">#{idx + 1}</span>
                    <span>{w.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Draw History Log */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-white/10 rounded-2xl p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <History className="w-4 h-4 text-sky-400" />
              <span>Draw History ({drawHistory.length})</span>
            </h3>
            <div className="flex items-center gap-1.5">
              {copyMsg && <span className="text-[10px] font-mono text-emerald-400">{copyMsg}</span>}
              <button
                type="button"
                disabled={drawHistory.length === 0}
                onClick={handleCopyHistory}
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-200 flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
              <button
                type="button"
                disabled={drawHistory.length === 0}
                onClick={handleExportHistory}
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-200 flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3 h-3" /> .CSV
              </button>
              {drawHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDrawHistory([])}
                  aria-label="Clear history"
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
            {drawHistory.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center py-8">
                No spins recorded yet.
              </p>
            ) : (
              drawHistory.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-slate-950/90 border border-white/10 p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Draw #{drawHistory.length - idx} • Pool {item.poolSize.toLocaleString()}</span>
                    <span>{item.time}</span>
                  </div>
                  <div className="font-bold text-white break-words">
                    {item.winners.join(', ')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
