import React, { useState, useEffect, useRef } from 'react';
import { Compass, Play, RotateCcw } from 'lucide-react';

const ROWS = 12;
const COLS = 20;

export default function PathfinderPuzzle({ className = '' }) {
  const [grid, setGrid] = useState(() => createInitialGrid());
  const [algorithm, setAlgorithm] = useState('astar');
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);

  const searchTimerRef = useRef(null);
  const pathTimerRef = useRef(null);
  const isMountedRef = useRef(true);
  const isTouchingRef = useRef(false);
  const lastTouchedNodeRef = useRef(null);

  const clearTimers = () => {
    if (searchTimerRef.current) clearInterval(searchTimerRef.current);
    if (pathTimerRef.current) clearInterval(pathTimerRef.current);
    searchTimerRef.current = null;
    pathTimerRef.current = null;
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearTimers();
    };
  }, []);

  function createInitialGrid() {
    const nodes = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({
          row: r,
          col: c,
          isStart: r === 6 && c === 3,
          isEnd: r === 6 && c === 16,
          isWall: false,
          isVisited: false,
          isPath: false
        });
      }
      nodes.push(row);
    }
    return nodes;
  }

  const handleTileMouseDown = (r, c) => {
    if (isVisualizing) return;
    setIsMouseDown(true);
    toggleWall(r, c);
  };

  const handleTileMouseEnter = (r, c) => {
    if (!isMouseDown || isVisualizing) return;
    toggleWall(r, c);
  };

  const handleMouseUp = () => setIsMouseDown(false);

  const processTouch = (e) => {
    if (isVisualizing) return;
    const touch = e.touches[0];
    if (!touch) return;
    const elem = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!elem) return;
    const rowAttr = elem.getAttribute('data-row');
    const colAttr = elem.getAttribute('data-col');
    if (rowAttr !== null && colAttr !== null) {
      const r = parseInt(rowAttr, 10);
      const c = parseInt(colAttr, 10);
      const key = `${r}-${c}`;
      if (lastTouchedNodeRef.current !== key) {
        lastTouchedNodeRef.current = key;
        toggleWall(r, c);
      }
    }
  };

  const handleTouchStart = (e) => {
    if (isVisualizing) return;
    isTouchingRef.current = true;
    lastTouchedNodeRef.current = null;
    processTouch(e);
  };

  const handleTouchMove = (e) => {
    if (!isTouchingRef.current || isVisualizing) return;
    processTouch(e);
  };

  const handleTouchEnd = () => {
    isTouchingRef.current = false;
    lastTouchedNodeRef.current = null;
  };

  const toggleWall = (r, c) => {
    setGrid(prev => prev.map((row, ri) => row.map((node, ci) => {
      if (ri === r && ci === c && !node.isStart && !node.isEnd) {
        return { ...node, isWall: !node.isWall };
      }
      return node;
    })));
  };

  const runBFS = () => {
    const start = { r: 6, c: 3 };
    const end = { r: 6, c: 16 };

    const queue = [{ r: start.r, c: start.c, path: [] }];
    const visited = new Set([`${start.r}-${start.c}`]);
    const visitOrder = [];
    let shortestPath = null;

    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr.r === end.r && curr.c === end.c) {
        shortestPath = curr.path;
        break;
      }

      const neighbors = [
        { r: curr.r - 1, c: curr.c },
        { r: curr.r + 1, c: curr.c },
        { r: curr.r, c: curr.c - 1 },
        { r: curr.r, c: curr.c + 1 }
      ];

      for (const n of neighbors) {
        if (n.r >= 0 && n.r < ROWS && n.c >= 0 && n.c < COLS) {
          const key = `${n.r}-${n.c}`;
          if (!visited.has(key) && !grid[n.r][n.c].isWall) {
            visited.add(key);
            const newPath = [...curr.path, { r: n.r, c: n.c }];
            queue.push({ r: n.r, c: n.c, path: newPath });
            visitOrder.push({ r: n.r, c: n.c });
          }
        }
      }
    }

    return { visitOrder, shortestPath };
  };

  const runAStar = () => {
    const start = { r: 6, c: 3 };
    const end = { r: 6, c: 16 };

    const manhattan = (r, c) => Math.abs(r - end.r) + Math.abs(c - end.c);

    const openSet = [{ r: start.r, c: start.c, g: 0, f: manhattan(start.r, start.c), path: [] }];
    const visited = new Set();
    const visitOrder = [];
    let shortestPath = null;

    while (openSet.length > 0) {
      // Pick node with lowest f
      openSet.sort((a, b) => a.f - b.f);
      const curr = openSet.shift();
      const key = `${curr.r}-${curr.c}`;

      if (visited.has(key)) continue;
      visited.add(key);
      if (!(curr.r === start.r && curr.c === start.c)) {
        visitOrder.push({ r: curr.r, c: curr.c });
      }

      if (curr.r === end.r && curr.c === end.c) {
        shortestPath = curr.path;
        break;
      }

      const neighbors = [
        { r: curr.r - 1, c: curr.c },
        { r: curr.r + 1, c: curr.c },
        { r: curr.r, c: curr.c - 1 },
        { r: curr.r, c: curr.c + 1 }
      ];

      for (const n of neighbors) {
        if (n.r >= 0 && n.r < ROWS && n.c >= 0 && n.c < COLS) {
          const nKey = `${n.r}-${n.c}`;
          if (!visited.has(nKey) && !grid[n.r][n.c].isWall) {
            const g = curr.g + 1;
            const h = manhattan(n.r, n.c);
            openSet.push({ r: n.r, c: n.c, g, f: g + h, path: [...curr.path, { r: n.r, c: n.c }] });
          }
        }
      }
    }

    return { visitOrder, shortestPath };
  };

  const visualizePath = () => {
    if (isVisualizing) return;
    clearTimers();
    setIsVisualizing(true);

    // Clear previous search states first
    setGrid(prev => prev.map(row => row.map(node => ({ ...node, isVisited: false, isPath: false }))));

    const { visitOrder, shortestPath } = algorithm === 'astar' ? runAStar() : runBFS();

    let step = 0;
    searchTimerRef.current = setInterval(() => {
      if (!isMountedRef.current) return;
      if (step < visitOrder.length) {
        const { r, c } = visitOrder[step];
        setGrid(g => g.map((row, ri) => row.map((node, ci) => ri === r && ci === c ? { ...node, isVisited: true } : node)));
        step++;
      } else {
        if (searchTimerRef.current) clearInterval(searchTimerRef.current);
        searchTimerRef.current = null;
        if (shortestPath) {
          let pathStep = 0;
          pathTimerRef.current = setInterval(() => {
            if (!isMountedRef.current) return;
            if (pathStep < shortestPath.length) {
              const { r, c } = shortestPath[pathStep];
              setGrid(g => g.map((row, ri) => row.map((node, ci) => ri === r && ci === c ? { ...node, isPath: true } : node)));
              pathStep++;
            } else {
              if (pathTimerRef.current) clearInterval(pathTimerRef.current);
              pathTimerRef.current = null;
              if (isMountedRef.current) setIsVisualizing(false);
            }
          }, 30);
        } else {
          if (isMountedRef.current) setIsVisualizing(false);
        }
      }
    }, 20);
  };

  const resetGrid = () => {
    clearTimers();
    setGrid(createInitialGrid());
    setIsVisualizing(false);
  };

  return (
    <div onMouseUp={handleMouseUp} className={`relative w-full bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl flex flex-col items-center gap-4 ${className}`}>
      <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold">Pathfinder Visualizer</h2>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={algorithm}
            onChange={e => setAlgorithm(e.target.value)}
            disabled={isVisualizing}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
          >
            <option value="astar">A* Algorithm</option>
            <option value="bfs">BFS Algorithm</option>
          </select>
          <button onClick={visualizePath} disabled={isVisualizing} className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50">
            <Play className="w-3.5 h-3.5 fill-current" /> Visualize
          </button>
          <button onClick={resetGrid} className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white cursor-pointer">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="grid gap-1 bg-slate-900 p-3 rounded-xl border border-slate-800 select-none max-w-full overflow-x-auto touch-none"
      >
        {grid.map((row, ri) => (
          <div key={ri} className="flex gap-1">
            {row.map((node, ci) => {
              let bg = 'bg-slate-950 border-slate-800';
              if (node.isStart) bg = 'bg-emerald-500 border-emerald-400 font-bold text-[10px] text-black flex items-center justify-center';
              else if (node.isEnd) bg = 'bg-rose-500 border-rose-400 font-bold text-[10px] text-white flex items-center justify-center';
              else if (node.isWall) bg = 'bg-slate-700 border-slate-600';
              else if (node.isPath) bg = 'bg-yellow-400 border-yellow-300 shadow-[0_0_8px_rgba(250,204,21,0.8)]';
              else if (node.isVisited) bg = 'bg-indigo-900/60 border-indigo-500/30';

              return (
                <div
                  key={ci}
                  data-row={ri}
                  data-col={ci}
                  onMouseDown={() => handleTileMouseDown(ri, ci)}
                  onMouseEnter={() => handleTileMouseEnter(ri, ci)}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded border transition-colors cursor-pointer ${bg}`}
                >
                  {node.isStart && 'S'}
                  {node.isEnd && 'E'}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded" /> Start</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-rose-500 rounded" /> End</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-slate-700 rounded" /> Wall</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-indigo-900 rounded" /> Visited</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-400 rounded" /> Path</div>
      </div>
    </div>
  );
}

