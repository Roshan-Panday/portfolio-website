import React, { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INTERACTION_MODES } from '../store/useThemeStore';
import { useModeContent } from '../hooks/useModeContent';
import { Terminal, Sparkles, ArrowDown, Zap, Heart, Code2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Mode-specific story config — changes layout feel, accent language, icons
const MODE_STORY_CONFIG = {
  aurora: {
    headerPrefix: 'CINEMATIC JOURNEY',
    headerTitle: 'The Architecture of',
    headerAccent: 'an Independent Builder',
    subtitle: 'From low-level C++ engines to full-stack AI systems — scroll through the defining chapters.',
    cardBg: 'bg-[#0a0a1a]/90 backdrop-blur-xl border border-white/10',
    tagStyle: 'bg-white/5 border border-white/10 text-gray-300',
    scrollHint: 'Scroll to navigate chapters ↓',
    cardClass: 'aurora-card',
    quoteDecor: '❝',
    progressGradient: 'from-[#00d4ff] via-[#7b00ff] to-[#ff006e]',
  },
  prism: {
    headerPrefix: '✨ MY STORY',
    headerTitle: 'The Glow-Up Story of',
    headerAccent: 'a Digital Creator',
    subtitle: 'Every chapter is a vibe check — building real things with real passion. Swipe through! 🌸',
    cardBg: 'bg-[#1a0028]/80 backdrop-blur-xl border border-pink-400/20',
    tagStyle: 'bg-pink-500/10 border border-pink-400/30 text-pink-300',
    scrollHint: 'Keep scrolling babe ✨',
    cardClass: 'prism-card',
    quoteDecor: '💭',
    progressGradient: 'from-[#ff6b9d] via-[#c084fc] to-[#ffd93d]',
  },
  void: {
    headerPrefix: '> INIT_BIOGRAPHY.exe',
    headerTitle: '[LOADING] Story of',
    headerAccent: 'Root@RoshanPanday',
    subtitle: '> System: 5 chapters loaded. Memory leak: 0. Bugs fixed: countless. Scroll to execute.',
    cardBg: 'bg-black/95 backdrop-blur-xl border border-[#00ff88]/20',
    tagStyle: 'bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] font-mono',
    scrollHint: '[ SCROLL TO CONTINUE ] ↓↓↓',
    cardClass: 'void-card',
    quoteDecor: '//',
    progressGradient: 'from-[#00ff88] via-[#00ff88] to-[#ff2079]',
  },
  rosa: {
    headerPrefix: 'ROSA INTELLIGENCE CORE v2.1',
    headerTitle: 'Identity Profile:',
    headerAccent: 'ROSHAN_PANDAY.bio',
    subtitle: 'BIOGRAPHICAL DATA RETRIEVED — 5 classified intel chapters. Engage scroll protocol.',
    cardBg: 'bg-[#001428]/90 backdrop-blur-xl border border-[#00c8ff]/20',
    tagStyle: 'bg-[#00c8ff]/10 border border-[#00c8ff]/30 text-[#00c8ff] font-mono',
    scrollHint: '◈ SCROLL TO ACCESS NEXT RECORD ◈',
    cardClass: 'rosa-card',
    quoteDecor: '◤',
    progressGradient: 'from-[#00c8ff] via-[#0080ff] to-[#ff7700]',
  },
};

export default function Story() {
  const { mode, storyTimelineItems } = useModeContent();
  const timelineItems = storyTimelineItems;

  const modeConfig = MODE_STORY_CONFIG[mode] || MODE_STORY_CONFIG.aurora;
  const modeTheme = INTERACTION_MODES[mode] || INTERACTION_MODES.aurora;


  const scopeRef = useRef(null);
  const triggerRef = useRef(null);
  const mobileCardRefs = useRef([]);
  const [activeStep, setActiveStep] = useState(0);
  const [isDesktop, setIsDesktop] = useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true);
  const [isEntering, setIsEntering] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Desktop ScrollTrigger — shorter pin, faster transitions
  useEffect(() => {
    if (!isDesktop || !scopeRef.current || !triggerRef.current) return;

    const ctx = gsap.context((self) => {
      const cards = self.selector('.story-card');
      const dots = self.selector('.story-dot');
      const progressLine = self.selector('.story-progress-fill')[0];

      // 400px per chapter = much faster to scroll through
      const totalScrollDuration = timelineItems.length * 400;

      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'story-pin-trigger',
          trigger: triggerRef.current,
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: `+=${totalScrollDuration}`,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const step = Math.min(
              Math.floor(self.progress * timelineItems.length),
              timelineItems.length - 1
            );
            setActiveStep(step);
          },
        },
      });

      if (progressLine) {
        tl.to(progressLine, { height: '100%', ease: 'none' }, 0);
      }

      timelineItems.forEach((item, idx) => {
        const card = cards[idx];
        const dot = dots[idx];
        const isFirst = idx === 0;
        const isLast = idx === timelineItems.length - 1;

        if (dot) {
          tl.to(dot, {
            scale: 1.4,
            borderColor: item.color,
            backgroundColor: item.color,
            boxShadow: `0 0 20px ${item.color}`,
            duration: 0.3,
          }, idx * 1.2);
        }

        if (card) {
          // Entrance
          tl.fromTo(card,
            { opacity: isFirst ? 1 : 0, y: isFirst ? 0 : 60, scale: isFirst ? 1 : 0.92 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' },
            idx * 1.2
          );

          // Exit — fade up and out before next card
          if (!isLast) {
            tl.to(card, {
              opacity: 0, y: -50, scale: 0.94,
              duration: 0.4, ease: 'power2.in',
            }, (idx + 1) * 1.2 - 0.2);
          }
        }
      });
    }, scopeRef);

    return () => ctx.revert();
  }, [isDesktop, timelineItems]);

  // Micro-reveal animations for active card
  useEffect(() => {
    if (!isDesktop || !scopeRef.current) return;
    setIsEntering(true);
    const activeCardEl = scopeRef.current.querySelector(`.story-card[data-step="${activeStep}"]`);
    if (!activeCardEl) return;

    const ctx = gsap.context(() => {
      const elements = [
        { el: activeCardEl.querySelector('.story-period'), from: { x: -30, opacity: 0 }, at: 0 },
        { el: activeCardEl.querySelector('.story-tag'), from: { y: -10, opacity: 0 }, at: 0.1 },
        { el: activeCardEl.querySelectorAll('.story-title-word'), from: { y: 40, opacity: 0 }, stagger: 0.06, at: 0.15 },
        { el: activeCardEl.querySelector('.story-underline'), from: { scaleX: 0 }, to: { scaleX: 1, transformOrigin: 'left center' }, at: 0.2 },
        { el: activeCardEl.querySelector('.story-role'), from: { y: 10, opacity: 0 }, at: 0.28 },
        { el: activeCardEl.querySelector('.story-desc'), from: { y: 20, opacity: 0 }, at: 0.33 },
        { el: activeCardEl.querySelector('.story-quote'), from: { y: 15, opacity: 0 }, at: 0.38 },
        { el: activeCardEl.querySelectorAll('.story-tech-tag'), from: { scale: 0.8, opacity: 0 }, stagger: 0.04, at: 0.44 },
      ];

      const tl = gsap.timeline({ onComplete: () => setIsEntering(false) });
      elements.forEach(({ el, from, to, stagger, at }) => {
        if (!el || (el.length === 0)) return;
        const toProps = { ...(to || {}), opacity: 1, y: 0, x: 0, scale: 1, duration: 0.45, ease: 'power2.out' };
        if (stagger) toProps.stagger = stagger;
        tl.fromTo(el, from, toProps, at);
      });
    }, activeCardEl);

    return () => ctx.revert();
  }, [activeStep, isDesktop]);

  // Mobile card reveals
  useEffect(() => {
    if (isDesktop || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      const cards = scopeRef.current.querySelectorAll('.story-mobile-card');
      cards.forEach((card, idx) => {
        gsap.fromTo(card,
          { opacity: 0, y: 60, scale: 0.95 },
          {
            opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out',
            scrollTrigger: {
              trigger: card, start: 'top 85%',
              toggleActions: 'play none none reverse',
              onEnter: () => setActiveStep(idx),
              onEnterBack: () => setActiveStep(idx),
            },
          }
        );
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [isDesktop, timelineItems]);

  const handleStepClick = (idx) => {
    setActiveStep(idx);
    // No forced window.scrollTo — user controls scroll themselves
  };

  const handleMobileDotClick = (idx) => {
    setActiveStep(idx);
    if (mobileCardRefs.current[idx]) {
      mobileCardRefs.current[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const accentColor = modeTheme.accent;
  const activeItem = timelineItems[activeStep] || timelineItems[0];

  return (
    <section
      id="story"
      ref={triggerRef}
      className="relative bg-[var(--bg,#020209)] overflow-hidden border-t border-white/5 flex flex-col items-center justify-center"
      style={{ minHeight: '100vh' }}
    >
      {/* CSS for animations */}
      <style>{`
        @keyframes pulseNode {
          0%, 100% { transform: scale(1.3); box-shadow: 0 0 12px var(--node-color,#00d4ff); }
          50% { transform: scale(1.6); box-shadow: 0 0 28px var(--node-color,#00d4ff); }
        }
        .pulsing-node { animation: pulseNode 2s infinite ease-in-out; }

        /* VOID mode card glow */
        .theme-void .void-card { border-color: rgba(0,255,136,0.2) !important; }
        .theme-void .void-card::before {
          content:'';position:absolute;inset:0;pointer-events:none;
          background: repeating-linear-gradient(0deg,rgba(0,255,136,0.02),rgba(0,255,136,0.02) 1px,transparent 1px,transparent 4px);
          border-radius:1.5rem;z-index:0;
        }

        /* PRISM mode card shimmer */
        @keyframes prismShimmer {
          0%,100% { box-shadow: 0 0 20px rgba(255,107,157,0.15); }
          50% { box-shadow: 0 0 40px rgba(192,132,252,0.25); }
        }
        .theme-prism .prism-card { animation: prismShimmer 3s ease-in-out infinite; }

        /* ROSA mode HUD corners */
        .theme-rosa .rosa-card::before,.theme-rosa .rosa-card::after {
          content:'';position:absolute;width:16px;height:16px;border-color:rgba(0,200,255,0.5);border-style:solid;
        }
        .theme-rosa .rosa-card::before { top:8px;left:8px;border-width:2px 0 0 2px; }
        .theme-rosa .rosa-card::after  { bottom:8px;right:8px;border-width:0 2px 2px 0; }
      `}</style>

      {/* Full-screen chapter color backdrop */}
      {timelineItems.map((item, idx) => (
        <div
          key={`backdrop-${item.id}`}
          className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-in-out z-0"
          style={{
            opacity: activeStep === idx ? 1 : 0,
            background: `radial-gradient(circle at 50% 60%, ${item.color}22 0%, ${modeTheme.bg}ee 60%, ${modeTheme.bg} 100%)`,
          }}
        />
      ))}

      {/* Grid texture (aurora/rosa only) */}
      {(mode === 'aurora' || mode === 'rosa') && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      )}

      {/* Scanlines (void) */}
      {mode === 'void' && (
        <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg,#00ff88,#00ff88 1px,transparent 1px,transparent 3px)' }}
        />
      )}

      {/* Ambient corner glows */}
      <div className="absolute top-0 right-0 w-96 h-96 blur-[150px] pointer-events-none rounded-full opacity-60"
        style={{ background: accentColor + '18' }} />
      <div className="absolute bottom-0 left-0 w-80 h-80 blur-[130px] pointer-events-none rounded-full opacity-40"
        style={{ background: modeTheme.secondary + '14' }} />

      <div ref={scopeRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center min-h-screen w-full" style={{ minHeight: '100vh' }}>

        {/* Section Header — compact, mode-aware */}
        <div className="text-center pt-[70px] pb-4 space-y-2 shrink-0">
          <div className="flex items-center justify-center gap-2 text-xs font-mono tracking-widest uppercase mb-2"
            style={{ color: accentColor }}>
            {mode === 'void' ? <Code2 className="w-3.5 h-3.5" /> : mode === 'prism' ? <Heart className="w-3.5 h-3.5" /> : mode === 'rosa' ? <Zap className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{modeConfig.headerPrefix}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight" style={{ color: 'var(--text, #f0f0ff)' }}>
            {modeConfig.headerTitle}{' '}
            <span style={{ color: accentColor }}>{modeConfig.headerAccent}</span>
          </h2>
          <p className="text-sm sm:text-base max-w-2xl mx-auto mt-2" style={{ color: 'rgba(200,200,230,0.6)' }}>
            {modeConfig.subtitle}
          </p>

          {/* Scroll hint */}
          {isDesktop && (
            <div className="flex items-center justify-center gap-2 pt-2 text-xs font-mono animate-bounce"
              style={{ color: accentColor + 'aa' }}>
              <ArrowDown className="w-3 h-3" />
              {modeConfig.scrollHint}
            </div>
          )}
        </div>

        {/* Main Content — fills remaining viewport below header */}
        {isDesktop ? (
          <div className="flex-1 grid grid-cols-12 gap-8 pb-6 items-center justify-center w-full my-auto" style={{ minHeight: 'calc(100vh - 220px)' }}>

            {/* Left: Story Cards — absolutely stacked, fills left 7 cols */}
            <div className="col-span-7 relative h-full flex items-center justify-center my-auto">
              <div className="relative w-full flex items-center justify-center my-auto" style={{ height: 'min(560px, 70vh)' }}>
                {timelineItems.map((item, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <div
                      key={item.id}
                      data-step={idx}
                      className={`story-card ${modeConfig.cardClass} absolute inset-0 my-auto p-8 sm:p-10 rounded-3xl flex flex-col justify-between transition-all duration-200 ${modeConfig.cardBg} ${
                        isActive ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
                      }`}
                      style={{
                        borderColor: isActive ? `${item.color}55` : undefined,
                        boxShadow: isActive ? `0 0 60px ${item.color}18, 0 25px 50px rgba(0,0,0,0.5)` : 'none',
                        opacity: isActive ? 1 : 0,
                      }}
                    >
                      {/* Chapter badge row */}
                      <div className="flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                          <span className="story-chapter-badge px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase border"
                            style={{ color: item.color, borderColor: `${item.color}40`, backgroundColor: `${item.color}15` }}>
                            {item.chapter}
                          </span>
                          <span className="story-period text-xs font-mono text-gray-400 font-semibold">{item.period}</span>
                        </div>
                        <span className={`story-tag px-3 py-1 rounded-full text-[11px] font-mono ${modeConfig.tagStyle}`}>
                          {item.tag}
                        </span>
                      </div>

                      {/* Title + role + desc — center fills the card */}
                      <div className="flex-1 space-y-4 py-4">
                        <div className="relative pb-3">
                          <h3 className="story-title text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight" style={{ color: 'var(--text, #fff)' }}>
                            {item.title.split(' ').map((word, wIdx) => (
                              <span key={wIdx} className="inline-block overflow-hidden mr-2">
                                <span className="story-title-word inline-block">{word}</span>
                              </span>
                            ))}
                          </h3>
                          <div className="story-underline absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full"
                            style={{ backgroundColor: item.color }} />
                        </div>

                        <div className="story-role text-xs font-mono font-semibold flex items-center gap-2" style={{ color: accentColor }}>
                          <Terminal className="w-4 h-4" />
                          <span>{item.role}</span>
                        </div>

                        <p className="story-desc text-sm sm:text-base leading-relaxed" style={{ color: 'rgba(200,200,230,0.75)' }}>
                          {item.desc}
                        </p>

                        {item.quote && (
                          <blockquote className="story-quote p-4 rounded-xl border-l-4 text-xs sm:text-sm italic"
                            style={{ borderColor: item.color, backgroundColor: item.color + '10', color: 'rgba(220,220,240,0.8)' }}>
                            {modeConfig.quoteDecor} {item.quote}
                          </blockquote>
                        )}
                      </div>

                      {/* Tech tags */}
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-white/8 shrink-0">
                        {item.tech?.map((t, i) => (
                          <span key={i} className="story-tech-tag px-2.5 py-1 rounded-lg text-xs font-mono"
                            style={{ backgroundColor: item.color + '12', borderColor: item.color + '30', border: '1px solid', color: 'rgba(200,210,230,0.8)' }}>
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Vertical Timeline Rail */}
            <div className="col-span-5 relative border-l border-white/10 pl-8 py-6 space-y-6 h-full flex flex-col justify-center my-auto">
              {/* Progress fill */}
              <div className={`story-progress-fill absolute left-[-1.5px] top-0 w-[3px] bg-gradient-to-b ${modeConfig.progressGradient} shadow-[0_0_10px_var(--accent)]`}
                style={{ height: `${((activeStep + 1) / timelineItems.length) * 100}%`, transition: 'height 0.4s ease' }} />

              {timelineItems.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <div key={`rail-${item.id}`}
                    onClick={() => handleStepClick(idx)}
                    className={`group cursor-pointer transition-all duration-300 flex items-start gap-4 ${isActive ? 'opacity-100 translate-x-2' : 'opacity-35 hover:opacity-70'}`}
                  >
                    <div className={`story-dot w-4 h-4 rounded-full border-2 mt-0.5 transition-all duration-300 shrink-0 ${isActive ? 'pulsing-node' : 'border-white/20 bg-transparent group-hover:border-white/50'}`}
                      style={{
                        borderColor: isActive ? item.color : undefined,
                        backgroundColor: isActive ? item.color : undefined,
                        boxShadow: isActive ? `0 0 15px ${item.color}` : undefined,
                        '--node-color': item.color,
                      }} />
                    <div>
                      <div className="text-[10px] font-mono tracking-widest font-bold uppercase text-gray-500">{item.period}</div>
                      <div className={`text-sm font-bold mt-0.5 transition-colors leading-tight ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}
                        style={{ color: isActive ? item.color : undefined }}>
                        {item.chapter} — {item.title}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Mode-specific decorative element */}
              {mode === 'rosa' && (
                <div className="mt-4 pt-4 border-t border-[#00c8ff]/20">
                  <div className="text-[10px] font-mono text-[#00c8ff]/50 space-y-1">
                    <div>◈ ROSA INTEL CORE v2.1</div>
                    <div>◈ BIO_RECORDS: {timelineItems.length} chapters</div>
                    <div>◈ ACCESS LEVEL: PUBLIC</div>
                  </div>
                </div>
              )}
              {mode === 'void' && (
                <div className="mt-4 pt-4 border-t border-[#00ff88]/10">
                  <div className="text-[10px] font-mono text-[#00ff88]/40 space-y-1">
                    <div>$ chapters --loaded {timelineItems.length}</div>
                    <div>$ current --chapter {activeStep + 1}</div>
                    <div>$ status: <span className="text-[#00ff88]/70">ACTIVE</span></div>
                  </div>
                </div>
              )}
              {mode === 'prism' && (
                <div className="mt-4 pt-4 border-t border-pink-400/20">
                  <div className="text-xs font-mono text-pink-400/50">✨ {activeStep + 1} of {timelineItems.length} chapters</div>
                </div>
              )}
            </div>
          </div>

        ) : (
          /* Mobile — vertically stacked fluid scroll */
          <div className="flex-1 pb-12 space-y-5">
            {/* Mobile dot strip */}
            <div className="sticky top-20 z-30 py-2.5 px-4 rounded-full backdrop-blur-md border border-white/10 flex items-center justify-center gap-4 max-w-xs mx-auto mb-4"
              style={{ backgroundColor: modeTheme.surface + 'e0' }}>
              {timelineItems.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button key={`mobile-dot-${item.id}`}
                    onClick={() => handleMobileDotClick(idx)}
                    className="group relative flex items-center justify-center p-1"
                    aria-label={`Jump to ${item.chapter}`}>
                    <span className={`story-dot w-3.5 h-3.5 rounded-full border transition-all duration-300 ${isActive ? 'scale-125 pulsing-node' : 'border-white/30 bg-white/10'}`}
                      style={{
                        borderColor: isActive ? item.color : undefined,
                        backgroundColor: isActive ? item.color : undefined,
                        boxShadow: isActive ? `0 0 15px ${item.color}` : undefined,
                        '--node-color': item.color,
                      }} />
                  </button>
                );
              })}
            </div>

            {timelineItems.map((item, idx) => (
              <div key={`mobile-card-${item.id}`}
                ref={(el) => (mobileCardRefs.current[idx] = el)}
                className={`story-mobile-card ${modeConfig.cardClass} p-6 rounded-2xl space-y-4 shadow-xl ${modeConfig.cardBg}`}
                style={{ borderColor: `${item.color}40` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="story-chapter-badge px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border"
                      style={{ color: item.color, borderColor: `${item.color}40`, backgroundColor: `${item.color}15` }}>
                      {item.chapter}
                    </span>
                    <span className="story-period text-xs font-mono text-gray-400">{item.period}</span>
                  </div>
                  <span className={`story-tag px-2.5 py-0.5 rounded-full text-[10px] font-mono ${modeConfig.tagStyle}`}>{item.tag}</span>
                </div>

                <div className="space-y-2">
                  <div className="relative pb-2">
                    <h3 className="story-title text-lg sm:text-2xl font-bold tracking-tight" style={{ color: 'var(--text, #fff)' }}>
                      {item.title.split(' ').map((word, wIdx) => (
                        <span key={wIdx} className="inline-block overflow-hidden mr-1.5">
                          <span className="story-title-word inline-block">{word}</span>
                        </span>
                      ))}
                    </h3>
                    <div className="story-underline absolute bottom-0 left-0 h-[2px] w-full origin-left" style={{ backgroundColor: item.color }} />
                  </div>
                  <div className="story-role text-xs font-mono flex items-center gap-1.5" style={{ color: accentColor }}>
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{item.role}</span>
                  </div>
                </div>

                <p className="story-desc text-xs sm:text-sm leading-relaxed" style={{ color: 'rgba(200,200,230,0.7)' }}>{item.desc}</p>

                {item.quote && (
                  <blockquote className="story-quote p-3 rounded-lg border-l-2 text-xs italic"
                    style={{ borderColor: item.color, backgroundColor: item.color + '0e', color: 'rgba(200,210,230,0.75)' }}>
                    {modeConfig.quoteDecor} {item.quote}
                  </blockquote>
                )}

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                  {item.tech?.map((t, i) => (
                    <span key={i} className="story-tech-tag px-2 py-0.5 rounded text-[10px] font-mono"
                      style={{ backgroundColor: item.color + '10', color: 'rgba(200,210,230,0.7)' }}>
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
