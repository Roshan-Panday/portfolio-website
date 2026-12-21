import React, { useEffect, useRef, useCallback } from 'react';
import { useThemeStore } from '../store/useThemeStore';

/* ─────────────────────────────────────────────────
   AURORA — Calm deep-space particles + nebula glow
───────────────────────────────────────────────── */
function AuroraBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Starfield
    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        vx: (Math.random() - 0.5) * 0.08,
        vy: (Math.random() - 0.5) * 0.08,
        alpha: Math.random() * 0.6 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
        color: Math.random() > 0.7 ? '#7b00ff' : Math.random() > 0.5 ? '#00d4ff' : '#ffffff',
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.twinkle += p.twinkleSpeed;
        const alpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-70" />
      {/* Nebula blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full blur-[180px] opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #00d4ff, #7b00ff)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[150px] opacity-8 animate-pulse"
          style={{ background: 'radial-gradient(circle, #ff006e, #7b00ff)', animationDelay: '2s' }} />
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────
   PRISM — Floating hearts, sakura petals, soft pastel mesh
───────────────────────────────────────────────── */
function PrismBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let petals = [];

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const SYMBOLS = ['✦', '✿', '◆', '★', '♡', '✦', '◇', '✩'];
    const COLORS = ['#ff6b9d', '#ffd93d', '#c084fc', '#f9a8d4', '#a78bfa', '#fb7185', '#fbbf24'];

    for (let i = 0; i < 60; i++) {
      petals.push({
        x: Math.random() * (canvas.width || 1920),
        y: -20 - Math.random() * 300,
        size: Math.random() * 14 + 8,
        vx: (Math.random() - 0.5) * 0.8,
        vy: Math.random() * 0.6 + 0.3,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        alpha: Math.random() * 0.5 + 0.2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.01 + Math.random() * 0.02,
        swayAmp: 30 + Math.random() * 50,
        originX: 0,
      });
      petals[petals.length - 1].originX = petals[petals.length - 1].x;
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach(p => {
        p.sway += p.swaySpeed;
        p.x = p.originX + Math.sin(p.sway) * p.swayAmp * 0.3;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.font = `${p.size}px sans-serif`;
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.symbol, 0, 0);
        ctx.restore();

        if (p.y > canvas.height + 30) {
          p.y = -30;
          p.originX = Math.random() * canvas.width;
          p.x = p.originX;
        }
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />
      {/* Warm gradient mesh */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-[900px] h-[900px] rounded-full blur-[200px] opacity-15 animate-pulse"
          style={{ background: 'conic-gradient(from 0deg, #ff6b9d, #ffd93d, #c084fc, #ff6b9d)' }} />
        <div className="absolute top-1/2 right-0 w-[500px] h-[500px] rounded-full blur-[120px] opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #fbbf24, #f9a8d4)', animationDelay: '1.5s' }} />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full blur-[100px] opacity-12 animate-pulse"
          style={{ background: 'radial-gradient(circle, #c084fc, #fb7185)', animationDelay: '0.8s' }} />
        {/* Soft grid overlay */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(rgba(255,107,157,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,107,157,0.3) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────
   VOID — Matrix rain + neon circuit lines + glitch
───────────────────────────────────────────────── */
function VoidBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const COLS = Math.floor(canvas.width / 20);
    const drops = Array.from({ length: COLS }, () => Math.random() * -100);
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789アイウエオカキクケコサシスセソ<>{}[]|@#$%^&*';

    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drops.forEach((y, i) => {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * 20;

        // Head glyph — bright
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px monospace';
        ctx.fillText(char, x, y * 20);

        // Body glyph — green
        ctx.fillStyle = '#00ff88cc';
        ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], x, (y - 1) * 20);

        // Tail fade
        ctx.fillStyle = '#00ff8844';
        ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], x, (y - 2) * 20);

        drops[i]++;
        if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-30" />
      {/* Neon grid */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,255,136,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,0.15) 1px,transparent 1px)',
          backgroundSize: '80px 80px',
          perspective: '500px',
        }} />
      {/* Edge neon flares */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#00ff88] opacity-40 shadow-[0_0_30px_#00ff88]" />
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#ff2079] opacity-40 shadow-[0_0_30px_#ff2079]" />
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00ff88] opacity-20" />
        <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-[#ff2079] opacity-20" />
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────
   ROSA — Arc reactor + holographic hex grid + scanning beam
───────────────────────────────────────────────── */
function RosaBackground() {
  const canvasRef = useRef(null);
  const scanRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let t = 0;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const drawArcReactor = (x, y, r, time) => {
      // Outer rings
      for (let ring = 0; ring < 4; ring++) {
        const rr = r * (0.4 + ring * 0.2);
        const alpha = 0.06 - ring * 0.01;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0,200,255,${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Rotating segments
      for (let seg = 0; seg < 6; seg++) {
        const angle = (seg / 6) * Math.PI * 2 + time * 0.3;
        const inner = r * 0.3;
        const outer = r * 0.6;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
        ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
        ctx.strokeStyle = `rgba(0,200,255,0.12)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Counter-rotating
      for (let seg = 0; seg < 8; seg++) {
        const angle = (seg / 8) * Math.PI * 2 - time * 0.5;
        const inner = r * 0.55;
        const outer = r * 0.8;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
        ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
        ctx.strokeStyle = `rgba(255,119,0,0.07)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      // Center glow
      const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 0.25);
      grd.addColorStop(0, 'rgba(0,200,255,0.15)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.01;

      // Draw arc reactor centered + two smaller corner ones
      drawArcReactor(canvas.width / 2, canvas.height / 2, 250, t);
      drawArcReactor(80, 80, 60, -t * 1.5);
      drawArcReactor(canvas.width - 80, canvas.height - 80, 60, t * 1.2);

      // Scan beam — horizontal sweep
      scanRef.current = (scanRef.current + 0.3) % canvas.height;
      const scanGrad = ctx.createLinearGradient(0, scanRef.current - 80, 0, scanRef.current + 2);
      scanGrad.addColorStop(0, 'transparent');
      scanGrad.addColorStop(1, 'rgba(0,200,255,0.04)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanRef.current - 80, canvas.width, 82);

      // Scan line
      ctx.beginPath();
      ctx.moveTo(0, scanRef.current);
      ctx.lineTo(canvas.width, scanRef.current);
      ctx.strokeStyle = 'rgba(0,200,255,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />
      {/* Hex grid overlay */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 66L0 50V17L28 0l28 17v33z' fill='none' stroke='rgba(0,200,255,0.08)' strokeWidth='0.5'/%3E%3Cpath d='M28 100L0 83V50l28-17 28 17v33z' fill='none' stroke='rgba(0,200,255,0.05)' strokeWidth='0.5'/%3E%3C/svg%3E")`,
          backgroundSize: '56px 100px',
        }} />
      {/* Corner HUD frames */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* TL */}
        <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-[#00c8ff]/40" />
        {/* TR */}
        <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-[#00c8ff]/40" />
        {/* BL */}
        <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-[#ff7700]/40" />
        {/* BR */}
        <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-[#ff7700]/40" />
        {/* HUD data text */}
        <div className="absolute top-5 left-[70px] text-[10px] font-mono text-[#00c8ff]/30 space-y-0.5">
          <div>◈ ROSA v2.1 ONLINE</div>
          <div>◈ SEC LEVEL: CLEAR</div>
        </div>
        <div className="absolute bottom-5 right-[70px] text-[10px] font-mono text-[#ff7700]/30 space-y-0.5 text-right">
          <div>ROSHAN_PANDAY.bio ◈</div>
          <div>ARCHITECT_MODE ◈</div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────
/* ─────────────────────────────────────────────────
   DYNAMIC THEME BACKGROUNDS (Dual-Buffer Crossfade + Observer)
───────────────────────────────────────────────── */
export const BACKGROUND_DICTIONARY = {
  aurora: {
    hero: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
    story: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
    about: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
    collection: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1920&q=80',
    recruiter: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=80',
    atelier: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
    certificates: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=80',
    archive: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?auto=format&fit=crop&w=1920&q=80',
    contact: 'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=1920&q=80',
    footer: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
    work: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
    playground: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80',
    studio: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
  },
  prism: {
    hero: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1920&q=80',
    story: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
    about: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1920&q=80',
    collection: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1920&q=80',
    recruiter: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1920&q=80',
    atelier: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1920&q=80',
    certificates: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1920&q=80',
    archive: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1920&q=80',
    contact: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80',
    footer: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1920&q=80',
    work: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1920&q=80',
    playground: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1920&q=80',
    studio: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
  },
  void: {
    hero: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
    story: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80',
    about: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80',
    collection: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1920&q=80',
    recruiter: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1920&q=80',
    atelier: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1920&q=80',
    certificates: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=1920&q=80',
    archive: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1920&q=80',
    contact: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1920&q=80',
    footer: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
    work: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1920&q=80',
    playground: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1920&q=80',
    studio: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80',
  },
  rosa: {
    hero: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=80',
    story: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1920&q=80',
    about: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1920&q=80',
    collection: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
    recruiter: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1920&q=80',
    atelier: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1920&q=80',
    certificates: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1920&q=80',
    archive: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=80',
    contact: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80',
    footer: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=80',
    work: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1920&q=80',
    playground: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1920&q=80',
    studio: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1920&q=80',
  },
};

export function getThemeBgUrl(mode, section) {
  const currentMode = BACKGROUND_DICTIONARY[mode] ? mode : 'aurora';
  const sectionKey = section || 'hero';
  const fallback = BACKGROUND_DICTIONARY[currentMode]?.[sectionKey] || BACKGROUND_DICTIONARY[currentMode]?.hero || BACKGROUND_DICTIONARY.aurora.hero;
  return { localUrl: fallback, fallback };
}

export function DynamicThemeBackground({ mode }) {
  const activeSection = useThemeStore((state) => state.activeSection || 'hero');
  const setActiveSection = useThemeStore((state) => state.setActiveSection);

  const [buffers, setBuffers] = React.useState({
    bufferA: { url: '', opacity: 0 },
    bufferB: { url: '', opacity: 0 },
  });
  const [activeBufferKey, setActiveBufferKey] = React.useState('A');

  // Listen to section changes via IntersectionObserver & route changes via hash/popstate
  useEffect(() => {
    const handleRouteChange = () => {
      const hash = window.location.hash || '';
      if (hash.includes('#/work') || hash.includes('#work')) {
        setActiveSection('work');
        return true;
      }
      if (hash.includes('#/playground') || hash.includes('#playground')) {
        setActiveSection('playground');
        return true;
      }
      if (hash.includes('#/studio') || hash.includes('#studio')) {
        setActiveSection('studio');
        return true;
      }
      return false;
    };

    if (handleRouteChange()) return;

    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);

    const sectionIds = ['hero', 'story', 'about', 'collection', 'recruiter', 'atelier', 'certificates', 'archive', 'contact'];
    const elementsToObserve = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) elementsToObserve.push(el);
    });

    const footerEl = document.querySelector('footer') || document.getElementById('footer');
    if (footerEl) elementsToObserve.push(footerEl);

    if (elementsToObserve.length === 0) {
      return () => {
        window.removeEventListener('hashchange', handleRouteChange);
        window.removeEventListener('popstate', handleRouteChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const hash = window.location.hash || '';
        if (hash.includes('#/work') || hash.includes('#/playground') || hash.includes('#/studio')) return;

        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            let sectionId = entry.target.id;
            if (!sectionId && entry.target.tagName.toLowerCase() === 'footer') {
              sectionId = 'footer';
            }
            if (sectionId) {
              setActiveSection(sectionId);
            }
          }
        });
      },
      {
        rootMargin: '-20% 0px -40% 0px',
        threshold: 0.2,
      }
    );

    elementsToObserve.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [setActiveSection]);

  // Preload & dual-buffer crossfade execution (uses direct fallback since local backgrounds/ has no images)
  useEffect(() => {
    const section = activeSection || 'hero';
    const { fallback } = getThemeBgUrl(mode, section);

    let isSubscribed = true;

    const updateBuffer = (urlToUse) => {
      if (!isSubscribed) return;

      const isCurrentA = activeBufferKey === 'A';
      const activeKey = isCurrentA ? 'bufferA' : 'bufferB';
      const targetKey = isCurrentA ? 'bufferB' : 'bufferA';

      setBuffers((prev) => {
        if (prev[activeKey].url === urlToUse && prev[activeKey].opacity === 1) {
          return prev;
        }
        return {
          [activeKey]: { ...prev[activeKey], opacity: 0 },
          [targetKey]: { url: urlToUse, opacity: 1 },
        };
      });

      setActiveBufferKey(isCurrentA ? 'B' : 'A');
    };

    updateBuffer(fallback);

    return () => {
      isSubscribed = false;
    };
  }, [mode, activeSection]);

  const modeOpacity = mode === 'void' ? 0.25 : mode === 'prism' ? 0.22 : mode === 'rosa' ? 0.20 : 0.18;

  return (
    <div id="theme-bg-layer" className="fixed inset-0 z-0 pointer-events-none">
      {/* Dual Buffer A */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out scale-105"
        style={{
          backgroundImage: buffers.bufferA.url ? `url("${buffers.bufferA.url}")` : 'none',
          opacity: buffers.bufferA.opacity * modeOpacity,
        }}
      />
      {/* Dual Buffer B */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out scale-105"
        style={{
          backgroundImage: buffers.bufferB.url ? `url("${buffers.bufferB.url}")` : 'none',
          opacity: buffers.bufferB.opacity * modeOpacity,
        }}
      />
      {/* Radial Vignette Overlay */}
      <div className="theme-radial-vignette" />
    </div>
  );
}

/* ─────────────────────────────────────────────────
   Main export — switches background by mode
───────────────────────────────────────────────── */
export function ModeBackground() {
  const { mode } = useThemeStore();

  return (
    <>
      <DynamicThemeBackground mode={mode} />
      {mode === 'prism' && <PrismBackground />}
      {mode === 'void' && <VoidBackground />}
      {mode === 'rosa' && <RosaBackground />}
      {mode === 'aurora' && <AuroraBackground />}
    </>
  );
}
