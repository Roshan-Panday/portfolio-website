import React, { useEffect, useState } from 'react';
import { Terminal, CheckCircle2, Cpu } from 'lucide-react';

export function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [isDone, setIsDone] = useState(false);

  const bootSteps = [
    { text: "INITIALIZING HARDWARE: NVIDIA GeForce RTX 3070 Ti detected...", delay: 200, pct: 15 },
    { text: "LOADING SYSTEM KERNEL: Roshan OS v2.4 (System Architect Edition)", delay: 500, pct: 30 },
    { text: "INITIALIZING WEBGL 2.0: Three.js 3D Mesh Shaders & Particle Pipelines", delay: 900, pct: 50 },
    { text: "BOOTING PHYSICS ENGINE: 2D Skill Canvas & Spatial Repulsion Matrix", delay: 1300, pct: 70 },
    { text: "LOADING DATASET: 14 Projects, 4 Atelier Services & Recruiter Engine", delay: 1700, pct: 88 },
    { text: "SYSTEM READY: Welcome to Roshan Panday's Personal Portfolio", delay: 2100, pct: 100 }
  ];

  useEffect(() => {
    let timeouts = [];

    bootSteps.forEach((step) => {
      const t = setTimeout(() => {
        setLogs((prev) => [...prev, step.text]);
        setProgress(step.pct);
        if (step.pct === 100) {
          setTimeout(() => {
            setIsDone(true);
            if (onComplete) onComplete();
          }, 400);
        }
      }, step.delay);
      timeouts.push(t);
    });

    return () => timeouts.forEach((t) => clearTimeout(t));
  }, []);

  if (isDone) return null;

  return (
    <div id="boot" className="fixed inset-0 z-[99999] bg-[#020209] text-[#00d4ff] flex flex-col justify-between p-6 md:p-12 font-mono select-none">
      {/* Background grid lines */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00d4ff]/5 to-transparent pointer-events-none animate-pulse" />

      {/* Header info */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#00d4ff]/20 pb-4 text-xs md:text-sm">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-[#00d4ff] animate-pulse" />
          <span className="font-bold tracking-widest uppercase">ROSHAN_OS // BOOT_SEQUENCE</span>
        </div>
        <div className="flex items-center gap-4 text-gray-400">
          <span className="hidden sm:inline">HARDWARE: RTX 3070 Ti</span>
          <span className="text-[#00ff88]">STATUS: ONLINE</span>
        </div>
      </div>

      {/* Terminal logs body */}
      <div className="relative z-10 my-auto max-w-3xl w-full mx-auto space-y-3 text-xs md:text-sm font-mono leading-relaxed">
        {logs.map((log, index) => (
          <div key={index} className="flex items-start gap-3 text-gray-300">
            <span className="text-[#00d4ff] font-bold">&gt;</span>
            <span className="flex-1">{log}</span>
            <CheckCircle2 className="w-4 h-4 text-[#00ff88] shrink-0 mt-0.5" />
          </div>
        ))}
        {progress < 100 && (
          <div className="flex items-center gap-2 text-[#00d4ff] animate-pulse">
            <span>&gt;</span>
            <span>EXECUTING_SYSTEM_BOOT...</span>
          </div>
        )}
      </div>

      {/* Footer & Progress bar */}
      <div className="relative z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="flex justify-between items-center text-xs md:text-sm font-bold">
          <span className="text-gray-400">COMPILING CORE ASSETS</span>
          <span className="text-[#00d4ff]">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-[#0a0a1a] rounded-full overflow-hidden border border-[#00d4ff]/30 p-0.5">
          <div
            id="bbar"
            className="h-full bg-gradient-to-r from-[#00d4ff] via-[#7b00ff] to-[#ff006e] rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(0,212,255,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          onClick={() => {
            setIsDone(true);
            if (onComplete) onComplete();
          }}
          className="text-xs text-gray-500 hover:text-[#00d4ff] transition-colors block text-center w-full pt-2 cursor-pointer"
        >
          [ Click to Skip Boot ]
        </button>
      </div>
    </div>
  );
}
