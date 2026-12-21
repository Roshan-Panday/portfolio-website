import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Code2, PenTool, TrendingUp, BrainCircuit, Search } from 'lucide-react';

const RADIUS = 175;
const NODES = [
  {
    id: 'web',
    label: 'Web Dev',
    fullLabel: 'Website Design & Development',
    icon: Code2,
    color: '#00ff88',
    baseAngle: 0,
    description: 'High-impact business websites, ecommerce builds, landing pages, and custom web systems—architected for real performance.',
    tech: ['PHP CMS', 'React / Vite', 'Ecommerce', 'Page Speed']
  },
  {
    id: 'marketing',
    label: 'Marketing',
    fullLabel: 'Digital Marketing Strategy',
    icon: TrendingUp,
    color: '#00d4ff',
    baseAngle: 72,
    description: 'Lead-focused marketing systems for local businesses, tourism brands, service providers, and growing ecommerce stores.',
    tech: ['Sales Funnels', 'Lead Generation', 'Content Strategy', 'Growth']
  },
  {
    id: 'design',
    label: 'Creative',
    fullLabel: 'Logo Design & Video Editing',
    icon: PenTool,
    color: '#a78bfa',
    baseAngle: 144,
    description: 'Striking brand identities, YouTube thumbnails, reels, and high-retention video editing that commands immediate attention.',
    tech: ['Brand Identity', 'Thumbnail Design', 'Premiere Pro', 'After Effects']
  },
  {
    id: 'ai',
    label: 'AI / LLM',
    fullLabel: 'AI Architecture',
    icon: BrainCircuit,
    color: '#f59e0b',
    baseAngle: 216,
    description: 'Offline, private, and localized LLM integrations running on local RTX 3070 Ti. Zero cloud dependencies, sub-50ms latency.',
    tech: ['Local LLMs', 'Whisper STT', 'PyTorch', 'C++ Engine']
  },
  {
    id: 'seo',
    label: 'SEO & Ads',
    fullLabel: 'Google Ads & SEO',
    icon: Search,
    color: '#ff6b9d',
    baseAngle: 288,
    description: 'Data-driven search engine optimization and targeted Google ad campaigns to maximize ROI and dominate local search results.',
    tech: ['Keyword Research', 'Google Ads PPC', 'Analytics', 'Link Building']
  }
];

export function SkillsCanvas() {
  const [selectedNode, setSelectedNode] = useState(null);
  const [orbitDeg, setOrbitDeg] = useState(0);
  const animRef = useRef(null);
  const prevTimestamp = useRef(null);
  const SPEED = 6; // degrees per second

  useEffect(() => {
    if (selectedNode) {
      cancelAnimationFrame(animRef.current);
      prevTimestamp.current = null;
      return;
    }
    const tick = (ts) => {
      if (prevTimestamp.current !== null) {
        const dt = (ts - prevTimestamp.current) / 1000;
        setOrbitDeg(d => (d + SPEED * dt) % 360);
      }
      prevTimestamp.current = ts;
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(animRef.current); prevTimestamp.current = null; };
  }, [selectedNode]);

  return (
    <div className="relative w-full h-[560px] flex items-center justify-center overflow-hidden bg-transparent rounded-3xl select-none">

      {/* Decorative orbit rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[300px] h-[300px] rounded-full border border-white/[0.04]" style={{ transform: `rotate(${orbitDeg * 0.3}deg)` }} />
        <div className="absolute w-[420px] h-[420px] rounded-full border border-dashed border-white/[0.06]" style={{ transform: `rotate(-${orbitDeg * 0.2}deg)` }} />
        {/* Glowing center blur */}
        <div className="absolute w-32 h-32 rounded-full bg-[var(--accent,#00d4ff)]/10 blur-2xl" />
      </div>

      {/* Core Node */}
      <div className="absolute z-10 w-[90px] h-[90px] rounded-full border-2 border-[var(--accent,#00d4ff)] bg-[var(--accent,#00d4ff)]/10 flex items-center justify-center shadow-[0_0_40px_rgba(0,212,255,0.25)] backdrop-blur-md">
        <div className="text-center">
          <div className="font-black text-[var(--accent,#00d4ff)] text-xs tracking-[0.2em] uppercase">FOCUS</div>
          <div className="text-[8px] text-gray-500 font-mono mt-0.5">Click Node</div>
        </div>
      </div>

      {/* Orbiting Nodes */}
      {NODES.map((node) => {
        const angleDeg = (node.baseAngle + orbitDeg) % 360;
        const rad = (angleDeg * Math.PI) / 180;
        const x = Math.cos(rad) * RADIUS;
        const y = Math.sin(rad) * RADIUS;
        const Icon = node.icon;

        return (
          <div
            key={node.id}
            className="absolute z-20 flex flex-col items-center gap-1 cursor-pointer"
            style={{
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              // NO Framer Motion transform — pure CSS so orbit position is never disturbed
            }}
            onClick={() => setSelectedNode(node)}
          >
            <div
              className="w-[58px] h-[58px] rounded-full border-2 bg-black/70 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                borderColor: node.color,
                color: node.color,
                boxShadow: `0 0 0px ${node.color}00`,
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 0 20px ${node.color}70`; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = `0 0 0px ${node.color}00`; }}
            >
              <Icon size={22} />
            </div>
            <span
              className="text-[9px] font-mono font-bold text-center uppercase tracking-wider whitespace-nowrap"
              style={{ color: node.color, textShadow: `0 0 8px ${node.color}60` }}
            >
              {node.label}
            </span>
          </div>
        );
      })}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.85, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 24 }}
              transition={{ type: 'spring', damping: 20, stiffness: 280 }}
              className="relative w-full max-w-[420px] rounded-3xl p-8 border text-left overflow-hidden"
              style={{
                background: `linear-gradient(135deg, #0a0a1a 0%, ${selectedNode.color}08 100%)`,
                borderColor: `${selectedNode.color}40`,
                boxShadow: `0 20px 80px ${selectedNode.color}18`
              }}
            >
              {/* Close button */}
              <button
                onClick={() => setSelectedNode(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                <X size={16} />
              </button>

              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div
                  className="w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center border"
                  style={{ borderColor: `${selectedNode.color}40`, backgroundColor: `${selectedNode.color}10`, color: selectedNode.color }}
                >
                  {React.createElement(selectedNode.icon, { size: 26 })}
                </div>
                <div>
                  <div className="text-[9px] font-mono tracking-[0.25em] uppercase mb-1.5" style={{ color: selectedNode.color }}>Core Focus Area</div>
                  <h3 className="text-xl font-black text-white leading-tight">{selectedNode.fullLabel}</h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-400 text-sm leading-relaxed mb-6">{selectedNode.description}</p>

              {/* Tech Pills */}
              <div>
                <div className="text-[9px] font-mono tracking-[0.2em] uppercase mb-3" style={{ color: selectedNode.color }}>Technologies & Methods</div>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.tech.map((t, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border"
                      style={{
                        borderColor: `${selectedNode.color}30`,
                        color: selectedNode.color,
                        backgroundColor: `${selectedNode.color}08`
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Glow decoration */}
              <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-15 pointer-events-none" style={{ backgroundColor: selectedNode.color }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
