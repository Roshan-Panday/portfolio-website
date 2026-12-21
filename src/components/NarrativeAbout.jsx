import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SkillsCanvas } from './SkillsCanvas';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { aboutData } from '../data';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import {
  BookOpen,
  GraduationCap,
  Cpu,
  Layers,
  CheckCircle,
  Terminal,
  Zap,
  ShieldCheck,
  Sparkles,
  Laptop,
  Activity,
  Code2,
  Check,
  CheckCircle2,
  Lock,
  ExternalLink
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function NarrativeAbout() {
  const { data } = usePortfolioStore();
  const about = data?.about || aboutData;
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context((self) => {
      const cards = self.selector('.bento-card-waterfall');

      gsap.fromTo(
        cards,
        {
          y: 50,
          opacity: 0,
          scale: 0.96
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [about]);

  const metricsIconMap = {
    Layers: <Layers className="w-5 h-5 text-[#00d4ff]" />,
    GraduationCap: <GraduationCap className="w-5 h-5 text-[#7b00ff]" />,
    Zap: <Zap className="w-5 h-5 text-[#00ff88]" />,
    ShieldCheck: <ShieldCheck className="w-5 h-5 text-[#ff006e]" />
  };

  return (
    <section id="about" className="relative py-24 bg-[var(--bg,#020209)] overflow-hidden border-t border-white/5">
      <div id="narrative" className="absolute -top-10 left-0" />
      {/* Ambient background glows */}
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-[var(--accent,#00d4ff)]/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-0 w-[500px] h-[500px] bg-[var(--secondary,#7b00ff)]/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute top-2/3 right-1/4 w-96 h-96 bg-[#ff006e]/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Grid line background overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div ref={containerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="text-left space-y-3">
          <div className="sec-overline text-[var(--accent,#00d4ff)] font-mono text-xs tracking-widest uppercase flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent,#00d4ff)]" />
            <span>02. ABOUT ME & BENTO SYSTEM ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Crafting Digital Systems with <span className="gradient-text-blue">Architectural Integrity</span>
          </h2>
          <p className="text-gray-400 max-w-3xl text-base sm:text-lg">
            {about.subheadline || 'From raw C++ pointers and offline PyTorch LLMs to responsive React WebGL storefronts, every project is built from scratch with zero unnecessary abstractions.'}
          </p>
        </div>

        {/* 12-COLUMN RESPONSIVE BENTO GRID LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6">

          {/* CARD 1: Hero Bio & Core Philosophy (Cols: 12 lg:8) */}
          <div className="bento-card-waterfall col-span-12 lg:col-span-8 p-8 rounded-3xl bg-[var(--surface,#0a0a14)]/80 backdrop-blur-xl border border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-between group hover:border-[var(--accent,#00d4ff)]/40 transition-all duration-300">
            {/* Top Shine Sweep Effect */}
            <div className="absolute -inset-x-full top-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent,#00d4ff)] to-transparent group-hover:inset-x-0 transition-all duration-1000" />
            
            <div className="space-y-6">
              {/* Availability Status Badge & Header */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00d4ff] via-[#7b00ff] to-[#ff006e] p-0.5 shadow-md">
                    <img
                      src={resolveAssetUrl(about.heroBio?.avatar || './assets/img/profile.webp')}
                      alt={about.heroBio?.name || 'Roshan Panday'}
                      loading="lazy"
                      className="w-full h-full object-cover rounded-[14px]"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      {about.heroBio?.name || 'Roshan Panday'}
                      <CheckCircle2 className="w-4 h-4 text-[#00d4ff]" />
                    </h3>
                    <div className="text-xs font-mono text-gray-400">
                      {about.heroBio?.role || 'Solo Freelance Architect & Systems Engineer'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] font-mono text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-ping" />
                  <span>{about.heroBio?.status || 'AVAILABLE FOR 2026 PROJECTS'}</span>
                </div>
              </div>

              {/* Tagline & Pitch */}
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                {about.heroBio?.tagline || 'Specializing in high-performance web systems, custom PHP CMS platforms, local offline AI (Project ROSA), and agency-tier WebGL experiences.'}
              </p>

              {/* Philosophy Quote */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
                <Terminal className="w-5 h-5 text-[#00d4ff] shrink-0" />
                <span className="text-xs sm:text-sm font-mono text-gray-300 italic">
                  "{about.heroBio?.philosophy || 'Zero bloated frameworks. Raw performance. Complete client ownership.'}"
                </span>
              </div>
            </div>

            {/* Bottom Tech Pills */}
            <div className="flex flex-wrap gap-2 pt-6 border-t border-white/5 mt-6">
              {['PHP / MySQL', 'React / Vite', 'Python & AI/LLM', 'Three.js / WebGL', 'C++ & Java', 'GSAP / Lenis'].map((stack, idx) => (
                <span key={idx} className="px-3 py-1 rounded-lg text-xs font-mono bg-white/5 border border-white/10 text-gray-300">
                  {stack}
                </span>
              ))}
            </div>
          </div>

          {/* CARD 2: Live Metrics & Key Stats (Cols: 12 lg:4) */}
          <div className="bento-card-waterfall col-span-12 lg:col-span-4 p-8 rounded-3xl bg-[#0a0a1a]/80 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col justify-between space-y-6 hover:border-[#7b00ff]/40 transition-all duration-300">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#7b00ff]" />
                <span>Key Engineering Metrics</span>
              </h4>
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">LIVE AUDIT</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(about.metrics || []).map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1 hover:border-white/20 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-extrabold font-mono text-white" style={{ color: m.color }}>
                      {m.value}
                    </span>
                    {metricsIconMap[m.icon] || <Zap className="w-4 h-4 text-[#00d4ff]" />}
                  </div>
                  <div className="text-xs font-bold text-gray-200">{m.label}</div>
                  <div className="text-[10px] text-gray-400 font-mono leading-tight">{m.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* CARD 3: Workstation Command Spec (Cols: 12 md:6 lg:5) */}
          <div className="bento-card-waterfall col-span-12 md:col-span-6 lg:col-span-5 p-8 rounded-3xl bg-[#0a0a1a]/80 backdrop-blur-xl border border-white/10 shadow-2xl space-y-6 hover:border-[#ff006e]/40 transition-all duration-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3 text-[#ff006e]">
                <Cpu className="w-6 h-6" />
                <div>
                  <h4 className="font-bold text-white text-base">Development Workstation</h4>
                  <span className="text-[10px] font-mono text-gray-400">HARDWARE & LOCAL AI MONITOR</span>
                </div>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-ping" />
            </div>

            <div className="space-y-3 text-xs font-mono text-gray-300">
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400">GPU Acceleration:</span>
                <span className="text-white font-bold">{about.workstation?.gpu || 'NVIDIA RTX 3070 Ti (8GB VRAM)'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400">Offline AI Arch:</span>
                <span className="text-[#00d4ff] font-bold">{about.workstation?.aiArchitecture || 'Local Llama-2 / Whisper LLM'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400">OS Environment:</span>
                <span className="text-white">{about.workstation?.os || 'Windows 11 Pro + WSL2 Linux'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400">Databases:</span>
                <span className="text-[#00ff88] font-bold">{(about.workstation?.databases || ['MySQL', 'PostgreSQL', 'Redis']).join(', ')}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center gap-2 text-xs font-mono text-[#00ff88]">
              <Check className="w-4 h-4 shrink-0" />
              <span>{about.workstation?.status || 'OPERATIONAL — LOCAL LLM RUNNING'}</span>
            </div>
          </div>

          {/* CARD 4: Academic Credentials & Certifications (Cols: 12 md:6 lg:7) */}
          <div className="bento-card-waterfall col-span-12 md:col-span-6 lg:col-span-7 p-8 rounded-3xl bg-[#0a0a1a]/80 backdrop-blur-xl border border-white/10 shadow-2xl space-y-6 hover:border-[#00d4ff]/40 transition-all duration-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3 text-[#00d4ff]">
                <BookOpen className="w-6 h-6" />
                <div>
                  <h4 className="font-bold text-white text-base">Academic Credentials & Badges</h4>
                  <span className="text-[10px] font-mono text-gray-400">VERIFIED DEGREES & CERTIFICATIONS</span>
                </div>
              </div>
              <GraduationCap className="w-5 h-5 text-gray-400" />
            </div>

            <div className="space-y-3">
              {(about.credentials || []).map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-[#00ff88] shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-white">{c.title}</div>
                      <div className="text-xs font-mono text-gray-400">{c.subtitle}</div>
                    </div>
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border shrink-0"
                    style={{
                      color: c.badgeColor || '#00d4ff',
                      borderColor: `${c.badgeColor || '#00d4ff'}40`,
                      backgroundColor: `${c.badgeColor || '#00d4ff'}15`
                    }}
                  >
                    {c.status || 'Verified'}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-gray-300 font-mono">
              <span className="text-[#00d4ff] font-bold">Personal Evolution: </span>
              {about.personalEvolution?.desc || 'Began with low-level C++ memory management and raw algorithm implementation during BCA. Expanded into cloud database optimization and distributed systems during MCA.'}
            </div>
          </div>

          {/* CARD 5: Interactive 2D Physics Tech Stack & Skills Canvas (Cols: 12) */}
          <div className="bento-card-waterfall col-span-12 p-8 rounded-3xl bg-[#0a0a1a]/80 backdrop-blur-xl border border-white/10 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-[#00d4ff]" />
                  <span>Interactive Tech Stack & Skills Physics Engine</span>
                </h4>
                <p className="text-xs font-mono text-gray-400 mt-1">
                  Drag, push, and throw 2D skill nodes in real-time HTML5 physics simulation.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {['All Skills', 'Full-Stack', 'AI & Data', 'Low-Level & OS'].map((tag, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1 rounded-full text-xs font-mono cursor-pointer transition-all ${
                      idx === 0
                        ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                        : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Embedded 2D Physics Skills Canvas Component */}
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#020209]/80">
              <SkillsCanvas />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
