import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Pause, RotateCcw, Search, Zap, Info, Sliders } from 'lucide-react';

const DEFAULT_NODES = [
  { id: '1', label: 'React.js', group: 'Frontend', radius: 14, color: '#61DAFB' },
  { id: '2', label: 'Node.js', group: 'Backend', radius: 14, color: '#68A063' },
  { id: '3', label: 'TypeScript', group: 'Language', radius: 12, color: '#3178C6' },
  { id: '4', label: 'Tailwind CSS', group: 'Frontend', radius: 10, color: '#38BDF8' },
  { id: '5', label: 'GraphQL', group: 'API', radius: 12, color: '#E535AB' },
  { id: '6', label: 'PostgreSQL', group: 'Database', radius: 13, color: '#336791' },
  { id: '7', label: 'Redis', group: 'Database', radius: 11, color: '#DC382D' },
  { id: '8', label: 'Docker', group: 'DevOps', radius: 12, color: '#2496ED' },
  { id: '9', label: 'Kubernetes', group: 'DevOps', radius: 11, color: '#326CE5' },
  { id: '10', label: 'WebAudio API', group: 'Browser', radius: 10, color: '#F7DF1E' },
  { id: '11', label: 'Three.js', group: 'Graphics', radius: 12, color: '#0055FF' },
  { id: '12', label: 'Zustand', group: 'Frontend', radius: 10, color: '#443E38' },
];

const DEFAULT_LINKS = [
  { source: '1', target: '3', weight: 1.5 },
  { source: '1', target: '4', weight: 1.2 },
  { source: '1', target: '5', weight: 1.0 },
  { source: '1', target: '11', weight: 0.8 },
  { source: '1', target: '12', weight: 1.4 },
  { source: '2', target: '3', weight: 1.6 },
  { source: '2', target: '6', weight: 1.5 },
  { source: '2', target: '7', weight: 1.3 },
  { source: '2', target: '5', weight: 1.1 },
  { source: '8', target: '2', weight: 1.4 },
  { source: '8', target: '9', weight: 1.8 },
  { source: '10', target: '1', weight: 0.9 },
];

