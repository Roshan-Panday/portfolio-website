import React, { useState } from 'react';
import { Shield, Sliders, Users, Award, RotateCcw } from 'lucide-react';

const PRESET_PROFILES = {
  architect: {
    name: 'Full-Stack Architect',
    stats: { Frontend: 88, Backend: 95, Architecture: 92, UIUX: 75, DevOps: 90, Testing: 85 }
  },
  frontend: {
    name: 'Frontend Wizard',
    stats: { Frontend: 98, Backend: 70, Architecture: 80, UIUX: 95, DevOps: 65, Testing: 82 }
  },
  systems: {
    name: 'Systems Engineer',
    stats: { Frontend: 60, Backend: 98, Architecture: 95, UIUX: 50, DevOps: 95, Testing: 92 }
  },
  ai: {
    name: 'AI Researcher',
    stats: { Frontend: 65, Backend: 90, Architecture: 88, UIUX: 60, DevOps: 75, Testing: 80 }
  }
};

export default function RadarChartStudio({ className = '' }) {
  const [activeProfile, setActiveProfile] = useState('architect');
  const [stats, setStats] = useState(PRESET_PROFILES.architect.stats);
  const [compareProfile, setCompareProfile] = useState('frontend');
  const [showCompare, setShowCompare] = useState(true);

  const keys = Object.keys(stats);
  const numAxes = keys.length;
  const radius = 120;
  const cx = 160;
  const cy = 160;

  const getCoordinates = (value, index) => {
    const angle = (Math.PI * 2 / numAxes) * index - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  const polygonPoints = keys.map((k, i) => {
    const pt = getCoordinates(stats[k], i);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const comparePoints = keys.map((k, i) => {
    const val = PRESET_PROFILES[compareProfile]?.stats[k] || 50;
    const pt = getCoordinates(val, i);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const overallRating = Math.round(Object.values(stats).reduce((a, b) => a + b, 0) / keys.length);

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl gap-5 ${className}`}>
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Multi-Axis Skill Radar Studio</h3>
        </div>

        {/* Profile Selectors */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {Object.entries(PRESET_PROFILES).map(([k, p]) => (
            <button
              key={k}
              onClick={() => { setActiveProfile(k); setStats({ ...p.stats }); }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg transition cursor-pointer ${activeProfile === k ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
            >
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStats({ ...PRESET_PROFILES[activeProfile].stats })}
            aria-label="Reset Radar Stats"
            className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Radar & Tuning Sliders Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* SVG Radar Chart Viewport */}
        <div className="flex flex-col items-center justify-center bg-slate-950/60 p-4 rounded-xl border border-slate-800 relative">
          {/* Overall Rating Badge */}
          <div className="absolute top-3 left-3 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-lg text-xs flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Power Rating:</span>
            <strong className="text-cyan-400 font-mono text-sm">{overallRating}</strong>
          </div>

          <svg viewBox="0 0 320 320" className="w-full max-w-[300px] aspect-square overflow-visible my-4">
            {/* Concentric Grid Rings (25%, 50%, 75%, 100%) */}
            {[0.25, 0.5, 0.75, 1.0].map((level, idx) => {
              const points = keys.map((_, i) => {
                const pt = getCoordinates(100 * level, i);
                return `${pt.x},${pt.y}`;
              }).join(' ');
              return (
                <polygon key={idx} points={points} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              );
            })}

            {/* Radial Spokes & Axis Text Labels */}
            {keys.map((k, i) => {
              const pt = getCoordinates(100, i);
              const labelPt = getCoordinates(120, i);
              return (
                <g key={k}>
                  <line x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <text
                    x={labelPt.x}
                    y={labelPt.y}
                    fill="#94A3B8"
                    fontSize="10"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {k}
                  </text>
                </g>
              );
            })}

            {/* Side-by-Side Comparison Polygon Overlay */}
            {showCompare && compareProfile !== activeProfile && (
              <polygon
                points={comparePoints}
                fill="rgba(249, 115, 22, 0.2)"
                stroke="#F97316"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}

            {/* Active Profile Polygon */}
            <polygon
              points={polygonPoints}
              fill="rgba(6, 182, 212, 0.35)"
              stroke="#06B6D4"
              strokeWidth="2.5"
              className="transition-all duration-300"
            />

            {/* Data Vertex Bullets */}
            {keys.map((k, i) => {
              const pt = getCoordinates(stats[k], i);
              return (
                <circle
                  key={k}
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#06B6D4"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>

          {/* Comparison Toggle Legend */}
          <div className="flex items-center gap-4 text-xs mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-cyan-500 rounded-sm" />
              <span className="text-slate-200 font-semibold">{PRESET_PROFILES[activeProfile].name}</span>
            </div>
            {showCompare && (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-orange-500 rounded-sm" />
                <span className="text-slate-400">{PRESET_PROFILES[compareProfile].name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Stat Sliders Control Column */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Stat Tuning Controls</h4>

            {/* Comparison Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <input
                type="checkbox"
                id="compareToggle"
                checked={showCompare}
                onChange={e => setShowCompare(e.target.checked)}
                className="accent-cyan-500 rounded"
              />
              <label htmlFor="compareToggle" className="cursor-pointer">Compare</label>
              {showCompare && (
                <select
                  value={compareProfile}
                  onChange={e => setCompareProfile(e.target.value)}
                  className="bg-slate-800 text-slate-200 border border-slate-700 rounded px-2 py-0.5 ml-1"
                >
                  {Object.entries(PRESET_PROFILES).map(([k, p]) => (
                    <option key={k} value={k}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {keys.map((k) => (
            <div key={k} className="flex flex-col gap-1 text-xs bg-slate-950/40 p-2 rounded-lg border border-slate-800/80">
              <div className="flex justify-between text-slate-400">
                <span className="font-semibold text-slate-300">{k}</span>
                <span className="text-cyan-400 font-mono font-bold">{stats[k]} pts</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={stats[k]}
                onChange={e => setStats({ ...stats, [k]: Number(e.target.value) })}
                className="accent-cyan-500"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
