import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Sparkles, Volume2, VolumeX, Sliders, Code, Sun, Moon, Copy, Check, Heart } from 'lucide-react';

export default function InteractiveMorphingIcons() {
  const [duration, setDuration] = useState(0.4);
  const [stiffness, setStiffness] = useState(300);
  const [damping, setDamping] = useState(20);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedIconIdx, setSelectedIconIdx] = useState(0);

  // States for icon toggles
  const [playState, setPlayState] = useState(false);
  const [menuState, setMenuState] = useState(false);
  const [themeState, setThemeState] = useState(false);
  const [copyState, setCopyState] = useState(false);
  const [heartState, setHeartState] = useState(false);
  const [volumeState, setVolumeState] = useState(false);

  // Floating particles state for burst animations
  const [particles, setParticles] = useState([]);

  const audioCtxRef = useRef(null);
  const burstTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      burstTimersRef.current.forEach(clearTimeout);
      burstTimersRef.current = [];
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Web Audio pop trigger
  const playPopSound = useCallback((type = 'pop') => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'heart') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {
      // Audio context fallback
    }
  }, [soundEnabled]);

  const triggerBurstParticles = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const newParticles = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      x,
      y,
      angle: (i / 8) * 360,
      speed: Math.random() * 40 + 30
    }));

    setParticles(prev => [...prev, ...newParticles]);
    const tid = setTimeout(() => {
      burstTimersRef.current = burstTimersRef.current.filter(id => id !== tid);
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 600);
    burstTimersRef.current.push(tid);
  };

  const springConfig = { type: 'spring', stiffness, damping, duration };

  const ICON_DEMOS = [
    {
      id: 'play',
      name: 'Play ↔ Pause',
      desc: 'Fluid morphing between media playback and pause state',
      state: playState,
      toggle: (e) => { setPlayState(!playState); playPopSound(); triggerBurstParticles(e); },
      render: () => (
        <motion.svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-cyan-400"
          animate={{ scale: playState ? 1.1 : 1 }}
          transition={springConfig}
        >
          {playState ? (
            <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={springConfig}>
              <line x1="10" y1="4" x2="10" y2="20" />
              <line x1="14" y1="4" x2="14" y2="20" />
            </motion.g>
          ) : (
            <motion.polygon
              points="6,4 20,12 6,20"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={springConfig}
            />
          )}
        </motion.svg>
      )
    },
    {
      id: 'menu',
      name: 'Hamburger ↔ Close X',
      desc: 'Smooth rotating path collapse micro-interaction',
      state: menuState,
      toggle: (e) => { setMenuState(!menuState); playPopSound(); triggerBurstParticles(e); },
      render: () => (
        <motion.svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-purple-400"
          animate={{ rotate: menuState ? 180 : 0 }}
          transition={springConfig}
        >
          {menuState ? (
            <motion.g initial={{ rotate: -90 }} animate={{ rotate: 0 }} transition={springConfig}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </motion.g>
          ) : (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={springConfig}>
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </motion.g>
          )}
        </motion.svg>
      )
    },
    {
      id: 'theme',
      name: 'Sun ↔ Moon',
      desc: 'Day & night mode SVG path rotation and atmosphere shift',
      state: themeState,
      toggle: (e) => { setThemeState(!themeState); playPopSound(); triggerBurstParticles(e); },
      render: () => (
        <motion.div
          animate={{ rotate: themeState ? 360 : 0 }}
          transition={springConfig}
          className="text-amber-400"
        >
          {themeState ? (
            <Moon className="w-12 h-12 text-indigo-300 fill-indigo-900/40" />
          ) : (
            <Sun className="w-12 h-12 text-amber-400 fill-amber-500/20" />
          )}
        </motion.div>
      )
    },
    {
      id: 'copy',
      name: 'Copy ↔ Checkmark',
      desc: 'Instant action feedback with scale checkmark confirmation',
      state: copyState,
      toggle: (e) => { setCopyState(!copyState); playPopSound(); triggerBurstParticles(e); },
      render: () => (
        <motion.div
          animate={{ scale: copyState ? [1, 1.25, 1] : 1 }}
          transition={springConfig}
        >
          {copyState ? (
            <Check className="w-12 h-12 text-emerald-400" />
          ) : (
            <Copy className="w-12 h-12 text-blue-400" />
          )}
        </motion.div>
      )
    },
    {
      id: 'heart',
      name: 'Heart ↔ Burst',
      desc: 'Kinetic heart like button with elastic pop burst',
      state: heartState,
      toggle: (e) => { setHeartState(!heartState); playPopSound('heart'); triggerBurstParticles(e); },
      render: () => (
        <motion.div
          animate={{ scale: heartState ? [1, 1.4, 1] : 1 }}
          transition={springConfig}
        >
          <Heart className={`w-12 h-12 ${heartState ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
        </motion.div>
      )
    },
    {
      id: 'volume',
      name: 'Mute ↔ Audio Wave',
      desc: 'Dynamic sound wave arc emission micro-interaction',
      state: volumeState,
      toggle: (e) => { setVolumeState(!volumeState); playPopSound(); triggerBurstParticles(e); },
      render: () => (
        <motion.div
          animate={{ scale: volumeState ? 1.1 : 1 }}
          transition={springConfig}
        >
          {volumeState ? (
            <Volume2 className="w-12 h-12 text-teal-400" />
          ) : (
            <VolumeX className="w-12 h-12 text-slate-500" />
          )}
        </motion.div>
      )
    }
  ];

  const activeDemo = ICON_DEMOS[selectedIconIdx];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6 relative overflow-hidden">
      {/* Particle Burst Elements */}
      {particles.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * p.speed;
        const dy = Math.sin(rad) * p.speed;

        return (
          <motion.span
            key={p.id}
            initial={{ x: p.x, y: p.y, opacity: 1, scale: 1 }}
            animate={{ x: p.x + dx, y: p.y + dy, opacity: 0, scale: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="fixed w-2.5 h-2.5 rounded-full bg-cyan-400 pointer-events-none z-50 shadow-md shadow-cyan-400"
          />
        );
      })}

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-teal-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-cyan-400" />
            Interactive Morphing Icons & Micro-Interactions
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Framer Motion SVG path transitions, kinetic spring physics, and audio sound bursts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              soundEnabled
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {soundEnabled ? 'Sound FX On' : 'Sound FX Muted'}
          </button>
        </div>
      </div>

      {/* Icon Showcase Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {ICON_DEMOS.map((demo, idx) => {
          const isSelected = selectedIconIdx === idx;
          return (
            <button
              key={demo.id}
              onClick={(e) => {
                setSelectedIconIdx(idx);
                demo.toggle(e);
              }}
              className={`p-6 rounded-2xl border flex flex-col items-center justify-center gap-4 transition-all relative overflow-hidden group ${
                isSelected
                  ? 'bg-slate-800/90 border-cyan-500/60 shadow-xl ring-2 ring-cyan-500/30 scale-105'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/60 shadow-inner group-hover:scale-110 transition-transform">
                {demo.render()}
              </div>

              <div className="text-center">
                <div className="text-xs font-bold text-slate-200">{demo.name}</div>
                <div className="text-[10px] font-mono text-cyan-400 mt-1 uppercase">
                  {demo.state ? 'STATE: TRUE' : 'STATE: FALSE'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Icon Inspector & Physics Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950/60 p-6 rounded-2xl border border-slate-800">
        {/* Large Stage Display (Left) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-8 bg-slate-900 rounded-xl border border-slate-800/80 space-y-4">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">TAP TO TRIGGER KINETIC MORPH</span>

          <div
            onClick={activeDemo.toggle}
            className="p-8 rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl cursor-pointer hover:scale-110 transition-transform"
          >
            {activeDemo.render()}
          </div>

          <div className="text-center">
            <h3 className="font-bold text-lg text-white">{activeDemo.name}</h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">{activeDemo.desc}</p>
          </div>
        </div>

        {/* Physics Controls (Right) */}
        <div className="lg:col-span-6 space-y-5">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-cyan-400" /> SPRING PHYSICS & DURATION CONTROLS
          </h3>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>ANIMATION DURATION</span>
              <span className="text-cyan-400 font-bold">{duration}s</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.05"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>SPRING STIFFNESS</span>
              <span className="text-purple-400 font-bold">{stiffness}</span>
            </div>
            <input
              type="range"
              min="50"
              max="800"
              step="25"
              value={stiffness}
              onChange={(e) => setStiffness(Number(e.target.value))}
              className="w-full accent-purple-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>SPRING DAMPING</span>
              <span className="text-teal-400 font-bold">{damping}</span>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              step="1"
              value={damping}
              onChange={(e) => setDamping(Number(e.target.value))}
              className="w-full accent-teal-400 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Framer Motion Snippet Box */}
          <div className="pt-2 space-y-2">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Code className="w-3.5 h-3.5 text-purple-400" /> FRAMER MOTION CONFIG
            </span>
            <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
{`<motion.div
  animate={{ scale: isToggled ? 1.2 : 1 }}
  transition={{
    type: "spring",
    stiffness: ${stiffness},
    damping: ${damping},
    duration: ${duration}
  }}
/>`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
