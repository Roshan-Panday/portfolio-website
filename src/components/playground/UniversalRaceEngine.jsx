import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, RotateCcw, Trophy, Timer, Flag, SkipForward,
  Settings, Copy, Download, Search, X, Sparkles
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  cryptoRandomFloat,
  parseDurationSeconds,
  formatDuration,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  getEntrantColor,
} from './entrantUtils';

const DURATION_PRESETS = [
  { label: '5s', seconds: 5 },
  { label: '10s', seconds: 10 },
  { label: '30s', seconds: 30 },
  { label: '60s', seconds: 60 },
  { label: '3m', seconds: 180 },
];

const MEDALS = ['🥇', '🥈', '🥉'];

const THEME_CONFIGS = {
  duck: {
    emoji: '🦆',
    title: 'Duck Race Simulator',
    subtitle: 'Unlimited water-lane racing with delta-time physics',
    bgTop: '#071b33',
    bgBottom: '#040d1d',
    trackAccent: '#38BDF8',
    laneBorder: 'rgba(56, 189, 248, 0.16)',
    accentGradient: 'from-amber-400 to-yellow-300',
    finishText: 'Winner Winner Duck Dinner!',
  },
  snail: {
    emoji: '🐌',
    title: 'Snail Race Arena',
    subtitle: 'Custom-duration shell racing for any crowd size',
    bgTop: '#0f2414',
    bgBottom: '#061108',
    trackAccent: '#4ADE80',
    laneBorder: 'rgba(74, 222, 128, 0.16)',
    accentGradient: 'from-emerald-400 to-lime-300',
    finishText: 'Against All Odds, They Made It!',
  },
  sprint: {
    emoji: '🏃',
    title: 'Emoji Track Sprint',
    subtitle: 'Olympic stadium lanes with photo-finish ranking',
    bgTop: '#241405',
    bgBottom: '#100802',
    trackAccent: '#FACC15',
    laneBorder: 'rgba(250, 204, 21, 0.16)',
    accentGradient: 'from-yellow-400 to-orange-500',
    finishText: 'Photo Finish Champion!',
  },
  horse: {
    emoji: '🐎',
    title: 'Derby Race Simulator',
    subtitle: 'Turf sprint physics with unlimited custom racers',
    bgTop: '#112217',
    bgBottom: '#08110c',
    trackAccent: '#34D399',
    laneBorder: 'rgba(52, 211, 153, 0.16)',
    accentGradient: 'from-cyan-400 to-emerald-400',
    finishText: 'Derby Champion Crowned!',
  },
};

