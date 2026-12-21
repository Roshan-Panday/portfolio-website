import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, RefreshCw, Plus, Trash2, Download, ChevronRight, Shuffle } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────
// SHARED OVERLAY WRAPPER
// ─────────────────────────────────────────────────────────────────
export function DemoOverlay({ title, emoji, subtitle, accentColor = '#00d4ff', onClose, children }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[99999] flex flex-col text-white overflow-hidden"
      style={{ background: '#09090f' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0"
        style={{ background: `linear-gradient(135deg, ${accentColor}10 0%, transparent 100%)` }}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{emoji}</span>
          <div>
            <h1 className="text-xl font-black">{title}</h1>
            <p className="text-xs font-mono" style={{ color: accentColor }}>{subtitle}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-1 overflow-auto no-lenis">
        {children}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 1: Link-in-Bio Builder
// ─────────────────────────────────────────────────────────────────
export function LinkInBioDemo({ onClose }) {
  const [profile, setProfile] = useState({ name: 'Roshan Panday', bio: 'Full-Stack Developer & Creator', avatar: '🚀' });
  const [links, setLinks] = useState([
    { id: 1, label: 'Portfolio', url: 'https://roshan.dev', color: '#00d4ff' },
    { id: 2, label: 'GitHub', url: 'https://github.com/roshan-panday', color: '#7b00ff' },
  ]);
  const [copied, setCopied] = useState(false);
  const avatars = ['🚀','🌟','⚡','🎨','💻','🔥','🌊','🎯','✨','🦄','🐉','🌈'];

  const addLink = () => {
    if (links.length >= 8) return;
    setLinks(l => [...l, { id: Date.now(), label: '', url: '', color: '#00d4ff' }]);
  };
  const removeLink = (id) => setLinks(l => l.filter(x => x.id !== id));
  const updateLink = (id, field, val) => setLinks(l => l.map(x => x.id === id ? { ...x, [field]: val } : x));

  const copyLink = () => {
    const data = btoa(JSON.stringify({ profile, links }));
    navigator.clipboard.writeText(`${window.location.origin}#/bio/${data}`).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DemoOverlay title="Link-in-Bio Builder" emoji="🌐" subtitle="Live phone-frame preview" accentColor="#00d4ff" onClose={onClose}>
      <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-5xl mx-auto">
        {/* Editor */}
        <div className="flex-1 space-y-5">
          <h2 className="text-lg font-bold">Profile</h2>
          <div className="flex gap-3 flex-wrap">
            {avatars.map(a => (
              <button key={a} onClick={() => setProfile(p => ({ ...p, avatar: a }))}
                className={`text-2xl w-10 h-10 rounded-xl border transition-all cursor-pointer ${profile.avatar === a ? 'bg-[#00d4ff]/20 border-[#00d4ff]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                {a}
              </button>
            ))}
          </div>
          <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
            placeholder="Your Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/50" />
          <input value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
            placeholder="Short bio or tagline" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/50" />

          <h2 className="text-lg font-bold pt-2">Links</h2>
          <div className="space-y-2">
            {links.map(link => (
              <div key={link.id} className="flex items-center gap-2">
                <input type="color" value={link.color} onChange={e => updateLink(link.id, 'color', e.target.value)}
                  className="w-8 h-8 rounded-lg border-0 cursor-pointer bg-transparent" />
                <input value={link.label} onChange={e => updateLink(link.id, 'label', e.target.value)}
                  placeholder="Label" className="w-28 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none" />
                <input value={link.url} onChange={e => updateLink(link.id, 'url', e.target.value)}
                  placeholder="https://..." className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none" />
                <button onClick={() => removeLink(link.id)} className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {links.length < 8 && (
            <button onClick={addLink} className="w-full py-2.5 rounded-xl border border-dashed border-white/20 hover:border-[#00d4ff]/40 text-gray-400 hover:text-[#00d4ff] text-sm cursor-pointer flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Add Link
            </button>
          )}
          <button onClick={copyLink} className="w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
            style={{ backgroundColor: copied ? '#00ff88' : '#00d4ff', color: '#000' }}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Shareable Link'}
          </button>
        </div>

        {/* Phone preview */}
        <div className="flex flex-col items-center">
          <p className="text-xs text-gray-500 font-mono mb-3">Live Preview</p>
          <div className="w-56 rounded-[2.5rem] border-4 border-gray-700 overflow-hidden shadow-2xl" style={{ background: '#0a0a14' }}>
            <div className="h-4 bg-gray-800 flex items-center justify-center">
              <div className="w-12 h-1.5 rounded-full bg-gray-700" />
            </div>
            <div className="p-5 space-y-4 text-center min-h-[460px]">
              <div className="text-4xl">{profile.avatar}</div>
              <div>
                <div className="font-bold text-white text-sm">{profile.name || 'Your Name'}</div>
                <div className="text-xs text-gray-400 mt-0.5">{profile.bio}</div>
              </div>
              <div className="space-y-2">
                {links.map(link => (
                  <div key={link.id} className="py-2 rounded-xl text-xs font-bold text-center text-black"
                    style={{ backgroundColor: link.color }}>
                    {link.label || 'Link'}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoOverlay>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 2: Gradient Maker
// ─────────────────────────────────────────────────────────────────
export function GradientMakerDemo({ onClose }) {
  const [colors, setColors] = useState(['#00d4ff', '#7b00ff']);
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState('linear');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  const gradient = type === 'linear'
    ? `linear-gradient(${angle}deg, ${colors.join(', ')})`
    : `radial-gradient(circle, ${colors.join(', ')})`;

  const addColor = () => { if (colors.length < 5) setColors(c => [...c, '#ff006e']); };
  const removeColor = (i) => { if (colors.length > 2) setColors(c => c.filter((_, idx) => idx !== i)); };
  const updateColor = (i, v) => setColors(c => c.map((x, idx) => idx === i ? v : x));

  const copyCSS = () => {
    navigator.clipboard.writeText(`background: ${gradient};`).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const exportPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800; canvas.height = 600;
    const ctx = canvas.getContext('2d');
    const grd = ctx.createLinearGradient(0, 0, 800, 600);
    colors.forEach((c, i) => grd.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 800, 600);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'gradient.png'; a.click();
  };

  return (
    <DemoOverlay title="Gradient Maker" emoji="🎨" subtitle="Create • Copy • Export" accentColor="#7b00ff" onClose={onClose}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        {/* Preview */}
        <div className="h-48 rounded-2xl border border-white/10 shadow-2xl transition-all duration-300" style={{ background: gradient }} />

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-mono text-purple-400 uppercase tracking-wider">Colors</label>
              <div className="mt-2 space-y-2">
                {colors.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <input type="color" value={c} onChange={e => updateColor(i, e.target.value)}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent" />
                    <span className="text-sm font-mono text-gray-300">{c.toUpperCase()}</span>
                    {colors.length > 2 && (
                      <button onClick={() => removeColor(i)} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer ml-auto">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                {colors.length < 5 && (
                  <button onClick={addColor} className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer">
                    <Plus className="w-4 h-4" /> Add Color Stop
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-mono text-purple-400 uppercase tracking-wider">Type</label>
              <div className="flex gap-2 mt-2">
                {['linear', 'radial'].map(t => (
                  <button key={t} onClick={() => setType(t)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer border transition-all ${type === t ? 'bg-purple-500 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            {type === 'linear' && (
              <div>
                <label className="text-xs font-mono text-purple-400 uppercase tracking-wider">Angle: {angle}°</label>
                <input type="range" min={0} max={360} value={angle} onChange={e => setAngle(+e.target.value)}
                  className="w-full mt-2" />
              </div>
            )}
          </div>
        </div>

        {/* CSS code */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-sm text-green-400">
          background: {gradient};
        </div>

        <div className="flex gap-3">
          <button onClick={copyCSS} className="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer border transition-all"
            style={{ backgroundColor: copied ? '#00ff8822' : 'transparent', borderColor: copied ? '#00ff88' : 'rgba(255,255,255,0.2)', color: copied ? '#00ff88' : 'white' }}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied!' : 'Copy CSS'}
          </button>
          <button onClick={exportPNG} className="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer text-black"
            style={{ background: gradient }}>
            <Download className="w-4 h-4" /> Export PNG
          </button>
        </div>
      </div>
    </DemoOverlay>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 3: Poll Creator
// ─────────────────────────────────────────────────────────────────
export function PollCreatorDemo({ onClose }) {
  const [question, setQuestion] = useState('What is your favorite programming language?');
  const [options, setOptions] = useState([
    { id: 1, text: 'JavaScript', votes: 0, color: '#FFD700' },
    { id: 2, text: 'Python', votes: 0, color: '#4ECDC4' },
    { id: 3, text: 'Rust', votes: 0, color: '#FF6B6B' },
    { id: 4, text: 'Go', votes: 0, color: '#96CEB4' },
  ]);
  const [editMode, setEditMode] = useState(false);

  const totalVotes = options.reduce((s, o) => s + o.votes, 0);
  const vote = (id) => setOptions(o => o.map(x => x.id === id ? { ...x, votes: x.votes + 1 } : x));
  const reset = () => setOptions(o => o.map(x => ({ ...x, votes: 0 })));
  const addOption = () => {
    if (options.length >= 6) return;
    const colors = ['#BB8FCE','#85C1E9','#F7DC6F','#F1948A','#ABEBC6','#FAD7A0'];
    setOptions(o => [...o, { id: Date.now(), text: '', votes: 0, color: colors[o.length % colors.length] }]);
  };
  const removeOption = (id) => { if (options.length > 2) setOptions(o => o.filter(x => x.id !== id)); };

  return (
    <DemoOverlay title="Poll Creator" emoji="📊" subtitle="Create & vote in real-time" accentColor="#f59e0b" onClose={onClose}>
      <div className="p-6 max-w-2xl mx-auto space-y-5">
        {editMode ? (
          <div className="space-y-3">
            <input value={question} onChange={e => setQuestion(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-semibold text-lg focus:outline-none" />
            {options.map(opt => (
              <div key={opt.id} className="flex items-center gap-2">
                <input type="color" value={opt.color} onChange={e => setOptions(o => o.map(x => x.id === opt.id ? { ...x, color: e.target.value } : x))}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                <input value={opt.text} onChange={e => setOptions(o => o.map(x => x.id === opt.id ? { ...x, text: e.target.value } : x))}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none" />
                {options.length > 2 && (
                  <button onClick={() => removeOption(opt.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"><X className="w-4 h-4" /></button>
                )}
              </div>
            ))}
            {options.length < 6 && (
              <button onClick={addOption} className="text-sm text-yellow-400 hover:text-yellow-300 flex items-center gap-1 cursor-pointer"><Plus className="w-4 h-4" /> Add Option</button>
            )}
            <button onClick={() => setEditMode(false)} className="w-full py-2.5 rounded-xl bg-yellow-500 text-black font-bold cursor-pointer">Save Poll</button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-extrabold">{question}</h2>
              <button onClick={() => setEditMode(true)} className="text-xs text-gray-500 hover:text-white cursor-pointer shrink-0">✏️ Edit</button>
            </div>
            <div className="space-y-3">
              {options.map(opt => {
                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                return (
                  <button key={opt.id} onClick={() => vote(opt.id)}
                    className="w-full text-left group cursor-pointer" title="Click to vote">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">{opt.text}</span>
                      <span className="text-xs font-mono text-gray-400">{opt.votes} vote{opt.votes !== 1 ? 's' : ''} · {pct}%</span>
                    </div>
                    <div className="h-9 rounded-xl bg-white/5 border border-white/10 overflow-hidden relative group-hover:border-white/30 transition-colors">
                      <motion.div className="absolute inset-y-0 left-0 rounded-xl flex items-center pl-3"
                        animate={{ width: `${Math.max(pct, 4)}%` }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        style={{ backgroundColor: opt.color + '40', borderRight: `2px solid ${opt.color}` }}>
                      </motion.div>
                      <span className="absolute inset-y-0 flex items-center pl-3 text-xs font-bold text-white z-10">Vote!</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500 pt-2 border-t border-white/5">
              <span>{totalVotes} total votes</span>
              <button onClick={reset} className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </>
        )}
      </div>
    </DemoOverlay>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 4: Fake Data Generator
// ─────────────────────────────────────────────────────────────────
const FIRST_NAMES = ['Alex','Jordan','Morgan','Riley','Avery','Taylor','Casey','Quinn','Rowan','Skyler','Blake','Cameron','Drew','Finley','Harper','Hayden','Jamie','Jesse','Logan','Peyton'];
const LAST_NAMES = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Martinez','Wilson','Anderson','Thomas','Jackson','White','Harris','Martin','Thompson','Young'];
const COUNTRIES = ['Nepal','India','USA','UK','Canada','Japan','Germany','France','Australia','Brazil','Mexico','South Korea'];
const AVATARS = ['🧑','👩','👨','🧔','👱','👩‍🦱','👨‍🦲','👩‍🦳','🧕','👲'];
const DOMAINS = ['gmail.com','outlook.com','yahoo.com','proton.me','hey.com'];

function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomDOB() {
  const y = 1980 + Math.floor(Math.random() * 30);
  const m = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const d = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function generatePerson() {
  const first = randomFrom(FIRST_NAMES), last = randomFrom(LAST_NAMES);
  const phone = `+${10 + Math.floor(Math.random() * 89)} ${Math.floor(1000000000 + Math.random() * 9000000000)}`;
  return {
    id: Math.random().toString(36).slice(2),
    avatar: randomFrom(AVATARS), name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${Math.floor(10 + Math.random() * 90)}@${randomFrom(DOMAINS)}`,
    phone, country: randomFrom(COUNTRIES), dob: randomDOB(),
  };
}

export function FakeDataGeneratorDemo({ onClose }) {
  const [count, setCount] = useState(6);
  const [data, setData] = useState(() => Array.from({ length: 6 }, generatePerson));
  const [copied, setCopied] = useState(null);

  const generate = () => setData(Array.from({ length: count }, generatePerson));

  const copyField = (id, val) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopied(id); setTimeout(() => setCopied(null), 1500);
  };

  return (
    <DemoOverlay title="Fake Data Generator" emoji="🔤" subtitle="Random identity cards — for testing only!" accentColor="#ff6b9d" onClose={onClose}>
      <div className="p-6 space-y-5 max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
            <span className="text-sm text-gray-400">Count:</span>
            <input type="number" value={count} onChange={e => setCount(Math.max(1, Math.min(20, +e.target.value)))} min={1} max={20}
              className="w-16 bg-transparent text-white text-sm font-bold focus:outline-none" />
          </div>
          <button onClick={generate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold cursor-pointer text-white"
            style={{ background: 'linear-gradient(135deg, #ff6b9d, #c084fc)' }}>
            <Shuffle className="w-4 h-4" /> Generate
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.map(person => (
            <motion.div key={person.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 hover:border-white/20 transition-all">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{person.avatar}</span>
                <div>
                  <div className="font-bold text-white">{person.name}</div>
                  <div className="text-xs text-gray-500 font-mono">{person.country} · {person.dob}</div>
                </div>
              </div>
              {[
                { label: 'Email', val: person.email },
                { label: 'Phone', val: person.phone },
              ].map(f => (
                <div key={f.label} className="flex items-center justify-between bg-black/30 rounded-lg px-3 py-2">
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">{f.label}</div>
                    <div className="text-xs text-gray-300 truncate max-w-[160px]">{f.val}</div>
                  </div>
                  <button onClick={() => copyField(person.id + f.label, f.val)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white cursor-pointer">
                    {copied === person.id + f.label ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </DemoOverlay>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 5: Snake Game
// ─────────────────────────────────────────────────────────────────
const GRID = 20;
const CELL = 22;

function getInitialState() {
  const head = { x: 10, y: 10 };
  return {
    snake: [head, { x: 9, y: 10 }, { x: 8, y: 10 }],
    dir: { x: 1, y: 0 },
    food: { x: 5, y: 5 },
    score: 0,
    status: 'idle', // idle | playing | over
  };
}

function randomFood(snake) {
  let f;
  do { f = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }; }
  while (snake.some(s => s.x === f.x && s.y === f.y));
  return f;
}

export function SnakeGameDemo({ onClose }) {
  const [state, setState] = useState(getInitialState());
  const [highScore, setHighScore] = useState(0);
  const stateRef = useRef(state);
  const gameLoopRef = useRef(null);
  const dirQueueRef = useRef([]);

  stateRef.current = state;

  const startGame = useCallback(() => {
    const s = getInitialState();
    s.status = 'playing';
    dirQueueRef.current = [];
    setState(s);
  }, []);

  // Key handler
  useEffect(() => {
    const DIR_MAP = {
      ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 },
    };
    const handle = (e) => {
      if (e.key === 'Escape') { onClose?.(); return; }
      const d = DIR_MAP[e.key];
      if (!d) return;
      e.preventDefault();
      const curr = dirQueueRef.current.at(-1) || stateRef.current.dir;
      if (d.x !== -curr.x || d.y !== -curr.y) {
        if (dirQueueRef.current.length < 3) dirQueueRef.current.push(d);
      }
      if (stateRef.current.status === 'idle') startGame();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [onClose, startGame]);

  // Game loop
  useEffect(() => {
    if (state.status !== 'playing') return;

    const tick = () => {
      setState(prev => {
        const newDir = dirQueueRef.current.shift() || prev.dir;
        const head = { x: (prev.snake[0].x + newDir.x + GRID) % GRID, y: (prev.snake[0].y + newDir.y + GRID) % GRID };
        if (prev.snake.some(s => s.x === head.x && s.y === head.y)) {
          setHighScore(h => Math.max(h, prev.score));
          return { ...prev, status: 'over' };
        }
        const ateFood = head.x === prev.food.x && head.y === prev.food.y;
        const newSnake = ateFood ? [head, ...prev.snake] : [head, ...prev.snake.slice(0, -1)];
        return {
          ...prev, snake: newSnake, dir: newDir,
          food: ateFood ? randomFood(newSnake) : prev.food,
          score: ateFood ? prev.score + 10 : prev.score,
        };
      });
    };

    const speed = Math.max(60, 200 - state.score * 2);
    gameLoopRef.current = setInterval(tick, speed);
    return () => clearInterval(gameLoopRef.current);
  }, [state.status, state.score]);

  // Mobile direction buttons
  const mobileDir = (d) => {
    const curr = dirQueueRef.current.at(-1) || stateRef.current.dir;
    if (d.x !== -curr.x || d.y !== -curr.y) dirQueueRef.current.push(d);
    if (stateRef.current.status === 'idle') startGame();
  };

  const boardSize = GRID * CELL;

  return (
    <DemoOverlay title="Snake Game" emoji="🕹️" subtitle="Arrow keys or WASD to play" accentColor="#00ff88" onClose={onClose}>
      <div className="flex flex-col items-center gap-5 p-6">
        <div className="flex items-center gap-6 text-sm font-mono">
          <span>Score: <strong className="text-green-400">{state.score}</strong></span>
          <span>Best: <strong className="text-yellow-400">{highScore}</strong></span>
        </div>

        {/* Game board */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-green-400/30" style={{ width: boardSize, height: boardSize, backgroundColor: '#0a1a0a' }}>
          {/* Grid lines */}
          <svg className="absolute inset-0 opacity-10" width={boardSize} height={boardSize}>
            {Array.from({ length: GRID + 1 }).map((_, i) => (
              <React.Fragment key={i}>
                <line x1={i * CELL} y1={0} x2={i * CELL} y2={boardSize} stroke="#00ff88" strokeWidth="0.5" />
                <line x1={0} y1={i * CELL} x2={boardSize} y2={i * CELL} stroke="#00ff88" strokeWidth="0.5" />
              </React.Fragment>
            ))}
          </svg>

          {/* Snake */}
          {state.snake.map((seg, i) => (
            <div key={i} className="absolute rounded-sm transition-all"
              style={{
                left: seg.x * CELL + 1, top: seg.y * CELL + 1,
                width: CELL - 2, height: CELL - 2,
                backgroundColor: i === 0 ? '#00ff88' : `rgba(0,255,136,${Math.max(0.3, 1 - i * 0.04)})`,
                borderRadius: i === 0 ? '6px' : '3px',
              }} />
          ))}

          {/* Food */}
          <motion.div
            className="absolute flex items-center justify-center text-base"
            style={{ left: state.food.x * CELL, top: state.food.y * CELL, width: CELL, height: CELL }}
            animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
            🍎
          </motion.div>

          {/* Idle overlay */}
          {state.status === 'idle' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 rounded-2xl text-center">
              <div className="text-4xl mb-3">🕹️</div>
              <div className="font-bold text-white mb-1">Snake Game</div>
              <div className="text-xs text-green-400 font-mono mb-4">Press any arrow key or tap below to start</div>
              <button onClick={startGame} className="px-6 py-2.5 rounded-xl bg-green-400 text-black font-black cursor-pointer">
                Play!
              </button>
            </div>
          )}

          {/* Game over overlay */}
          {state.status === 'over' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-2xl text-center">
              <div className="text-3xl mb-2">💀</div>
              <div className="text-xl font-black text-red-400 mb-1">Game Over!</div>
              <div className="text-sm text-gray-400 mb-4">Score: <strong className="text-white">{state.score}</strong></div>
              <button onClick={startGame} className="px-6 py-2.5 rounded-xl bg-green-400 text-black font-black cursor-pointer flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Play Again
              </button>
            </div>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex flex-col items-center gap-1 md:hidden">
          <button onClick={() => mobileDir({ x: 0, y: -1 })} className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white text-lg font-bold cursor-pointer">↑</button>
          <div className="flex gap-1">
            <button onClick={() => mobileDir({ x: -1, y: 0 })} className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white text-lg font-bold cursor-pointer">←</button>
            <button onClick={() => mobileDir({ x: 0, y: 1 })} className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white text-lg font-bold cursor-pointer">↓</button>
            <button onClick={() => mobileDir({ x: 1, y: 0 })} className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white text-lg font-bold cursor-pointer">→</button>
          </div>
        </div>
      </div>
    </DemoOverlay>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO 6: RPS Best of 5
// ─────────────────────────────────────────────────────────────────
const RPS_MOVES = [
  { id: 'rock', emoji: '🪨', label: 'Rock', beats: 'scissors' },
  { id: 'paper', emoji: '📄', label: 'Paper', beats: 'rock' },
  { id: 'scissors', emoji: '✂️', label: 'Scissors', beats: 'paper' },
];

export function RPSBestOf5Demo({ onClose }) {
  const [playerScore, setPlayerScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [round, setRound] = useState(0);
  const [playerMove, setPlayerMove] = useState(null);
  const [cpuMove, setCpuMove] = useState(null);
  const [result, setResult] = useState(null); // win | lose | draw
  const [gameOver, setGameOver] = useState(null); // 'player' | 'cpu'
  const [animating, setAnimating] = useState(false);

  const play = useCallback((moveId) => {
    if (animating || gameOver) return;
    const cpuMoveId = RPS_MOVES[Math.floor(Math.random() * 3)].id;
    setPlayerMove(moveId);
    setCpuMove(null);
    setAnimating(true);
    setTimeout(() => {
      setCpuMove(cpuMoveId);
      const playerM = RPS_MOVES.find(m => m.id === moveId);
      let r;
      if (moveId === cpuMoveId) r = 'draw';
      else if (playerM.beats === cpuMoveId) r = 'win';
      else r = 'lose';
      setResult(r);
      const newRound = round + 1;
      setRound(newRound);
      const newPScore = r === 'win' ? playerScore + 1 : playerScore;
      const newCScore = r === 'lose' ? cpuScore + 1 : cpuScore;
      setPlayerScore(newPScore);
      setCpuScore(newCScore);
      if (newPScore === 3) setGameOver('player');
      else if (newCScore === 3) setGameOver('cpu');
      setAnimating(false);
    }, 600);
  }, [animating, gameOver, playerScore, cpuScore, round]);

  const reset = () => {
    setPlayerScore(0); setCpuScore(0); setRound(0);
    setPlayerMove(null); setCpuMove(null); setResult(null); setGameOver(null);
  };

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <DemoOverlay title="Rock Paper Scissors" emoji="🪨" subtitle="Best of 5 vs CPU" accentColor="#f59e0b" onClose={onClose}>
      <div className="p-6 max-w-lg mx-auto space-y-6">
        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4">
            <div className="text-3xl font-black text-blue-400">{playerScore}</div>
            <div className="text-xs text-gray-400 mt-1">You</div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <div className="text-xs text-gray-500 font-mono">Round {round}/5</div>
            <div className="text-sm text-gray-400 mt-1">Best of 5</div>
          </div>
          <div className="bg-red-500/10 border border-red-400/30 rounded-2xl p-4">
            <div className="text-3xl font-black text-red-400">{cpuScore}</div>
            <div className="text-xs text-gray-400 mt-1">CPU</div>
          </div>
        </div>

        {/* Battle display */}
        {(playerMove || cpuMove) && (
          <div className="flex items-center justify-center gap-8">
            <motion.div animate={animating ? { scale: [1, 0.8, 1.2, 1] } : { scale: 1 }}
              className="text-6xl">{RPS_MOVES.find(m => m.id === playerMove)?.emoji}</motion.div>
            <div className="text-2xl font-black text-gray-500">VS</div>
            <motion.div animate={animating ? { scale: [1, 0.8, 1.2, 1] } : { scale: 1 }}
              transition={{ delay: 0.3 }}
              className="text-6xl">{cpuMove ? RPS_MOVES.find(m => m.id === cpuMove)?.emoji : '❓'}</motion.div>
          </div>
        )}

        {result && !animating && (
          <div className={`text-center text-xl font-black py-2 rounded-xl ${result === 'win' ? 'text-green-400' : result === 'lose' ? 'text-red-400' : 'text-yellow-400'}`}>
            {result === 'win' ? '🎉 You Win!' : result === 'lose' ? '😤 CPU Wins!' : '🤝 Draw!'}
          </div>
        )}

        {/* Moves */}
        {!gameOver ? (
          <div className="grid grid-cols-3 gap-3">
            {RPS_MOVES.map(m => (
              <button key={m.id} onClick={() => play(m.id)}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/30 transition-all cursor-pointer active:scale-95">
                <span className="text-4xl">{m.emoji}</span>
                <span className="text-xs font-bold text-gray-300">{m.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-4">
            <div className="text-5xl">{gameOver === 'player' ? '🏆' : '🤖'}</div>
            <div className="text-2xl font-black">{gameOver === 'player' ? 'You Win the Match!' : 'CPU Wins the Match!'}</div>
            <div className="text-gray-400">Final: {playerScore} - {cpuScore}</div>
            <button onClick={reset} className="px-8 py-3 rounded-2xl font-bold text-black cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
              <RefreshCw className="inline w-4 h-4 mr-2" />Play Again
            </button>
          </motion.div>
        )}
      </div>
    </DemoOverlay>
  );
}
