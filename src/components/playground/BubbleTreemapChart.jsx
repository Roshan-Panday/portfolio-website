import React, { useState } from 'react';
import { PieChart, Grid, Circle, ZoomIn, ArrowLeft } from 'lucide-react';

const CATEGORIES_DATA = [
  {
    id: 'frontend',
    name: 'Frontend Frameworks',
    color: '#38BDF8',
    totalValue: 310,
    items: [
      { id: 'react', name: 'React.js', value: 95, color: '#61DAFB' },
      { id: 'next', name: 'Next.js', value: 88, color: '#000000' },
      { id: 'vue', name: 'Vue.js', value: 72, color: '#42B883' },
      { id: 'tailwind', name: 'Tailwind CSS', value: 55, color: '#38BDF8' },
    ]
  },
  {
    id: 'backend',
    name: 'Backend & APIs',
    color: '#10B981',
    totalValue: 280,
    items: [
      { id: 'node', name: 'Node.js', value: 90, color: '#68A063' },
      { id: 'python', name: 'Python / FastApi', value: 85, color: '#3776AB' },
      { id: 'graphql', name: 'GraphQL API', value: 65, color: '#E535AB' },
      { id: 'go', name: 'Go Microservices', value: 40, color: '#00ADD8' },
    ]
  },
  {
    id: 'databases',
    name: 'Databases & Storage',
    color: '#F59E0B',
    totalValue: 240,
    items: [
      { id: 'postgres', name: 'PostgreSQL', value: 88, color: '#336791' },
      { id: 'redis', name: 'Redis Cache', value: 78, color: '#DC382D' },
      { id: 'mongo', name: 'MongoDB', value: 44, color: '#47A248' },
      { id: 'vector', name: 'Pinecone Vector', value: 30, color: '#7000FF' },
    ]
  },
  {
    id: 'devops',
    name: 'Cloud & Infrastructure',
    color: '#8B5CF6',
    totalValue: 210,
    items: [
      { id: 'docker', name: 'Docker', value: 85, color: '#2496ED' },
      { id: 'k8s', name: 'Kubernetes', value: 65, color: '#326CE5' },
      { id: 'aws', name: 'AWS Cloud', value: 60, color: '#FF9900' },
    ]
  }
];

export default function BubbleTreemapChart({ className = '' }) {
  const [mode, setMode] = useState('bubbles'); // 'bubbles' | 'treemap'
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  // Active items being displayed (either root categories or sub-items)
  const displayItems = selectedCategory
    ? selectedCategory.items
    : CATEGORIES_DATA.map(c => ({ id: c.id, name: c.name, value: c.totalValue, color: c.color, isCategory: true, ref: c }));

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl gap-4 ${className}`}>
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {selectedCategory ? (
            <button
              onClick={() => setSelectedCategory(null)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs rounded-lg transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-cyan-400" />
              <h3 className="font-semibold text-slate-100 text-sm md:text-base">Hierarchical Packing Bubble & Treemap</h3>
            </div>
          )}

          {selectedCategory && (
            <span className="text-xs text-slate-300 font-bold bg-slate-800 px-2.5 py-1 rounded-md">
              {selectedCategory.name}
            </span>
          )}
        </div>

        {/* View Mode Switcher */}
        <div className="flex bg-slate-800 p-1 rounded-lg text-xs">
          <button
            onClick={() => setMode('bubbles')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md transition ${mode === 'bubbles' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Circle className="w-3.5 h-3.5" />
            <span>Bubbles</span>
          </button>
          <button
            onClick={() => setMode('treemap')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md transition ${mode === 'treemap' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Treemap</span>
          </button>
        </div>
      </div>

      {/* Main Content Viewport */}
      <div className="min-h-[380px] bg-slate-950/60 rounded-xl border border-slate-800 p-4 sm:p-6 flex items-center justify-center relative overflow-hidden select-none">
        {mode === 'bubbles' ? (
          /* Circle Packing Bubble View */
          <div className="flex flex-wrap gap-6 items-center justify-center max-w-2xl">
            {displayItems.map(item => {
              const size = Math.min(160, Math.max(70, Math.sqrt(item.value) * 10));
              return (
                <div
                  key={item.id}
                  onClick={() => item.isCategory && setSelectedCategory(item.ref)}
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    backgroundColor: item.color + '25',
                    borderColor: item.color,
                    boxShadow: `0 0 20px ${item.color}30`
                  }}
                  className={`rounded-full border-2 flex flex-col items-center justify-center p-3 text-center transition-all duration-300 transform hover:scale-110 ${item.isCategory ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className="text-xs font-bold text-slate-100 line-clamp-1">{item.name}</span>
                  <span className="text-[11px] text-cyan-400 font-mono font-semibold">{item.value} pts</span>
                  {item.isCategory && (
                    <span className="text-[9px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                      <ZoomIn className="w-2.5 h-2.5" /> Drill
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Treemap Grid Mode */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full h-full">
            {displayItems.map(item => (
              <div
                key={item.id}
                onClick={() => item.isCategory && setSelectedCategory(item.ref)}
                onMouseEnter={() => setHoveredItem(item)}
                onMouseLeave={() => setHoveredItem(null)}
                style={{
                  backgroundColor: item.color + '20',
                  borderColor: item.color
                }}
                className={`border rounded-xl p-4 flex flex-col justify-between hover:border-white transition-all duration-200 shadow-md ${item.isCategory ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-100">{item.name}</span>
                  {item.isCategory && <ZoomIn className="w-3.5 h-3.5 text-cyan-400 opacity-60" />}
                </div>

                <div className="flex flex-col">
                  <span className="text-lg font-black text-cyan-400 font-mono">{item.value}</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Weight Share</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Hover Item Tooltip */}
        {hoveredItem && (
          <div className="absolute bottom-3 right-3 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg text-xs text-slate-200 shadow-xl backdrop-blur">
            <strong>{hoveredItem.name}</strong> • Value: <span className="text-cyan-400 font-mono font-bold">{hoveredItem.value}</span>
          </div>
        )}
      </div>

      {/* Footer Instructions */}
      <div className="text-xs text-slate-500 text-center font-mono">
        Click category circles/cards to drill down into sub-component metrics
      </div>
    </div>
  );
}
