import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Copy, Check, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from './entrantUtils';

export default function MorphingBlobCanvas({ className = '' }) {
  const [vertexCount, setVertexCount] = useState(10);
  const [morphSpeed, setMorphSpeed] = useState(1.8);
  const [wobble, setWobble] = useState(35);
  const [baseRadius, setBaseRadius] = useState(120);
  const [copied, setCopied] = useState(false);
  const [svgPath, setSvgPath] = useState('');

  const pathRef = useRef(null);
  const currentPathRef = useRef('');
  const rafRef = useRef(null);
  const timeRef = useRef(0);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const cx = 200;
  const cy = 200;

  useEffect(() => {
    const render = () => {
      timeRef.current += 0.015 * morphSpeed;
      const t = timeRef.current;
      const points = [];

      for (let i = 0; i < vertexCount; i++) {
        const angle = (Math.PI * 2 * i) / vertexCount;
        const radius = baseRadius + Math.sin(angle * 3 + t) * wobble + Math.cos(angle * 2 - t * 0.8) * (wobble * 0.5);
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        points.push({ x, y });
      }

      // Build Smooth Catmull-Rom / Bezier Closed Path String
      let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length; i++) {
        const p0 = points[(i - 1 + points.length) % points.length];
        const p1 = points[i];
        const p2 = points[(i + 1) % points.length];
        const p3 = points[(i + 2) % points.length];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      path += ' Z';
      
      if (pathRef.current) {
        pathRef.current.setAttribute('d', path);
      }
      currentPathRef.current = path;

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [vertexCount, morphSpeed, wobble, baseRadius]);

  const copyPath = async () => {
    const latestPath = pathRef.current?.getAttribute('d') || currentPathRef.current || svgPath;
    if (latestPath) {
      setSvgPath(latestPath);
      const ok = await copyTextToClipboard(latestPath);
      if (ok) {
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const resetBlob = () => {
    setVertexCount(10);
    setMorphSpeed(1.8);
    setWobble(35);
    setBaseRadius(120);
  };

  return (
    <div className={`flex flex-col w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900/80 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Organic Morphing Blob & SVG Path Export</h3>
            <p className="text-xs text-slate-400">Sine noise radial vertex displacement & exportable vector paths</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetBlob}
            aria-label="Reset Blob"
            className="min-w-[44px] min-h-[44px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={copyPath}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Path!' : 'Copy SVG Path'}</span>
          </button>
        </div>
      </div>

      {/* SVG Blob Stage */}
      <div className="p-4 sm:p-8 bg-slate-950 flex items-center justify-center min-h-[300px] sm:min-h-[380px]">
        <svg viewBox="0 0 400 400" className="w-full max-w-[320px] aspect-square drop-shadow-2xl">
          <defs>
            <linearGradient id="blob-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="50%" stopColor="#7000FF" />
              <stop offset="100%" stopColor="#FF007F" />
            </linearGradient>
          </defs>
          <path ref={pathRef} d={svgPath || undefined} fill="url(#blob-grad)" opacity="0.85" />
        </svg>
      </div>

      {/* Control Panel */}
      <div className="p-4 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Vertex Count</span>
            <span className="text-pink-400 font-mono font-bold">{vertexCount}</span>
          </div>
          <input
            type="range"
            min="6"
            max="20"
            step="1"
            value={vertexCount}
            onChange={(e) => setVertexCount(Number(e.target.value))}
            className="w-full accent-pink-500 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Morph Animation Speed</span>
            <span className="text-cyan-400 font-mono font-bold">{morphSpeed.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4.0"
            step="0.1"
            value={morphSpeed}
            onChange={(e) => setMorphSpeed(Number(e.target.value))}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Wobble Amplitude</span>
            <span className="text-purple-400 font-mono font-bold">{wobble}px</span>
          </div>
          <input
            type="range"
            min="10"
            max="60"
            step="5"
            value={wobble}
            onChange={(e) => setWobble(Number(e.target.value))}
            className="w-full accent-purple-500 bg-slate-800 rounded-lg h-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-300 font-medium">
            <span>Base Radius</span>
            <span className="text-emerald-400 font-mono font-bold">{baseRadius}px</span>
          </div>
          <input
            type="range"
            min="80"
            max="160"
            step="5"
            value={baseRadius}
            onChange={(e) => setBaseRadius(Number(e.target.value))}
            className="w-full accent-emerald-400 bg-slate-800 rounded-lg h-2"
          />
        </div>
      </div>
    </div>
  );
}
