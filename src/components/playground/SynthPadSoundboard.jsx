import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Disc, Sliders } from 'lucide-react';

const PADS = [
  { id: 'kick', name: 'Kick', type: 'Drum', color: 'from-red-500 to-rose-700', border: 'border-red-500', note: 'Sub Sweep' },
  { id: 'snare', name: 'Snare', type: 'Drum', color: 'from-amber-500 to-orange-700', border: 'border-amber-500', note: 'Snap & Noise' },
  { id: 'hihat', name: 'Hi-Hat', type: 'Perc', color: 'from-yellow-400 to-amber-600', border: 'border-yellow-400', note: 'High Choke' },
  { id: 'sub', name: 'Sub Bass', type: 'Bass', color: 'from-purple-600 to-indigo-800', border: 'border-purple-500', note: '41.2Hz Sine' },
  { id: 'lead', name: 'Lead Synth', type: 'Synth', color: 'from-cyan-400 to-blue-600', border: 'border-cyan-400', note: 'Saw + Sweep' },
  { id: 'pluck', name: 'Pluck Synth', type: 'Synth', color: 'from-emerald-400 to-teal-600', border: 'border-emerald-400', note: 'C5 Damped' },
  { id: 'chord', name: 'Maj Chord', type: 'Pad', color: 'from-pink-500 to-purple-600', border: 'border-pink-500', note: 'C Major Triad' },
  { id: 'fx', name: 'Laser FX', type: 'FX', color: 'from-fuchsia-500 to-rose-600', border: 'border-fuchsia-500', note: 'FM Pitch Sweep' }
];

const PRESETS = {
  synthwave: [
    [true, false, false, false, true, false, false, false], // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [true, true, true, true, true, true, true, true],       // Hi-Hat
    [true, false, false, true, true, false, false, true],   // Sub Bass
    [true, false, true, false, true, false, true, false],   // Lead
    [false, true, false, true, false, true, false, true],   // Pluck
    [true, false, false, false, true, false, false, false], // Chord
    [false, false, false, true, false, false, false, true]    // FX
  ],
  house: [
    [true, false, false, false, true, false, false, false], // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [false, true, false, true, false, true, false, true],   // Hi-Hat
    [true, false, true, false, true, false, true, false],   // Sub Bass
    [false, false, true, false, false, true, false, false], // Lead
    [true, false, false, true, false, false, true, false], // Pluck
    [true, false, false, false, true, false, false, false], // Chord
    [false, false, false, false, false, false, false, true]  // FX
  ],
  empty: Array(8).fill(null).map(() => Array(8).fill(false))
};

