import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Mic, Disc, Volume2, Play, Pause, Radio, Sliders } from 'lucide-react';

export default function AudioSpectrumVisualizer({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const synthTimerRef = useRef(null);
  const micStreamRef = useRef(null);
  const rafRef = useRef(null);

  const [inputSource, setInputSource] = useState('synth'); // 'synth' | 'mic'
  const [vizMode, setVizMode] = useState('bars'); // 'bars' | 'radial' | 'wave'
  const [isPlaying, setIsPlaying] = useState(false);
  const [smoothing, setSmoothing] = useState(0.8);
  const [gainBoost, setGainBoost] = useState(1.2);

  // Initialize Web Audio API Analyser
  const initAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 128; // 64 frequency bins
      analyserRef.current.smoothingTimeConstant = smoothing;
    }
  }, [smoothing]);

  // Stop Synth Beat
  const stopSynthBeat = useCallback(() => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  // Internal Synth Beat Loop
  const startSynthBeat = useCallback(() => {
    stopSynthBeat();
    initAudioCtx();
    const ctx = audioCtxRef.current;
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;
    if (ctx.state === 'suspended') ctx.resume();

    let step = 0;
    synthTimerRef.current = setInterval(() => {
      if (!analyser || ctx.state === 'closed') return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(analyser);

        const freq = step % 4 === 0 ? 80 : step % 2 === 0 ? 300 : 700 + Math.random() * 500;
        osc.type = step % 4 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.3 * gainBoost, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        step++;
      } catch (e) {
        // Handle audio context issues gracefully
      }
    }, 180);
  }, [initAudioCtx, stopSynthBeat, gainBoost]);

  // Toggle Live Microphone Input
  const toggleMic = async () => {
    initAudioCtx();
    const ctx = audioCtxRef.current;
    const analyser = analyserRef.current;

    if (inputSource === 'mic' && isPlaying) {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
        micStreamRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    try {
      stopSynthBeat();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const src = ctx.createMediaStreamSource(stream);
      src.connect(analyser);
      setInputSource('mic');
      setIsPlaying(true);
    } catch (err) {
      console.error('Microphone access denied:', err);
      // Fallback to synth if mic access denied
      setInputSource('synth');
      startSynthBeat();
      setIsPlaying(true);
    }
  };

  const handlePlayToggle = () => {
    if (inputSource === 'synth') {
      if (isPlaying) {
        stopSynthBeat();
        setIsPlaying(false);
      } else {
        startSynthBeat();
        setIsPlaying(true);
      }
    } else {
      toggleMic();
    }
  };

  // Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width || 800;
      canvas.height = Math.max(380, rect.height || 400);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const freqData = new Uint8Array(64);
    const waveData = new Uint8Array(128);

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Midnight dark background
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, w, h);

      if (analyserRef.current && isPlaying) {
        analyserRef.current.getByteFrequencyData(freqData);
        analyserRef.current.getByteTimeDomainData(waveData);
      }

      if (vizMode === 'bars') {
        // Mode 1: 64-Band Bar Spectrum
        const padding = 40;
        const availableW = w - padding * 2;
        const barWidth = availableW / 64;

        for (let i = 0; i < 64; i++) {
          const val = freqData[i] || (isPlaying ? Math.sin(Date.now() / 200 + i) * 15 + 20 : 4);
          const barHeight = Math.min(h - 80, (val / 255) * (h - 80) * gainBoost);
          const x = padding + i * barWidth;
          const y = h - 40 - barHeight;

          const grad = ctx.createLinearGradient(0, y, 0, h - 40);
          grad.addColorStop(0, '#00F0FF');
          grad.addColorStop(0.5, '#7000FF');
          grad.addColorStop(1, '#FF007F');

          ctx.fillStyle = grad;
          ctx.fillRect(x, y, Math.max(1, barWidth - 2), barHeight);

          // Top peak glowing dot
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x, Math.max(10, y - 4), Math.max(1, barWidth - 2), 2);
        }
      } else if (vizMode === 'radial') {
        // Mode 2: Circular Radial Spectrum
        const cx = w / 2;
        const cy = h / 2;
        const rInner = 65;

        // Center Pulsing Core
        const avgVal = isPlaying ? freqData.reduce((a, b) => a + b, 0) / 64 : 10;
        const corePulse = (avgVal / 255) * 20 * gainBoost;

        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(10, rInner - 10 + corePulse), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(112, 0, 255, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, rInner - 10, 0, Math.PI * 2);
        ctx.fillStyle = '#7000FF';
        ctx.shadowColor = '#00F0FF';
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;

        for (let i = 0; i < 64; i++) {
          const angle = (i / 64) * Math.PI * 2;
          const val = freqData[i] || (isPlaying ? Math.sin(Date.now() / 200 + i) * 15 + 20 : 4);
          const len = (val / 255) * 110 * gainBoost;

          const x1 = cx + Math.cos(angle) * rInner;
          const y1 = cy + Math.sin(angle) * rInner;
          const x2 = cx + Math.cos(angle) * (rInner + len);
          const y2 = cy + Math.sin(angle) * (rInner + len);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = `hsl(${(i * 5.6) % 360}, 100%, 60%)`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else {
        // Mode 3: Waveform Oscilloscope
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#00F0FF';
        ctx.shadowColor = '#00F0FF';
        ctx.shadowBlur = 10;

        const sliceWidth = w / 128;
        let x = 0;

        for (let i = 0; i < 128; i++) {
          const v = waveData[i] ? waveData[i] / 128.0 : 1.0;
          const y = (v * h) / 2;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [isPlaying, vizMode, gainBoost]);

  // Teardown Web Audio resources on component unmount
  useEffect(() => {
    return () => {
      stopSynthBeat();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl ${className}`}>
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Disc className={`w-5 h-5 text-cyan-400 ${isPlaying ? 'animate-spin' : ''}`} />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Real-Time Audio Spectrum Visualizer</h3>
        </div>

        {/* Mode Switcher & Source Toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-slate-800 rounded-lg p-1 text-xs">
            <button
              onClick={() => setVizMode('bars')}
              className={`px-2.5 py-1 rounded-md transition ${vizMode === 'bars' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Bars
            </button>
            <button
              onClick={() => setVizMode('radial')}
              className={`px-2.5 py-1 rounded-md transition ${vizMode === 'radial' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Radial
            </button>
            <button
              onClick={() => setVizMode('wave')}
              className={`px-2.5 py-1 rounded-md transition ${vizMode === 'wave' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Waveform
            </button>
          </div>

          <button
            onClick={() => {
              stopSynthBeat();
              setInputSource(inputSource === 'synth' ? 'mic' : 'synth');
              setIsPlaying(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg transition"
          >
            {inputSource === 'synth' ? <Radio className="w-3.5 h-3.5 text-purple-400" /> : <Mic className="w-3.5 h-3.5 text-pink-400" />}
            <span>{inputSource === 'synth' ? 'Synth Beat' : 'Live Mic'}</span>
          </button>

          <button
            onClick={handlePlayToggle}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold rounded-lg transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Audio' : 'Start Audio'}</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Visualizer Display */}
      <div ref={containerRef} className="relative w-full h-[400px]">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Spectrum Controls Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex flex-col gap-1 w-32">
            <span className="flex justify-between">
              <span>Smoothing</span>
              <span className="text-cyan-400 font-mono">{smoothing}</span>
            </span>
            <input
              type="range"
              min="0.1"
              max="0.95"
              step="0.05"
              value={smoothing}
              onChange={e => {
                const val = Number(e.target.value);
                setSmoothing(val);
                if (analyserRef.current) analyserRef.current.smoothingTimeConstant = val;
              }}
              className="accent-cyan-500"
            />
          </div>

          <div className="flex flex-col gap-1 w-32">
            <span className="flex justify-between">
              <span>Gain Boost</span>
              <span className="text-cyan-400 font-mono">{gainBoost.toFixed(1)}x</span>
            </span>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={gainBoost}
              onChange={e => setGainBoost(Number(e.target.value))}
              className="accent-cyan-500"
            />
          </div>
        </div>

        <div className="text-slate-500 text-[11px] font-mono">Web Audio API AnalyserNode • 64 FFT Bins</div>
      </div>
    </div>
  );
}