export default function UniversalRaceEngine({
  variant = 'duck',
  storageKey = 'pg_race_duck_v1',
  defaultNames = ['Quacky Chan', 'Sir Waddles', 'Duck Vader', 'Bill Gates'],
  defaultDurationSeconds = 15,
  titleOverride,
  subtitleOverride,
  className = '',
  onClose,
}) {
  const theme = THEME_CONFIGS[variant] || THEME_CONFIGS.duck;
  const title = titleOverride || theme.title;
  const subtitle = subtitleOverride || theme.subtitle;

  const {
    entrants,
    setEntrants,
    activeEntrants,
    removeWinnerAfterDraw,
    setRemoveWinnerAfterDraw,
    eliminateEntrantsByIds,
    restoreAllEntrants,
    storageWarning,
  } = useEntrantStore(storageKey, defaultNames, false);

  // Duration state (uncapped, >= 1s)
  const [raceDuration, setRaceDuration] = useState(Math.max(1, defaultDurationSeconds));
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [customInput, setCustomInput] = useState(String(defaultDurationSeconds));
  const [customUnit, setCustomUnit] = useState('s'); // 's' | 'm'

  // Race lifecycle state
  const [raceStatus, setRaceStatus] = useState('idle'); // 'idle' | 'racing' | 'paused' | 'finished'
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showSetupPanel, setShowSetupPanel] = useState(false);
  const [topLeaderboard, setTopLeaderboard] = useState([]);
  const [allResults, setAllResults] = useState([]);
  const [resultsSearch, setResultsSearch] = useState('');
  const [resultsPageLimit, setResultsPageLimit] = useState(50);
  const [copyFeedback, setCopyFeedback] = useState('');

  // High-frequency simulation refs (avoid React re-renders per frame for 2,000+ racers)
  const canvasRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const racersRef = useRef([]);
  const simStateRef = useRef({
    status: 'idle',
    elapsedSec: 0,
    durationSec: raceDuration,
    firstFinishSec: null,
    finishedCount: 0,
  });
  const rafRef = useRef(null);
  const lastTsRef = useRef(null);
  const lastUiSyncRef = useRef(0);
  const canvasSizeRef = useRef({ width: 640, height: 320, dpr: 1 });
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Build simulation racer records from activeEntrants
  const buildSimRacers = useCallback((list) => {
    const sprintEmojis = ['🏃‍♂️', '🏃‍♀️', '🏃', '⚡', '🔥', '🚀'];
    return list.map((ent, idx) => ({
      id: ent.id,
      name: ent.name,
      color: ent.color || getEntrantColor(idx),
      emoji:
        variant === 'sprint'
          ? sprintEmojis[idx % sprintEmojis.length]
          : theme.emoji,
      laneIndex: idx,
      progress: 0,
      finishedTime: null,
      // Smooth procedural speed profile per racer
      baseSpeed: 0.85 + cryptoRandomFloat() * 0.3,
      phase1: cryptoRandomFloat() * Math.PI * 2,
      phase2: cryptoRandomFloat() * Math.PI * 2,
      freq1: 1.2 + cryptoRandomFloat() * 2.2,
      freq2: 2.5 + cryptoRandomFloat() * 3.0,
      burstAt: 0.25 + cryptoRandomFloat() * 0.65,
      burstPower: 0.2 + cryptoRandomFloat() * 0.45,
      tieBreaker: cryptoRandomFloat() * 1e-6,
    }));
  }, [variant, theme.emoji]);

  // Sort racers strictly without ties
  const rankRacers = (arr) => {
    return [...arr].sort((a, b) => {
      const aFin = a.finishedTime !== null;
      const bFin = b.finishedTime !== null;
      if (aFin && bFin) {
        if (a.finishedTime !== b.finishedTime) return a.finishedTime - b.finishedTime;
        return a.tieBreaker - b.tieBreaker;
      }
      if (aFin) return -1;
      if (bFin) return 1;
      if (b.progress !== a.progress) return b.progress - a.progress;
      return a.tieBreaker - b.tieBreaker;
    });
  };

  // Sync top-10 preview for UI without slowing rAF
  const syncLiveUi = useCallback((force = false) => {
    const now = performance.now();
    if (!force && now - lastUiSyncRef.current < 80) return;
    lastUiSyncRef.current = now;
    setElapsedSec(simStateRef.current.elapsedSec);
    const ranked = rankRacers(racersRef.current);
    setTopLeaderboard(
      ranked.slice(0, 12).map((r, idx) => ({
        id: r.id,
        name: r.name,
        color: r.color,
        emoji: r.emoji,
        progress: r.progress,
        finishedTime: r.finishedTime,
        rank: idx + 1,
      }))
    );
  }, []);

  // Draw crisp DPR-scaled race canvas
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    if (width <= 0 || height <= 0) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const racers = racersRef.current;
    const total = racers.length;
    const elapsed = simStateRef.current.elapsedSec;

    // Subtle distance grid lines (25%, 50%, 75%)
    const leftPad = width < 420 ? 78 : 112;
    const rightPad = 28;
    const trackW = Math.max(80, width - leftPad - rightPad);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((frac) => {
      const gx = leftPad + trackW * frac;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    });

    // Checkered Finish Line
    const finishX = leftPad + trackW;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(finishX, 0, 8, height);
    const sq = 6;
    for (let y = 0; y < height; y += sq) {
      ctx.fillStyle = Math.floor(y / sq) % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.75)';
      ctx.fillRect(finishX, y, 4, sq);
      ctx.fillStyle = Math.floor(y / sq) % 2 === 1 ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.75)';
      ctx.fillRect(finishX + 4, y, 4, sq);
    }

    if (total === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '600 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Add at least 2 entrants to start racing!', width / 2, height / 2);
      ctx.restore();
      return;
    }

    // Decide view mode: Individual Lanes (<= 20) vs Mass Crowd Arena (> 20)
    if (total <= 20) {
      const laneH = Math.max(20, (height - 12) / total);
      for (let i = 0; i < total; i++) {
        const r = racers[i];
        const yTop = 6 + i * laneH;
        const yMid = yTop + laneH / 2;

        // Lane divider
        ctx.strokeStyle = theme.laneBorder;
        ctx.beginPath();
        ctx.moveTo(8, yTop + laneH);
        ctx.lineTo(width - 8, yTop + laneH);
        ctx.stroke();

        // Progress trail
        const ratio = Math.max(0, Math.min(1, r.progress / 100));
        const rx = leftPad + ratio * trackW;
        ctx.fillStyle = r.color + (r.color.startsWith('#') ? '30' : '');
        if (!r.color.startsWith('#')) {
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = r.color;
        }
        ctx.fillRect(leftPad, yMid - Math.min(8, laneH * 0.28), Math.max(2, rx - leftPad), Math.min(16, laneH * 0.56));
        ctx.globalAlpha = 1;

        // Label on left
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(14, yMid, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E2E8F0';
        ctx.font = `${laneH < 24 ? 10 : 11}px monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const maxLabelW = leftPad - 26;
        let label = r.name;
        if (ctx.measureText(label).width > maxLabelW) {
          while (label.length > 2 && ctx.measureText(label + '…').width > maxLabelW) {
            label = label.slice(0, -1);
          }
          label += '…';
        }
        ctx.fillText(label, 22, yMid);

        // Bobbing sprite
        const bob = r.finishedTime === null && simStateRef.current.status === 'racing'
          ? Math.sin(elapsed * 8 + i) * 2
          : 0;
        ctx.font = `${Math.min(20, Math.max(13, laneH * 0.62))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(r.emoji, rx, yMid + bob);
      }
    } else {
      // Mass-Crowd Mode (>20 up to 5,000+ racers):
      // Top 62% = Front Pack Top 12 Zoomed Lanes
      // Bottom 38% = Full Crowd Radar Swarm
      const ranked = rankRacers(racers);
      const topCount = Math.min(10, total);
      const topSectionH = Math.floor(height * 0.64);
      const laneH = (topSectionH - 22) / topCount;

      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`LEAD PACK CAM (TOP ${topCount} OF ${total.toLocaleString()})`, 10, 5);

      for (let i = 0; i < topCount; i++) {
        const r = ranked[i];
        const yTop = 20 + i * laneH;
        const yMid = yTop + laneH / 2;
        const ratio = Math.max(0, Math.min(1, r.progress / 100));
        const rx = leftPad + ratio * trackW;

        ctx.strokeStyle = theme.laneBorder;
        ctx.beginPath();
        ctx.moveTo(8, yTop + laneH);
        ctx.lineTo(width - 8, yTop + laneH);
        ctx.stroke();

        ctx.globalAlpha = 0.25;
        ctx.fillStyle = r.color;
        ctx.fillRect(leftPad, yMid - 4, Math.max(2, rx - leftPad), 8);
        ctx.globalAlpha = 1;

        ctx.fillStyle = i === 0 ? '#FACC15' : '#E2E8F0';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const rankPrefix = `${i + 1}. `;
        const maxLabelW = leftPad - 18;
        let label = rankPrefix + r.name;
        if (ctx.measureText(label).width > maxLabelW) {
          while (label.length > 4 && ctx.measureText(label + '…').width > maxLabelW) {
            label = label.slice(0, -1);
          }
          label += '…';
        }
        ctx.fillText(label, 10, yMid);

        const bob = r.finishedTime === null && simStateRef.current.status === 'racing'
          ? Math.sin(elapsed * 9 + i) * 1.5
          : 0;
        ctx.font = `${Math.min(16, Math.max(12, laneH * 0.65))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(r.emoji, rx, yMid + bob);
      }

      // Crowd Swarm Radar
      const swarmTop = topSectionH + 4;
      const swarmH = Math.max(40, height - swarmTop - 8);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
      ctx.fillRect(8, swarmTop, width - 16, swarmH);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.strokeRect(8, swarmTop, width - 16, swarmH);

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`CROWD RADAR (${total.toLocaleString()} RACERS)`, 14, swarmTop + 4);

      const innerTop = swarmTop + 16;
      const innerH = Math.max(16, swarmH - 20);
      const dotR = total > 600 ? 1.8 : total > 150 ? 2.4 : 3;

      for (let i = 0; i < total; i++) {
        const r = racers[i];
        const ratio = Math.max(0, Math.min(1, r.progress / 100));
        const dx = leftPad + ratio * trackW;
        const dy = innerTop + ((i + 0.5) / total) * innerH;
        ctx.fillStyle = r.color;
        ctx.fillRect(dx - dotR, dy - dotR, dotR * 2, dotR * 2);
      }
    }

    ctx.restore();
  }, [theme]);

  // Keep canvas DPR-scaled via ResizeObserver
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const updateSize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const count = activeEntrants.length;
      const desiredH =
        count <= 6
          ? Math.max(210, count * 42 + 16)
          : count <= 20
          ? Math.min(460, Math.max(250, count * 24 + 16))
          : 360;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(desiredH * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${desiredH}px`;
      canvasSizeRef.current = { width: w, height: desiredH, dpr };
      drawCanvas();
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro) ro.observe(wrap);
    window.addEventListener('resize', updateSize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [activeEntrants.length, drawCanvas]);

  // Sync idle preview when activeEntrants change while idle
  useEffect(() => {
    if (simStateRef.current.status === 'idle') {
      racersRef.current = buildSimRacers(activeEntrants);
      syncLiveUi(true);
      drawCanvas();
    }
  }, [activeEntrants, buildSimRacers, drawCanvas, syncLiveUi]);

  const finishRaceNow = useCallback(
    (skipRemaining = false) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const racers = racersRef.current;
      const elapsed = simStateRef.current.elapsedSec;
      if (skipRemaining) {
        // Resolve unfinished racers smoothly in deterministic order based on current progress + speed
        const unfinished = racers
          .filter((r) => r.finishedTime === null)
          .sort((a, b) => b.progress - a.progress || b.baseSpeed - a.baseSpeed);
        unfinished.forEach((r, idx) => {
          const remainingPct = Math.max(0.5, 100 - r.progress);
          const estTime = Math.max(elapsed, simStateRef.current.durationSec) + (remainingPct / 100) * 1.2 + idx * 0.001;
          r.progress = 100;
          r.finishedTime = estTime;
        });
      }
      const ranked = rankRacers(racers).map((r, idx) => ({
        id: r.id,
        name: r.name,
        color: r.color,
        emoji: r.emoji,
        progress: r.progress,
        finishedTime: r.finishedTime,
        rank: idx + 1,
      }));
      simStateRef.current.status = 'finished';
      setRaceStatus('finished');
      setElapsedSec(simStateRef.current.elapsedSec);
      setAllResults(ranked);
      setTopLeaderboard(ranked.slice(0, 12));
      setResultsPageLimit(50);
      drawCanvas();

      if (removeWinnerAfterDraw && ranked.length > 0) {
        eliminateEntrantsByIds([ranked[0].id]);
      }
    },
    [drawCanvas, removeWinnerAfterDraw, eliminateEntrantsByIds]
  );

  // Delta-time animation loop
  const stepFrame = useCallback(
    (ts) => {
      if (simStateRef.current.status !== 'racing') return;
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(Math.max((ts - lastTsRef.current) / 1000, 0), 0.1);
      lastTsRef.current = ts;

      const sim = simStateRef.current;
      sim.elapsedSec += dt;
      const T = Math.max(1, sim.durationSec);
      const racers = racersRef.current;
      const u = sim.elapsedSec / T;

      // Compute lead progress to gently pace race so leader finishes right at ~T seconds
      let maxProg = 0;
      for (let i = 0; i < racers.length; i++) {
        if (racers[i].progress > maxProg) maxProg = racers[i].progress;
      }

      let paceScale = 1;
      if (sim.firstFinishSec === null) {
        if (u < 0.98) {
          const expectedPct = u * 100;
          const lag = expectedPct - maxProg; // positive if behind schedule
          paceScale = Math.max(0.55, Math.min(1.85, 1 + lag * 0.035));
        } else {
          // Ensure leader crosses finish right around T
          const remaining = Math.max(1, 100 - maxProg);
          paceScale = Math.max(1.2, (remaining / 100) * (T / 0.25));
        }
      } else {
        paceScale = 1.35;
      }

      const basePctPerSec = 100 / T;

      for (let i = 0; i < racers.length; i++) {
        const r = racers[i];
        if (r.finishedTime !== null) continue;

        const wave =
          Math.sin(sim.elapsedSec * r.freq1 + r.phase1) * 0.24 +
          Math.cos(sim.elapsedSec * r.freq2 + r.phase2) * 0.18;
        const burstDist = Math.abs(u - r.burstAt);
        const burst = burstDist < 0.12 ? r.burstPower * (1 - burstDist / 0.12) : 0;
        const jitter = (cryptoRandomFloat() - 0.5) * 0.22;

        const speedFactor = Math.max(0.25, r.baseSpeed + wave + burst + jitter);
        const stepPct = basePctPerSec * speedFactor * paceScale * dt;
        const prevProg = r.progress;
        const nextProg = Math.min(100, prevProg + stepPct);
        r.progress = nextProg;

        if (nextProg >= 100 && prevProg < 100) {
          // Interpolate exact sub-frame crossing time to avoid ties!
          const frac = stepPct > 0 ? (100 - prevProg) / stepPct : 1;
          const exactFinish = sim.elapsedSec - dt * (1 - frac);
          r.finishedTime = Math.max(0.01, exactFinish);
          sim.finishedCount += 1;
          if (sim.firstFinishSec === null) {
            sim.firstFinishSec = exactFinish;
          }
        }
      }

      drawCanvas();
      syncLiveUi(false);

      // End cleanly once all finish, OR 1.25s after leader finishes (so a chosen 15s race finishes in ~15-16s!)
      const allFinished = sim.finishedCount >= racers.length;
      const postFinishGraceDone =
        sim.firstFinishSec !== null &&
        (sim.elapsedSec - sim.firstFinishSec >= 1.25 ||
          (racers.length <= 3 && allFinished));

      if (allFinished || postFinishGraceDone) {
        finishRaceNow(false);
        return;
      }

      rafRef.current = requestAnimationFrame(stepFrame);
    },
    [drawCanvas, finishRaceNow, syncLiveUi]
  );

  const startOrResumeRace = () => {
    if (activeEntrants.length < 2) return;
    if (raceStatus === 'racing') return;

    if (raceStatus === 'paused') {
      simStateRef.current.status = 'racing';
      setRaceStatus('racing');
      lastTsRef.current = null;
      rafRef.current = requestAnimationFrame(stepFrame);
      return;
    }

    // Fresh start (from idle or finished)
    const freshRacers = buildSimRacers(activeEntrants);
    racersRef.current = freshRacers;
    simStateRef.current = {
      status: 'racing',
      elapsedSec: 0,
      durationSec: Math.max(1, raceDuration),
      firstFinishSec: null,
      finishedCount: 0,
    };
    setAllResults([]);
    setElapsedSec(0);
    setRaceStatus('racing');
    setShowSetupPanel(false);
    lastTsRef.current = null;
    syncLiveUi(true);
    drawCanvas();
    rafRef.current = requestAnimationFrame(stepFrame);
  };

  const pauseRace = () => {
    if (raceStatus !== 'racing') return;
    simStateRef.current.status = 'paused';
    setRaceStatus('paused');
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    syncLiveUi(true);
  };

  const resetRace = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    racersRef.current = buildSimRacers(activeEntrants);
    simStateRef.current = {
      status: 'idle',
      elapsedSec: 0,
      durationSec: Math.max(1, raceDuration),
      firstFinishSec: null,
      finishedCount: 0,
    };
    setRaceStatus('idle');
    setElapsedSec(0);
    setAllResults([]);
    syncLiveUi(true);
    drawCanvas();
  };

  const handleSelectPreset = (sec) => {
    if (raceStatus === 'racing') return;
    setIsCustomDuration(false);
    setRaceDuration(sec);
    setCustomInput(String(sec));
    setCustomUnit('s');
  };

  const handleCustomDurationApply = (valStr, unitVal) => {
    setCustomInput(valStr);
    setCustomUnit(unitVal);
    const parsed = parseDurationSeconds(valStr, unitVal);
    setRaceDuration(parsed);
  };

  const filteredResults = useMemo(() => {
    const q = resultsSearch.trim().toLowerCase();
    if (!q) return allResults;
    return allResults.filter((r) => r.name.toLowerCase().includes(q));
  }, [allResults, resultsSearch]);

  const handleCopyResults = async () => {
    if (allResults.length === 0) return;
    const text = allResults
      .map(
        (r) =>
          `${r.rank}. ${r.name} — ${
            r.finishedTime !== null ? `${r.finishedTime.toFixed(2)}s` : `${r.progress.toFixed(1)}%`
          }`
      )
      .join('\n');
    const ok = await copyTextToClipboard(text);
    setCopyFeedback(ok ? 'Copied results!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyFeedback(''), 2500);
  };

  const handleExportResultsCsv = () => {
    if (allResults.length === 0) return;
    const header = 'Rank,Name,ProgressPct,FinishTimeSec';
    const rows = allResults.map((r) =>
      [
        r.rank,
        toCsvCell(r.name),
        r.progress.toFixed(2),
        r.finishedTime !== null ? r.finishedTime.toFixed(3) : '',
      ].join(',')
    );
    downloadTextFile(
      `${variant}-race-results.csv`,
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const winner = allResults[0] || null;
  const remainingSec = Math.max(0, raceDuration - elapsedSec);

  return (
    <div
      className={`relative w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl sm:text-3xl shrink-0">{theme.emoji}</span>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-black text-white truncate flex items-center gap-2">
              <span>{title}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
                {activeEntrants.length.toLocaleString()} Racers
              </span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSetupPanel((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>{showSetupPanel ? 'Hide Roster' : `Entrants (${activeEntrants.length.toLocaleString()})`}</span>
          </button>

          {raceStatus === 'racing' ? (
            <button
              type="button"
              onClick={pauseRace}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={activeEntrants.length < 2}
              onClick={startOrResumeRace}
              className={`min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r ${theme.accentGradient} text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-40 active:scale-95`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{raceStatus === 'paused' ? 'Resume' : raceStatus === 'finished' ? 'Race Again' : 'Start Race'}</span>
            </button>
          )}

          {(raceStatus === 'racing' || raceStatus === 'paused') && (
            <button
              type="button"
              onClick={() => finishRaceNow(true)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer"
              title="Instant Finish (Skip)"
            >
              <SkipForward className="w-4 h-4" />
              <span className="hidden sm:inline">Skip</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetRace}
            aria-label="Reset Race"
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {typeof onClose === 'function' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Uncapped Duration Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-white/10 rounded-xl p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mr-1">
            <Timer className="w-3.5 h-3.5" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            Duration:
          </span>
          {DURATION_PRESETS.map((p) => {
            const active = !isCustomDuration && Math.abs(raceDuration - p.seconds) < 0.01;
            return (
              <button
                key={p.label}
                type="button"
                disabled={raceStatus === 'racing' || raceStatus === 'paused'}
                onClick={() => handleSelectPreset(p.seconds)}
                className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer disabled:opacity-45 ${
                  active
                    ? 'text-slate-950 border-transparent'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
                style={active ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            disabled={raceStatus === 'racing' || raceStatus === 'paused'}
            onClick={() => setIsCustomDuration(true)}
            className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer disabled:opacity-45 ${
              isCustomDuration
                ? 'text-slate-950 border-transparent'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
            style={isCustomDuration ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
          >
            Custom
          </button>
        </div>

        {isCustomDuration && (
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <input
              type="text"
              inputMode="decimal"
              value={customInput}
              disabled={raceStatus === 'racing' || raceStatus === 'paused'}
              onChange={(e) => handleCustomDurationApply(e.target.value, customUnit)}
              placeholder="e.g. 12.5 or 2:30"
              className="min-h-[40px] w-28 sm:w-32 bg-slate-950 border border-white/20 rounded-lg px-2.5 text-xs font-mono text-white outline-none focus:border-[var(--ed-accent,#38BDF8)]"
            />
            <select
              value={customUnit}
              disabled={raceStatus === 'racing' || raceStatus === 'paused'}
              onChange={(e) => handleCustomDurationApply(customInput, e.target.value)}
              className="min-h-[40px] bg-slate-950 border border-white/20 rounded-lg px-2 text-xs font-mono text-white outline-none cursor-pointer"
            >
              <option value="s">sec</option>
              <option value="m">min</option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-3 text-xs font-mono ml-auto">
          <span className="text-slate-400">
            Target: <strong className="text-white">{formatDuration(raceDuration)}</strong>
          </span>
          <span className="text-sky-300 font-bold">
            {raceStatus === 'racing' || raceStatus === 'paused'
              ? `${elapsedSec.toFixed(1)}s (${formatDuration(remainingSec)} left)`
              : `${elapsedSec.toFixed(1)}s`}
          </span>
        </div>
      </div>

      {/* Expandable Entrant Manager */}
      <AnimatePresence>
        {showSetupPanel && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <BulkEntrantManager
              entrants={entrants}
              onChange={setEntrants}
              disabled={raceStatus === 'racing' || raceStatus === 'paused'}
              showEliminationControls
              removeWinnerAfterDraw={removeWinnerAfterDraw}
              onToggleRemoveWinner={setRemoveWinnerAfterDraw}
              onRestoreEliminated={restoreAllEntrants}
              storageWarning={storageWarning}
              itemLabel="Racer"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Track Canvas + Live Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-w-0">
        <div
          ref={canvasWrapRef}
          className="lg:col-span-3 w-full min-w-0 rounded-xl overflow-hidden border border-white/15 bg-slate-950 relative"
        >
          <canvas ref={canvasRef} className="block w-full touch-pan-y" />
        </div>

        {/* Live Top-12 Standings */}
        <div className="bg-slate-900/75 border border-white/10 rounded-xl p-3 flex flex-col gap-2.5 min-w-0">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              <span>{activeEntrants.length > 12 ? 'Top 12 Leaders' : 'Live Standings'}</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              {simStateRef.current.finishedCount}/{activeEntrants.length}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 max-h-[300px] overflow-y-auto pr-1">
            {topLeaderboard.map((r) => (
              <div
                key={r.id}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs border ${
                  r.rank === 1
                    ? 'bg-yellow-500/15 border-yellow-400/35'
                    : 'bg-slate-950/90 border-white/10'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                      r.rank === 1
                        ? 'bg-yellow-400 text-black'
                        : r.rank === 2
                        ? 'bg-slate-300 text-black'
                        : r.rank === 3
                        ? 'bg-amber-700 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {r.rank}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: r.color }}
                  />
                  <span className="truncate font-medium text-white">{r.name}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-300 shrink-0">
                  {r.finishedTime !== null
                    ? `${r.finishedTime.toFixed(2)}s`
                    : `${Math.round(r.progress)}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results & Full Finish Order Banner */}
      {raceStatus === 'finished' && winner && (
        <div className="rounded-2xl border border-yellow-400/30 bg-slate-900/90 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center text-2xl shrink-0">
                🏆
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-yellow-400">
                  {theme.finishText}
                </span>
                <h3 className="text-lg sm:text-2xl font-black text-white truncate">
                  {winner.name}
                </h3>
                <p className="text-xs font-mono text-slate-400">
                  Finished 1st of {allResults.length.toLocaleString()} in{' '}
                  {winner.finishedTime !== null
                    ? `${winner.finishedTime.toFixed(2)}s`
                    : `${elapsedSec.toFixed(2)}s`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {copyFeedback && (
                <span className="text-xs font-mono text-emerald-400">{copyFeedback}</span>
              )}
              <button
                type="button"
                onClick={handleCopyResults}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Order</span>
              </button>
              <button
                type="button"
                onClick={handleExportResultsCsv}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .CSV</span>
              </button>
            </div>
          </div>

          {/* Podium Top 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {allResults.slice(0, 3).map((r, idx) => (
              <div
                key={r.id}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${
                  idx === 0
                    ? 'bg-yellow-500/15 border-yellow-400/40'
                    : 'bg-slate-950/75 border-white/10'
                }`}
              >
                <span className="text-xl shrink-0">{MEDALS[idx]}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{r.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {r.finishedTime !== null
                      ? `${r.finishedTime.toFixed(2)}s`
                      : `${r.progress.toFixed(1)}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full Finish Order (Searchable + Paginated) */}
          {allResults.length > 3 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-300">
                  Full Finish Order ({allResults.length.toLocaleString()})
                </span>
                <div className="relative flex-1 min-w-[160px] max-w-xs">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={resultsSearch}
                    onChange={(e) => {
                      setResultsSearch(e.target.value);
                      setResultsPageLimit(50);
                    }}
                    placeholder="Find racer rank..."
                    className="w-full min-h-[38px] bg-slate-950 border border-white/15 rounded-xl pl-8 pr-3 text-xs font-mono text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              <div className="max-h-[200px] overflow-y-auto space-y-1 pr-1">
                {filteredResults.slice(0, resultsPageLimit).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-950/80 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-slate-400 w-9 shrink-0">#{r.rank}</span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: r.color }}
                      />
                      <span className="truncate text-white">{r.name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">
                      {r.finishedTime !== null
                        ? `${r.finishedTime.toFixed(2)}s`
                        : `${r.progress.toFixed(1)}%`}
                    </span>
                  </div>
                ))}
                {filteredResults.length > resultsPageLimit && (
                  <button
                    type="button"
                    onClick={() => setResultsPageLimit((n) => n + 50)}
                    className="w-full min-h-[40px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold text-white cursor-pointer"
                  >
                    Show +50 more ({(filteredResults.length - resultsPageLimit).toLocaleString()} left)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
