import React, { useState } from 'react';
import { GitCommit, Layers, ArrowRight, RefreshCw } from 'lucide-react';

const DATASETS = {
  traffic: {
    title: 'Web Traffic Flow',
    nodes: [
      { id: 'in1', name: 'Direct Search', col: 0, y: 30, h: 110, color: '#38BDF8' },
      { id: 'in2', name: 'Organic SEO', col: 0, y: 160, h: 130, color: '#818CF8' },
      { id: 'in3', name: 'Social Ads', col: 0, y: 310, h: 80, color: '#F472B6' },

      { id: 'mid1', name: 'Landing Page', col: 1, y: 50, h: 170, color: '#34D399' },
      { id: 'mid2', name: 'Blog & Content', col: 1, y: 240, h: 150, color: '#FBBF24' },

      { id: 'out1', name: 'Paid Customers', col: 2, y: 70, h: 190, color: '#10B981' },
      { id: 'out2', name: 'Bounce / Drop', col: 2, y: 280, h: 130, color: '#F87171' },
    ],
    links: [
      { source: 'in1', target: 'mid1', value: 85 },
      { source: 'in2', target: 'mid1', value: 75 },
      { source: 'in2', target: 'mid2', value: 55 },
      { source: 'in3', target: 'mid2', value: 75 },
      { source: 'mid1', target: 'out1', value: 125 },
      { source: 'mid1', target: 'out2', value: 35 },
      { source: 'mid2', target: 'out1', value: 65 },
      { source: 'mid2', target: 'out2', value: 65 },
    ]
  },
  energy: {
    title: 'Clean Energy Grid',
    nodes: [
      { id: 'in1', name: 'Solar Farm', col: 0, y: 30, h: 120, color: '#FBBF24' },
      { id: 'in2', name: 'Wind Turbine', col: 0, y: 170, h: 110, color: '#38BDF8' },
      { id: 'in3', name: 'Hydroelectric', col: 0, y: 300, h: 90, color: '#60A5FA' },

      { id: 'mid1', name: 'Grid Substation', col: 1, y: 60, h: 180, color: '#A78BFA' },
      { id: 'mid2', name: 'Battery Storage', col: 1, y: 260, h: 120, color: '#34D399' },

      { id: 'out1', name: 'Residential', col: 2, y: 60, h: 160, color: '#F472B6' },
      { id: 'out2', name: 'Industrial', col: 2, y: 240, h: 140, color: '#FB923C' },
    ],
    links: [
      { source: 'in1', target: 'mid1', value: 90 },
      { source: 'in1', target: 'mid2', value: 30 },
      { source: 'in2', target: 'mid1', value: 80 },
      { source: 'in3', target: 'mid1', value: 70 },
      { source: 'in3', target: 'mid2', value: 20 },
      { source: 'mid1', target: 'out1', value: 130 },
      { source: 'mid1', target: 'out2', value: 110 },
      { source: 'mid2', target: 'out1', value: 30 },
      { source: 'mid2', target: 'out2', value: 20 },
    ]
  }
};

export default function InteractiveSankeyFlow({ className = '' }) {
  const [datasetKey, setDatasetKey] = useState('traffic');
  const [hoveredLink, setHoveredLink] = useState(null);

  const dataset = DATASETS[datasetKey];
  const colX = [60, 320, 580];

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl gap-4 ${className}`}>
      {/* Top Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitCommit className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Interactive Sankey Data Flow</h3>
        </div>

        {/* Dataset Switcher */}
        <div className="flex bg-slate-800 rounded-lg p-1 text-xs">
          {Object.entries(DATASETS).map(([k, d]) => (
            <button
              key={k}
              onClick={() => { setDatasetKey(k); setHoveredLink(null); }}
              className={`px-3 py-1.5 rounded-md transition ${datasetKey === k ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {d.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main SVG Viewport */}
      <div className="relative overflow-x-auto bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex justify-center">
        <svg width="680" height="430" className="overflow-visible select-none">
          {/* Column Background Guides */}
          {['Source Inputs', 'Processing Hub', 'Final Destinations'].map((label, idx) => (
            <g key={idx}>
              <text x={colX[idx] + 8} y="16" fill="#64748B" fontSize="10" fontWeight="600" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}

          {/* Render Stream Bezier Paths */}
          {dataset.links.map((link, idx) => {
            const s = dataset.nodes.find(n => n.id === link.source);
            const t = dataset.nodes.find(n => n.id === link.target);
            if (!s || !t) return null;

            const x1 = colX[s.col] + 16;
            const y1 = s.y + s.h / 2;
            const x2 = colX[t.col];
            const y2 = t.y + t.h / 2;

            const isHovered = hoveredLink === idx;
            const isDimmed = hoveredLink !== null && !isHovered;

            const strokeW = Math.max(2, link.value * 0.45);
            const path = `M ${x1} ${y1} C ${x1 + 110} ${y1}, ${x2 - 110} ${y2}, ${x2} ${y2}`;

            return (
              <g key={idx}>
                <path
                  d={path}
                  fill="none"
                  stroke={isHovered ? s.color : s.color + '40'}
                  strokeWidth={strokeW}
                  onMouseEnter={() => setHoveredLink(idx)}
                  onMouseLeave={() => setHoveredLink(null)}
                  className={`transition-all duration-300 cursor-pointer ${isDimmed ? 'opacity-20' : 'opacity-90 hover:opacity-100'}`}
                />
              </g>
            );
          })}

          {/* Render Node Blocks */}
          {dataset.nodes.map(node => (
            <g key={node.id} transform={`translate(${colX[node.col]}, ${node.y})`}>
              <rect
                width="16"
                height={node.h}
                rx="4"
                fill={node.color}
                className="shadow-lg stroke-white/20 stroke-1"
              />
              <text
                x={node.col === 2 ? -8 : 24}
                y={node.h / 2}
                fill="#F1F5F9"
                fontSize="11"
                fontWeight="600"
                textAnchor={node.col === 2 ? 'end' : 'start'}
                dominantBaseline="central"
              >
                {node.name}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-xs text-slate-400 p-1">
        <div className="text-slate-500 text-[11px]">Hover streams to trace volumetric data propagation pathways</div>
        {hoveredLink !== null && (
          <div className="text-cyan-400 font-semibold font-mono">
            Flow Volume: {dataset.links[hoveredLink].value} units
          </div>
        )}
      </div>
    </div>
  );
}