export default function NodeNetworkGraph({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  const [isRunning, setIsRunning] = useState(true);
  const [repulsion, setRepulsion] = useState(1200);
  const [attraction, setAttraction] = useState(0.04);
  const [restLength, setRestLength] = useState(90);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);

  const nodesRef = useRef([]);
  const linksRef = useRef([]);
  const draggedNodeRef = useRef(null);

  // Initialize node physics coordinates in a circle
  const initGraph = useCallback(() => {
    const w = containerRef.current?.clientWidth || 800;
    const h = containerRef.current?.clientHeight || 450;

    nodesRef.current = DEFAULT_NODES.map((n, idx) => {
      const angle = (idx / DEFAULT_NODES.length) * Math.PI * 2;
      const r = 130 + Math.random() * 30;
      return {
        ...n,
        x: w / 2 + Math.cos(angle) * r,
        y: h / 2 + Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        isPinned: false,
      };
    });

    linksRef.current = DEFAULT_LINKS.map(l => ({ ...l }));
  }, []);

  useEffect(() => {
    initGraph();
  }, [initGraph]);

  // Main Canvas Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width || 800;
      canvas.height = Math.max(450, rect.height || 450);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Dark glassmorphic canvas background
      ctx.fillStyle = '#090D16';
      ctx.fillRect(0, 0, w, h);

      // Grid lines background
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const nodes = nodesRef.current;
      const links = linksRef.current;

      if (isRunning) {
        // 1. Repulsion force between all node pairs (Coulomb's Law)
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const n1 = nodes[i];
            const n2 = nodes[j];
            let dx = n2.x - n1.x;
            let dy = n2.y - n1.y;
            let distSq = dx * dx + dy * dy + 100;
            let dist = Math.sqrt(distSq);
            let force = repulsion / distSq;
            let fx = (dx / dist) * force;
            let fy = (dy / dist) * force;

            if (!n1.isPinned) { n1.vx -= fx; n1.vy -= fy; }
            if (!n2.isPinned) { n2.vx += fx; n2.vy += fy; }
          }
        }

        // 2. Attraction along link edges (Hooke's Law)
        for (let l of links) {
          const s = nodes.find(n => n.id === l.source);
          const t = nodes.find(n => n.id === l.target);
          if (!s || !t) continue;

          let dx = t.x - s.x;
          let dy = t.y - s.y;
          let dist = Math.sqrt(dx * dx + dy * dy) || 1;
          let delta = dist - restLength;
          let force = delta * attraction * (l.weight || 1.0);
          let fx = (dx / dist) * force;
          let fy = (dy / dist) * force;

          if (!s.isPinned) { s.vx += fx; s.vy += fy; }
          if (!t.isPinned) { t.vx -= fx; t.vy -= fy; }
        }

        // 3. Center gravity pull & velocity damping
        const cx = w / 2;
        const cy = h / 2;
        for (let n of nodes) {
          if (n.isPinned) continue;

          n.vx += (cx - n.x) * 0.002;
          n.vy += (cy - n.y) * 0.002;

          n.vx *= 0.88;
          n.vy *= 0.88;

          n.x += n.vx;
          n.y += n.vy;

          // Boundary clamp
          n.x = Math.max(n.radius + 15, Math.min(w - n.radius - 15, n.x));
          n.y = Math.max(n.radius + 15, Math.min(h - n.radius - 15, n.y));
        }
      }

      // Render Links
      links.forEach(l => {
        const s = nodes.find(n => n.id === l.source);
        const t = nodes.find(n => n.id === l.target);
        if (!s || !t) return;

        const isHighlighted =
          searchQuery &&
          (s.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.label.toLowerCase().includes(searchQuery.toLowerCase()));

        const isConnectedToSelected = selectedNode && (s.id === selectedNode.id || t.id === selectedNode.id);

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);

        if (isHighlighted || isConnectedToSelected) {
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#38BDF8';
          ctx.shadowBlur = 8;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = Math.max(1, l.weight || 1);
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // Render Nodes
      nodes.forEach(n => {
        const isMatch = searchQuery && n.label.toLowerCase().includes(searchQuery.toLowerCase());
        const isSelected = selectedNode?.id === n.id;

        // Halo / Glow
        if (isMatch || isSelected) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + 8, 0, Math.PI * 2);
          ctx.fillStyle = (n.color || '#38BDF8') + '40';
          ctx.fill();
        }

        // Node Circle
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = isSelected ? 18 : 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.stroke();

        // Node Label
        ctx.fillStyle = '#F8FAFC';
        ctx.font = `${isSelected ? 'bold ' : ''}11px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + n.radius + 14);
      });

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [isRunning, repulsion, attraction, restLength, searchQuery, selectedNode]);

  // Touch and Pointer Coordinates Scaler
  const getScaledCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    const { x, y } = getScaledCanvasCoords(e);
    const clicked = nodesRef.current.find(
      n => Math.hypot(n.x - x, n.y - y) <= n.radius + 8
    );

    if (clicked) {
      draggedNodeRef.current = clicked;
      clicked.isPinned = true;
      setSelectedNode(clicked);
    } else {
      setSelectedNode(null);
    }
  };

  const handlePointerMove = (e) => {
    if (!draggedNodeRef.current) return;
    const { x, y } = getScaledCanvasCoords(e);
    draggedNodeRef.current.x = x;
    draggedNodeRef.current.y = y;
  };

  const handlePointerUp = () => {
    if (draggedNodeRef.current) {
      draggedNodeRef.current.isPinned = false;
      draggedNodeRef.current = null;
    }
  };

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl ${className}`}>
      {/* Top Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-sm md:text-base">Node Network Graph</h3>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search node..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-cyan-500 w-36 md:w-48"
            />
          </div>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
            title={isRunning ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isRunning ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={initGraph}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
            title="Reset Positions"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Canvas Area */}
      <div ref={containerRef} className="relative w-full h-[450px] cursor-grab active:cursor-grabbing select-none">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block"
        />

        {/* Selected Node Details Card */}
        {selectedNode && (
          <div className="absolute top-4 left-4 bg-slate-950/90 border border-slate-800 p-3 rounded-lg text-xs text-slate-300 backdrop-blur shadow-xl space-y-1">
            <div className="font-semibold text-cyan-400 text-sm">{selectedNode.label}</div>
            <div className="text-slate-400">Group: <span className="text-slate-200">{selectedNode.group}</span></div>
            <div className="text-slate-400">
              Connections: <span className="text-emerald-400 font-semibold">{linksRef.current.filter(l => l.source === selectedNode.id || l.target === selectedNode.id).length}</span>
            </div>
          </div>
        )}
      </div>

      {/* Physics Sliders Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span>Repulsion Force</span>
            <span className="text-cyan-400 font-mono">{repulsion}</span>
          </div>
          <input
            type="range"
            min="200"
            max="3000"
            step="100"
            value={repulsion}
            onChange={e => setRepulsion(Number(e.target.value))}
            className="accent-cyan-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span>Attraction Strength</span>
            <span className="text-cyan-400 font-mono">{attraction.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0.01"
            max="0.1"
            step="0.005"
            value={attraction}
            onChange={e => setAttraction(Number(e.target.value))}
            className="accent-cyan-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span>Link Rest Length</span>
            <span className="text-cyan-400 font-mono">{restLength}px</span>
          </div>
          <input
            type="range"
            min="40"
            max="180"
            step="5"
            value={restLength}
            onChange={e => setRestLength(Number(e.target.value))}
            className="accent-cyan-500"
          />
        </div>
      </div>
    </div>
  );
}
