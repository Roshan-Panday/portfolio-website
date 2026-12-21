import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Keyboard, Volume2, RefreshCw, Zap, Award, Sparkles } from 'lucide-react';

const SWITCH_PROFILES = {
  blue: {
    name: 'Clicky Blue',
    desc: 'Tactile bump with crisp, sharp mechanical click snap',
    color: 'from-blue-500 to-cyan-600',
    accent: 'border-blue-500 text-blue-400',
    bgActive: 'bg-blue-500/30 border-blue-400 text-blue-200'
  },
  brown: {
    name: 'Tactile Brown',
    desc: 'Balanced tactile bump with muted plastic clack',
    color: 'from-amber-600 to-yellow-700',
    accent: 'border-amber-500 text-amber-400',
    bgActive: 'bg-amber-500/30 border-amber-400 text-amber-200'
  },
  red: {
    name: 'Linear Red',
    desc: 'Ultra smooth, quiet linear stroke with soft bottom-out thud',
    color: 'from-rose-500 to-red-700',
    accent: 'border-rose-500 text-rose-400',
    bgActive: 'bg-rose-500/30 border-rose-400 text-rose-200'
  },
  cream: {
    name: 'Thocky Cream',
    desc: 'Custom lubed POM switches with deep, marble thock resonance',
    color: 'from-emerald-500 to-teal-700',
    accent: 'border-emerald-500 text-emerald-400',
    bgActive: 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
  }
};

const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy mechanical keyboard.",
  "Web Audio API empowers browser synth engines and sound simulators.",
  "Clean code and intuitive UI design make exceptional developer experiences.",
  "Framer Motion animations bring web interfaces to life with micro-interactions."
];

const KEYBOARD_ROWS = [
  [
    { code: 'Escape', label: 'Esc', width: 'w-12' },
    { code: 'Digit1', label: '1' }, { code: 'Digit2', label: '2' }, { code: 'Digit3', label: '3' },
    { code: 'Digit4', label: '4' }, { code: 'Digit5', label: '5' }, { code: 'Digit6', label: '6' },
    { code: 'Digit7', label: '7' }, { code: 'Digit8', label: '8' }, { code: 'Digit9', label: '9' },
    { code: 'Digit0', label: '0' }, { code: 'Minus', label: '-' }, { code: 'Equal', label: '=' },
    { code: 'Backspace', label: 'Backspace', width: 'w-20' }
  ],
  [
    { code: 'Tab', label: 'Tab', width: 'w-16' },
    { code: 'KeyQ', label: 'Q' }, { code: 'KeyW', label: 'W' }, { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' }, { code: 'KeyT', label: 'T' }, { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' }, { code: 'KeyI', label: 'I' }, { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' }, { code: 'BracketLeft', label: '[' }, { code: 'BracketRight', label: ']' },
    { code: 'Backslash', label: '\\', width: 'w-14' }
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 'w-20' },
    { code: 'KeyA', label: 'A' }, { code: 'KeyS', label: 'S' }, { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F' }, { code: 'KeyG', label: 'G' }, { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J' }, { code: 'KeyK', label: 'K' }, { code: 'KeyL', label: 'L' },
    { code: 'Semicolon', label: ';' }, { code: 'Quote', label: "'" },
    { code: 'Enter', label: 'Enter', width: 'w-24' }
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 'w-24' },
    { code: 'KeyZ', label: 'Z' }, { code: 'KeyX', label: 'X' }, { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' }, { code: 'KeyB', label: 'B' }, { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' }, { code: 'Comma', label: ',' }, { code: 'Period', label: '.' },
    { code: 'Slash', label: '/' },
    { code: 'ShiftRight', label: 'Shift', width: 'w-28' }
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', width: 'w-16' },
    { code: 'AltLeft', label: 'Alt', width: 'w-16' },
    { code: 'Space', label: 'Spacebar', width: 'w-72' },
    { code: 'AltRight', label: 'Alt', width: 'w-16' },
    { code: 'ControlRight', label: 'Ctrl', width: 'w-16' }
  ]
];

