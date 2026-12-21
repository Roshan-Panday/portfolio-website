import React, { useState, useMemo } from 'react';
import { Calendar, Flame, Palette, Sparkles, RefreshCw, Trophy } from 'lucide-react';

const THEMES = {
  github: { name: 'GitHub Green', colors: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] },
  cyberpunk: { name: 'Cyberpunk Purple', colors: ['#0f051d', '#3b136f', '#7d2ae8', '#a855f7', '#e0a6ff'] },
  fire: { name: 'Solar Fire', colors: ['#1f0500', '#661400', '#cc3300', '#ff6600', '#ffcc00'] },
  ocean: { name: 'Ocean Breeze', colors: ['#031625', '#08415c', '#0077b6', '#00b4d8', '#90e0ef'] },
};

function generatePreset(pattern) {
  const cells = [];
  const now = new Date();

  for (let i = 363; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);

    let count = 0;
    const dayOfWeek = d.getDay();

    if (pattern === 'grind') {
      count = dayOfWeek >= 1 && dayOfWeek <= 5 ? Math.floor(Math.random() * 12) + 2 : Math.floor(Math.random() * 3);
    } else if (pattern === 'weekend') {
      count = dayOfWeek === 0 || dayOfWeek === 6 ? Math.floor(Math.random() * 15) + 5 : Math.floor(Math.random() * 2);
    } else if (pattern === 'sprint') {
      count = i < 90 ? Math.floor(Math.random() * 18) + 4 : Math.floor(Math.random() * 4);
    } else {
      // Constant Flow
      count = Math.floor(Math.random() * 10) + 3;
    }
    cells.push({ date: d.toISOString().split('T')[0], count });
  }
  return cells;
}

export default function InteractiveHeatmapStudio({ className = '' }) {
  const [themeKey, setThemeKey] = useState('github');
  const [pattern, setPattern] = useState('grind');
  const [gridData, setGridData] = useState(() => generatePreset('grind'));
  const [hoveredCell, setHoveredCell] = useState(null);

  const theme = THEMES[themeKey];

  const getColorLevel = (count) => {
    if (count === 0) return theme.colors[0];
    if (count <= 3) return theme.colors[1];
    if (count <= 7) return theme.colors[2];
    if (count <= 12) return theme.colors[3];
    return theme.colors[4];
  };

  const totalContributions = useMemo(() => gridData.reduce((acc, c) => acc + c.count, 0), [gridData]);

  // Calculate streak count
  const streak = useMemo(() => {
    let currentStreak = 0;
    let maxStreak = 0;
    for (let i = 0; i < gridData.length; i++) {
      if (gridData[i].count > 0) {
        currentStreak++;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }
    return maxStreak;
  }, [gridData]);

  const handleCellClick = (idx) => {
    setGridData(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], count: copy[idx].count + 3 };
      return copy;
    });
  };

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl gap-5 ${className}`}>
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Contribution Heatmap Studio</h3>
        </div>

        {/* Pattern & Theme Selectors */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Theme Selector */}
          <div className="flex items-center gap-1.5 bg-slate-800 rounded-lg px-2 py-1 border border-slate-700">
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={themeKey}
              onChange={e => setThemeKey(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              {Object.entries(THEMES).map(([k, t]) => (
                <option key={k} value={k} className="bg-slate-900 text-slate-200">{t.name}</option>
              ))}
            </select>
          </div>

          {/* Preset Buttons */}
          {['grind', 'weekend', 'sprint', 'flow'].map(p => (
            <button
              key={p}
              onClick={() => {
                setPattern(p);
                setGridData(generatePreset(p));
              }}
              className={`px-2.5 py-1 rounded-lg transition capitalize ${pattern === p ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Grid Viewport */}
      <div className="relative overflow-x-auto p-4 bg-slate-950/60 rounded-xl border border-slate-800 select-none">
        <div className="flex flex-col gap-1.5 min-w-[720px]">
          {/* Days Label Header */}
          <div className="flex justify-between text-[10px] text-slate-500 font-mono px-1">
            <span>Jan</span>
            <span>Mar</span>
            <span>May</span>
            <span>Jul</span>
            <span>Sep</span>
            <span>Nov</span>
            <span>Dec</span>
          </div>

          {/* 7 Days x 52 Weeks Grid */}
          <div className="grid grid-flow-col grid-rows-7 gap-1.5">
            {gridData.map((cell, idx) => (
              <div
                key={cell.date + idx}
                onClick={() => handleCellClick(idx)}
                onMouseEnter={() => setHoveredCell(cell)}
                onMouseLeave={() => setHoveredCell(null)}
                style={{ backgroundColor: getColorLevel(cell.count) }}
                className="w-3.5 h-3.5 rounded-sm cursor-pointer hover:ring-2 hover:ring-white transition transform hover:scale-125 shadow-sm"
              />
            ))}
          </div>
        </div>

        {/* Hover Date Tooltip Card */}
        {hoveredCell && (
          <div className="absolute top-2 right-4 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg text-xs text-slate-200 shadow-xl backdrop-blur">
            <strong className="text-emerald-400">{hoveredCell.count} contributions</strong> on {hoveredCell.date}
          </div>
        )}
      </div>

      {/* Footer Statistics & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-6">
          <div>Total: <strong className="text-emerald-400 font-mono text-sm">{totalContributions.toLocaleString()}</strong> commits</div>
          <div>Avg: <strong className="text-cyan-400 font-mono text-sm">{(totalContributions / 364).toFixed(1)}</strong> / day</div>
          <div className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Streak: <strong className="text-amber-400 font-mono text-sm">{streak}</strong> days</span>
          </div>
        </div>

        {/* Theme Intensity Legend */}
        <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
          <span>Less</span>
          {theme.colors.map((c, i) => (
            <span key={i} style={{ backgroundColor: c }} className="w-3 h-3 rounded-sm border border-white/5" />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
