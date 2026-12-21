import React, { useRef, useEffect, useState } from 'react';
import { Cpu, AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';

export default function TimelineMetricsGraph({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [isLive, setIsLive] = useState(true);
  const [cpuHistory, setCpuHistory] = useState(() => Array(60).fill(32));
  const [ramHistory, setRamHistory] = useState(() => Array(60).fill(48));
  const [netHistory, setNetHistory] = useState(() => Array(60).fill(15));
  const [hoverIndex, setHoverIndex] = useState(null);
  const [containerWidth, setContainerWidth] = useState(800);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect?.width || 800);
      if (w > 0) setContainerWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Live telemetry pulse
  useEffect(() => {
    if (!isLive) return;

    const timer = setInterval(() => {
      setCpuHistory(prev => {
        const last = prev[prev.length - 1];
        // Introduce random spikes occasionally
        const spike = Math.random() > 0.88 ? Math.random() * 35 : 0;
        const nextVal = Math.min(99, Math.max(12, last + (Math.random() - 0.48) * 16 + spike));
        return [...prev.slice(1), nextVal];
      });

      setRamHistory(prev => {
        const last = prev[prev.length - 1];
        const nextVal = Math.min(95, Math.max(25, last + (Math.random() - 0.49) * 6));
        return [...prev.slice(1), nextVal];
      });

      setNetHistory(prev => {
        const last = prev[prev.length - 1];
        const nextVal = Math.min(80, Math.max(5, last + (Math.random() - 0.48) * 12));
        return [...prev.slice(1), nextVal];
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLive]);

  // Render Sparklines on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    const rect = container.getBoundingClientRect();
    const w = (canvas.width = rect.width || 800);
    const h = (canvas.height = 280);

    // Canvas Background
    ctx.fillStyle = '#070A14';
    ctx.fillRect(0, 0, w, h);

    // Horizontal Grid Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(level => {
      const y = h * level;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });

    const step = w / 59;

    // Helper to draw a single sparkline stream
    const drawSparkline = (data, color, strokeWidth = 2) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;

      data.forEach((val, i) => {
        const x = i * step;
        const y = h - (val / 100) * (h - 40) - 20;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    // Render CPU (Red), RAM (Blue), Network (Cyan)
    drawSparkline(cpuHistory, '#EF4444', 2.5);
    drawSparkline(ramHistory, '#3B82F6', 2);
    drawSparkline(netHistory, '#06B6D4', 1.5);

    // Render Hover Vertical Marker
    if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < 60) {
      const x = hoverIndex * step;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [cpuHistory, ramHistory, netHistory, hoverIndex, containerWidth]);

  // Scaled Canvas Pointer Move
  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const scaleX = canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scaleX;

    const step = canvas.width / 59;
    const idx = Math.round(x / step);
    if (idx >= 0 && idx < 60) {
      setHoverIndex(idx);
    }
  };

  const latestCpu = cpuHistory[cpuHistory.length - 1];
  const latestRam = ramHistory[ramHistory.length - 1];
  const latestNet = netHistory[netHistory.length - 1];

  const isHighLoad = latestCpu > 85;

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl gap-4 ${className}`}>
      {/* Top Controls Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cpu className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Real-Time Telemetry & CPU Monitor</h3>

          {/* High Load Threshold Warning Badge */}
          {isHighLoad && (
            <span className="flex items-center gap-1 bg-red-500/20 text-red-400 text-xs px-2.5 py-1 rounded-md font-bold animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> High CPU Load ({latestCpu.toFixed(0)}%)
            </span>
          )}
        </div>

        {/* Play/Pause & Reset */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLive(!isLive)}
            className="min-w-[40px] min-h-[40px] p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition flex items-center justify-center cursor-pointer"
            title={isLive ? 'Pause Feed' : 'Resume Telemetry'}
          >
            {isLive ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setCpuHistory(Array(60).fill(32));
              setRamHistory(Array(60).fill(48));
              setNetHistory(Array(60).fill(15));
            }}
            aria-label="Reset Telemetry"
            className="min-w-[40px] min-h-[40px] p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Telemetry Display */}
      <div ref={containerRef} className="w-full bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden relative">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIndex(null)}
          className="w-full block h-[280px]"
        />

        {/* Hover Inspect Tooltip */}
        {hoverIndex !== null && (
          <div className="absolute top-3 left-3 bg-slate-950/95 border border-slate-800 p-2.5 rounded-lg text-xs font-mono text-slate-300 shadow-xl backdrop-blur">
            <div className="text-slate-400 text-[10px] mb-1">Time: {60 - hoverIndex}s ago</div>
            <div>CPU: <strong className="text-red-400">{cpuHistory[hoverIndex]?.toFixed(1)}%</strong></div>
            <div>RAM: <strong className="text-blue-400">{ramHistory[hoverIndex]?.toFixed(1)}%</strong></div>
            <div>NET: <strong className="text-cyan-400">{netHistory[hoverIndex]?.toFixed(1)} MB/s</strong></div>
          </div>
        )}
      </div>

      {/* Stream Metrics Legend & Live Readouts */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500 rounded-full" />
            <span>CPU Load: <strong className="text-slate-100 font-mono">{latestCpu.toFixed(1)}%</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-blue-500 rounded-full" />
            <span>Memory RAM: <strong className="text-slate-100 font-mono">{latestRam.toFixed(1)}%</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-cyan-400 rounded-full" />
            <span>Network I/O: <strong className="text-slate-100 font-mono">{latestNet.toFixed(1)} MB/s</strong></span>
          </div>
        </div>

        <div className="text-slate-500 text-[11px] font-mono">Rolling 60s Buffer • 1Hz Sampling</div>
      </div>
    </div>
  );
}