export default function MechKeyboardSoundSim() {
  const [selectedSwitch, setSelectedSwitch] = useState('blue');
  const [pressedKeys, setPressedKeys] = useState({});
  const [targetTextIdx, setTargetTextIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isCompleted, setIsCompleted] = useState(false);
  const [rgbMode, setRgbMode] = useState('cyber');

  const audioCtxRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize Web Audio
  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Synthesize keypress sound
  const playKeySound = useCallback((switchType) => {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (switchType === 'blue') {
      // Clicky Blue: Crisp High-pitch click noise + low thud
      const bufferSize = ctx.sampleRate * 0.02;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3200;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      // Thud pop
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.04);
      oscGain.gain.setValueAtTime(0.4, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);

    } else if (switchType === 'brown') {
      // Tactile Brown: Medium bump + plastic clack
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.04);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);

    } else if (switchType === 'red') {
      // Linear Red: Smooth quiet linear thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.05);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);

    } else if (switchType === 'cream') {
      // Thocky Cream: Deep subby marble thock
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.07);
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 350;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }, [getAudioCtx]);

  // Keydown / Keyup Listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent scrolling on Space
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
      }
      setPressedKeys(prev => ({ ...prev, [e.code]: true }));
      playKeySound(selectedSwitch);
    };

    const handleKeyUp = (e) => {
      setPressedKeys(prev => ({ ...prev, [e.code]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedSwitch, playKeySound]);

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Handle typing WPM calculation
  const targetText = SAMPLE_TEXTS[targetTextIdx];

  const handleInputChange = (e) => {
    const val = e.target.value;
    setUserInput(val);

    if (!startTime && val.length === 1) {
      setStartTime(Date.now());
    }

    if (startTime) {
      const elapsedMinutes = Math.max(1 / 60, (Date.now() - startTime) / 60000);
      // Calculate correct characters typed
      let correctChars = 0;
      for (let i = 0; i < val.length; i++) {
        if (val[i] === targetText[i]) correctChars++;
      }
      const currentWpm = Math.min(300, Math.round((correctChars / 5) / elapsedMinutes));
      const currentAcc = val.length > 0 ? Math.round((correctChars / val.length) * 100) : 100;
      setWpm(Number.isFinite(currentWpm) ? currentWpm : 0);
      setAccuracy(currentAcc);
    }

    if (val === targetText) {
      setIsCompleted(true);
    }
  };

  const resetTest = () => {
    setUserInput('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsCompleted(false);
    if (inputRef.current) inputRef.current.focus();
  };

  const nextText = () => {
    setTargetTextIdx((prev) => (prev + 1) % SAMPLE_TEXTS.length);
    resetTest();
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-emerald-400 to-yellow-400 bg-clip-text text-transparent flex items-center gap-2">
            <Keyboard className="w-7 h-7 text-blue-400" />
            Mechanical Keyboard Sound Simulator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time synthesized switch acoustics & interactive WPM typing speed test.
          </p>
        </div>

        {/* RGB Mode Selector */}
        <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs">
          <span className="text-slate-400 font-mono pl-2">RGB MODE:</span>
          {['cyber', 'monokai', 'neon'].map((mode) => (
            <button
              key={mode}
              onClick={() => setRgbMode(mode)}
              className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition-all ${
                rgbMode === mode
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Switch Selector Cards */}
      <div>
        <label className="text-xs font-mono text-slate-400 mb-2 flex items-center gap-1.5">
          <Volume2 className="w-4 h-4 text-cyan-400" /> SELECT SWITCH ACOUSTIC PROFILE
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(SWITCH_PROFILES).map(([key, profile]) => {
            const isSelected = selectedSwitch === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedSwitch(key)}
                className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden ${
                  isSelected
                    ? `bg-slate-800/90 ${profile.accent} shadow-lg ring-2 ring-blue-500/40`
                    : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${profile.color}`} />
                  {isSelected && <Sparkles className="w-4 h-4 text-cyan-400" />}
                </div>
                <div className="mt-2 font-bold text-slate-100">{profile.name}</div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{profile.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Virtual QWERTY Keyboard */}
      <div className="bg-slate-950 p-4 md:p-6 rounded-2xl border border-slate-800 shadow-inner overflow-x-auto">
        <div className="min-w-[680px] space-y-2 flex flex-col items-center">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1.5">
              {row.map((key) => {
                const isPressed = pressedKeys[key.code];
                const keyWidth = key.width || 'w-10 md:w-11';
                const profile = SWITCH_PROFILES[selectedSwitch];

                return (
                  <button
                    key={key.code}
                    onMouseDown={() => {
                      setPressedKeys(prev => ({ ...prev, [key.code]: true }));
                      playKeySound(selectedSwitch);
                    }}
                    onMouseUp={() => setPressedKeys(prev => ({ ...prev, [key.code]: false }))}
                    onMouseLeave={() => setPressedKeys(prev => ({ ...prev, [key.code]: false }))}
                    className={`h-11 md:h-12 ${keyWidth} rounded-lg border font-mono text-xs md:text-sm font-semibold transition-all duration-75 flex items-center justify-center select-none shadow-md ${
                      isPressed
                        ? `${profile.bgActive} translate-y-1 shadow-inner scale-95`
                        : rgbMode === 'neon'
                        ? 'bg-slate-900 border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-950/40'
                        : rgbMode === 'monokai'
                        ? 'bg-slate-900 border-amber-500/30 text-amber-300 hover:border-amber-400 hover:bg-amber-950/40'
                        : 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {key.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* WPM Speed Test Box */}
      <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-200">TYPING SPEED & ACCURACY TEST</h3>
          </div>

          <div className="flex items-center gap-4 text-sm font-mono">
            <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              SPEED: <span className="text-cyan-400 font-bold">{wpm} WPM</span>
            </div>
            <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              ACCURACY: <span className="text-emerald-400 font-bold">{accuracy}%</span>
            </div>
            <button
              onClick={resetTest}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all"
              title="Reset Test"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Prompt Text Display */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 font-mono text-base leading-relaxed tracking-wide select-none">
          {targetText.split('').map((char, idx) => {
            let charClass = 'text-slate-500';
            if (idx < userInput.length) {
              charClass = userInput[idx] === char ? 'text-emerald-400 bg-emerald-950/40 rounded' : 'text-rose-400 bg-rose-950/60 underline decoration-rose-500';
            } else if (idx === userInput.length) {
              charClass = 'text-white bg-blue-600/40 animate-pulse rounded';
            }
            return (
              <span key={idx} className={`${charClass} px-[1px]`}>
                {char}
              </span>
            );
          })}
        </div>

        {/* User Input Area */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={userInput}
            onChange={handleInputChange}
            disabled={isCompleted}
            placeholder="Type the sentence above to test key sound and speed..."
            className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-100 placeholder-slate-500 rounded-xl px-4 py-3 font-mono text-sm outline-none transition-all"
          />

          {isCompleted && (
            <div className="mt-4 p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl flex items-center justify-between text-emerald-300">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-400" />
                <span>Test Completed! You achieved <strong>{wpm} WPM</strong> with <strong>{accuracy}%</strong> accuracy.</span>
              </div>
              <button
                onClick={nextText}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition-all shadow-md"
              >
                Next Prompt
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