export default function SynthPadSoundboard() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [currentStep, setCurrentStep] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [activePads, setActivePads] = useState({});
  const [grid, setGrid] = useState(() => PRESETS.synthwave);
  const [activePreset, setActivePreset] = useState('synthwave');

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const analyserRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);
  const padTimersRef = useRef([]);

  // Initialize Web Audio Context
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;

      master.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      analyserRef.current = analyser;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Update volume
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Audio synthesis functions
  const playSound = useCallback((padId) => {
    const ctx = getAudioContext();
    if (!ctx || !masterGainRef.current) return;

    const now = ctx.currentTime;
    const dest = masterGainRef.current;

    // Visual trigger highlight
    setActivePads(prev => ({ ...prev, [padId]: true }));
    const tid = setTimeout(() => {
      padTimersRef.current = padTimersRef.current.filter(id => id !== tid);
      setActivePads(prev => ({ ...prev, [padId]: false }));
    }, 150);
    padTimersRef.current.push(tid);

    switch (padId) {
      case 'kick': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.15);
        gain.gain.setValueAtTime(1.0, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }
      case 'snare': {
        // Noise + Pitch sweep
        const bufferSize = ctx.sampleRate * 0.15;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.7, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(dest);

        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);
        oscGain.gain.setValueAtTime(0.6, now);
        oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(oscGain);
        oscGain.connect(dest);

        noise.start(now);
        noise.stop(now + 0.15);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      case 'hihat': {
        const bufferSize = ctx.sampleRate * 0.05;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 7000;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        noise.start(now);
        noise.stop(now + 0.05);
        break;
      }
      case 'sub': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(41.2, now); // E1
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
      case 'lead': {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now); // A4
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 0.08);
        filter.frequency.exponentialRampToValueAtTime(800, now + 0.25);

        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case 'pluck': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case 'chord': {
        const freqs = [261.63, 329.63, 392.00]; // C4 major chord
        freqs.forEach(f => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 0.35);
        });
        break;
      }
      case 'fx': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.3);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      default:
        break;
    }
  }, [getAudioContext]);

  // Audio spectrum visualizer animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      animFrameRef.current = requestAnimationFrame(render);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!analyserRef.current) {
        ctx.fillStyle = '#334155';
        ctx.font = '12px sans-serif';
        ctx.fillText('Audio Spectrum Visualizer (Tap Pad to Start)', 10, 20);
        return;
      }

      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;
        const hue = (i / bufferLength) * 280 + 180;
        ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };

    render();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Sequencer loop execution
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const stepDuration = (60 / Math.max(40, bpm) / 2) * 1000; // 8th note interval

    timerRef.current = setInterval(() => {
      const nextStep = (stepRef.current + 1) % 8;
      stepRef.current = nextStep;
      setCurrentStep(nextStep);
      PADS.forEach((pad, padIdx) => {
        if (grid[padIdx][nextStep]) {
          playSound(pad.id);
        }
      });
    }, stepDuration);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, bpm, grid, playSound]);

  // Clean up AudioContext & timers on unmount
  useEffect(() => {
    return () => {
      padTimersRef.current.forEach(clearTimeout);
      padTimersRef.current = [];
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleStep = (padIdx, stepIdx) => {
    setGrid(prev => {
      const next = prev.map(row => [...row]);
      next[padIdx][stepIdx] = !next[padIdx][stepIdx];
      return next;
    });
  };

  const loadPreset = (presetKey) => {
    setActivePreset(presetKey);
    setGrid(PRESETS[presetKey]);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent flex items-center gap-2">
            <Disc className="w-7 h-7 text-cyan-400 animate-spin-slow" />
            SynthPad & Loop Sequencer
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time Web Audio synthesizer soundboard & 8-step rhythm sequencer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 shadow-lg ${
              isPlaying
                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-950/50'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-950/50'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            {isPlaying ? 'Pause Loop' : 'Play Loop'}
          </button>

          <button
            onClick={() => loadPreset('empty')}
            className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium border border-slate-700 text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Reset Grid
          </button>
        </div>
      </div>

      {/* Control Bar: BPM, Volume, Presets & Spectrum Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        {/* BPM & Volume Controls */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
              <span className="flex items-center gap-1"><Sliders className="w-3.5 h-3.5" /> TEMPO (BPM)</span>
              <span className="text-cyan-400 font-bold">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min="60"
              max="180"
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
              <span className="flex items-center gap-1">
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />} MASTER VOLUME
              </span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-1.5 rounded-lg border text-xs ${isMuted ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              >
                {isMuted ? 'Muted' : 'Mute'}
              </button>
            </div>
          </div>
        </div>

        {/* Presets Selector */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> BEAT PRESETS
          </label>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(PRESETS).map((key) => (
              <button
                key={key}
                onClick={() => loadPreset(key)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize border transition-all ${
                  activePreset === key
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-sm shadow-cyan-900/40'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Spectrum Canvas */}
        <div className="flex flex-col justify-between">
          <span className="text-xs font-mono text-slate-400 mb-1">AUDIO SPECTRUM</span>
          <canvas
            ref={canvasRef}
            width={280}
            height={70}
            className="w-full h-[70px] bg-slate-900 rounded-lg border border-slate-800 shadow-inner"
          />
        </div>
      </div>

      {/* Synth Pads Grid */}
      <div>
        <h3 className="text-xs font-mono text-slate-400 mb-3 tracking-wider">LIVE SYNTH PADS (TRIGGER ON CLICK)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PADS.map((pad) => {
            const isActive = activePads[pad.id];
            return (
              <button
                key={pad.id}
                onClick={() => playSound(pad.id)}
                className={`relative overflow-hidden group p-4 rounded-xl border text-left transition-all duration-100 ${
                  isActive
                    ? `scale-95 border-white bg-gradient-to-br ${pad.color} text-white shadow-lg shadow-cyan-500/30`
                    : `bg-slate-800/90 hover:bg-slate-800 ${pad.border} text-slate-200 hover:scale-[1.02]`
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900/60 text-slate-300 border border-slate-700/50">
                    {pad.type}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-3">
                  <div className="font-bold text-base">{pad.name}</div>
                  <div className="text-[11px] text-slate-400 group-hover:text-slate-300 transition-colors">
                    {pad.note}
                  </div>
                </div>
                {isActive && (
                  <span className="absolute inset-0 bg-white/20 animate-ping pointer-events-none rounded-xl" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 8-Step Sequencer Grid */}
      <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono text-slate-400 tracking-wider">8-STEP RHYTHM MATRIX</h3>
          <div className="flex items-center gap-1 font-mono text-xs text-slate-400">
            <span>STEP:</span>
            {Array.from({ length: 8 }).map((_, idx) => (
              <span
                key={idx}
                className={`w-6 text-center font-bold rounded ${
                  currentStep === idx && isPlaying ? 'bg-cyan-500 text-slate-950' : 'text-slate-500'
                }`}
              >
                {idx + 1}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-2 overflow-x-auto">
          {PADS.map((pad, padIdx) => (
            <div key={pad.id} className="flex items-center gap-2 min-w-[500px]">
              <div className="w-28 flex-shrink-0 text-xs font-semibold text-slate-300 truncate flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${pad.color}`} />
                {pad.name}
              </div>

              <div className="grid grid-cols-8 gap-1.5 flex-grow">
                {Array.from({ length: 8 }).map((_, stepIdx) => {
                  const isSet = grid[padIdx][stepIdx];
                  const isCurrent = currentStep === stepIdx && isPlaying;
                  return (
                    <button
                      key={stepIdx}
                      onClick={() => toggleStep(padIdx, stepIdx)}
                      className={`h-9 rounded-lg border transition-all duration-150 flex items-center justify-center ${
                        isCurrent ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950' : ''
                      } ${
                        isSet
                          ? `bg-gradient-to-r ${pad.color} border-transparent text-white shadow-md shadow-slate-950`
                          : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-600'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isSet ? 'bg-white' : 'bg-slate-700'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
