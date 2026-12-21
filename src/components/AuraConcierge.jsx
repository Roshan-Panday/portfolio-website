import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Calculator,
  Compass,
  MessageCircle,
  Navigation,
  Palette,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useEditorialTheme } from '../redesign/components/ThemePaletteProvider';
import {
  formatINR,
  formatOrderSummary,
  formatUSD,
  openPrintableEstimate,
} from '../redesign/utils/orderFormatter';
import {
  buildBookingPrefillFromProfile,
  buildWelcomeMessage,
  buildWhatsAppPrefillUrl,
  clearSavedMessages,
  clearVisitorProfile,
  DEFAULT_CHIPS,
  generateRosaReply,
  loadSavedMessages,
  loadVisitorProfile,
  saveMessages,
  SITE_ROUTES,
  SITE_SECTIONS,
  THEME_OPTIONS,
} from './chatbot/rosaBrain';

const THEME_SHELL_STYLES = {
  'midnight-ice': {
    shellBg: 'rgba(8, 13, 26, 0.96)',
    headerBg: 'rgba(11, 19, 38, 0.98)',
    subBarBg: 'rgba(6, 10, 20, 0.94)',
    accent: '#38BDF8',
    accentGlow: 'rgba(56, 189, 248, 0.28)',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    accentBorder: 'rgba(56, 189, 248, 0.45)',
    badgeText: '#E2E8F0',
    userGrad: 'linear-gradient(135deg, #38BDF8 0%, #7DD3FC 100%)',
    userText: '#050914',
    sendBg: '#38BDF8',
    sendText: '#050914',
  },
  'cyber-aurora': {
    shellBg: 'rgba(10, 10, 26, 0.96)',
    headerBg: 'rgba(15, 14, 38, 0.98)',
    subBarBg: 'rgba(7, 7, 20, 0.94)',
    accent: '#2DD4BF',
    accentGlow: 'rgba(45, 212, 191, 0.28)',
    accentSoft: 'rgba(168, 85, 247, 0.18)',
    accentBorder: 'rgba(45, 212, 191, 0.45)',
    badgeText: '#ECFEFF',
    userGrad: 'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
    userText: '#FFFFFF',
    sendBg: '#2DD4BF',
    sendText: '#050914',
  },
  'solar-obsidian': {
    shellBg: 'rgba(14, 11, 10, 0.96)',
    headerBg: 'rgba(22, 17, 14, 0.98)',
    subBarBg: 'rgba(9, 8, 8, 0.94)',
    accent: '#F59E0B',
    accentGlow: 'rgba(245, 158, 11, 0.28)',
    accentSoft: 'rgba(245, 158, 11, 0.18)',
    accentBorder: 'rgba(245, 158, 11, 0.45)',
    badgeText: '#FEF3C7',
    userGrad: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
    userText: '#050914',
    sendBg: '#F59E0B',
    sendText: '#050914',
  },
  'velvet-prism': {
    shellBg: 'rgba(16, 9, 26, 0.96)',
    headerBg: 'rgba(25, 13, 40, 0.98)',
    subBarBg: 'rgba(10, 6, 18, 0.94)',
    accent: '#F472B6',
    accentGlow: 'rgba(236, 72, 153, 0.30)',
    accentSoft: 'rgba(236, 72, 153, 0.18)',
    accentBorder: 'rgba(244, 114, 182, 0.48)',
    badgeText: '#FCE7F3',
    userGrad: 'linear-gradient(135deg, #BE185D 0%, #7E22CE 100%)',
    userText: '#FFFFFF',
    sendBg: '#F472B6',
    sendText: '#050914',
  },
};

const SECTION_NUDGES = {
  'ed-services': 'Need help picking a tier or tallying your live quote?',
  services: 'Need help picking a tier or tallying your live quote?',
  'editorial-work': 'Ask about Honor of Kings GFX or the 15 live demos!',
  portfolio: 'Ask about Honor of Kings GFX or the 15 live demos!',
  'ed-contact': 'Ready to book or send a pre-filled WhatsApp brief?',
  contact: 'Ready to book or send a pre-filled WhatsApp brief?',
};

export function AuraConcierge({ variant = 'classic' }) {
  const { data, liveQuote, toggleOrderModal, setOrderPrefill, hideRosaTriggerCount } = usePortfolioStore();
  const { themeId, setThemeId } = useEditorialTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [visitorProfile, setVisitorProfile] = useState(loadVisitorProfile);
  const [messages, setMessages] = useState(() => {
    const saved = loadSavedMessages();
    if (saved) return saved;
    return [buildWelcomeMessage(loadVisitorProfile())];
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [activeSection, setActiveSection] = useState({ id: 'ed-hero', label: 'Hero' });
  const [dismissedNudges, setDismissedNudges] = useState({});

  const scrollBodyRef = useRef(null);
  const typingTimerRef = useRef(null);
  const inputRef = useRef(null);

  const isEditorial = variant === 'editorial';
  const hasEmailBackend = Boolean((import.meta.env.VITE_BOOKING_WEBHOOK_URL || '').trim());
  const palette = THEME_SHELL_STYLES[themeId] || THEME_SHELL_STYLES['midnight-ice'];

  const whatsappNumber =
    String(data?.profile?.contact?.whatsapp || '918700105930').replace(/\D/g, '') ||
    '918700105930';

  const liveTally = useMemo(
    () =>
      formatOrderSummary(liveQuote, {
        clientName: visitorProfile?.name || '',
        email: visitorProfile?.email || '',
        phone: visitorProfile?.phone || '',
        notes: [
          visitorProfile?.interest ? `Interest: ${visitorProfile.interest}` : '',
          visitorProfile?.budget ? `Budget: ${visitorProfile.budget}` : '',
          visitorProfile?.timeline ? `Timeline: ${visitorProfile.timeline}` : '',
        ]
          .filter(Boolean)
          .join(' | '),
        paymentSplit: (liveQuote?.totalINR || 0) < 10000 ? '50/50' : '30/40/30',
        whatsappNumber,
      }),
    [liveQuote, visitorProfile, whatsappNumber]
  );

  // Persist messages safely whenever they change
  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  // Auto-scroll chat body to latest message / typing indicator
  useEffect(() => {
    if (isOpen && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [messages, isOpen, isTyping]);

  // Focus input when opening on desktop & support Escape key to close
  useEffect(() => {
    if (!isOpen) return undefined;
    if (window.innerWidth >= 768) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Cleanup pending typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  // Passive Section Watcher (IntersectionObserver) on `/`
  useEffect(() => {
    const pathname = location.pathname || '/';
    if (pathname !== '/') {
      if (pathname.startsWith('/work')) setActiveSection({ id: 'route-work', label: 'Showcase (/work)' });
      else if (pathname.startsWith('/playground')) setActiveSection({ id: 'route-playground', label: 'Playground (/playground)' });
      else if (pathname.startsWith('/studio')) setActiveSection({ id: 'route-studio', label: 'Studio (/studio)' });
      else setActiveSection({ id: 'route-other', label: pathname });
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observed = [];
    const ratios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = null;
        let bestScore = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestScore) {
            bestScore = ratio;
            bestId = id;
          }
        });
        if (bestId) {
          const matched = SITE_SECTIONS.find(
            (s) => s.id === bestId || s.fallbackId === bestId
          );
          if (matched) {
            setActiveSection({ id: bestId, label: matched.label });
          }
        }
      },
      { threshold: [0.15, 0.35, 0.6], rootMargin: '-12% 0px -25% 0px' }
    );

    const attachTargets = () => {
      SITE_SECTIONS.forEach((sec) => {
        const el =
          document.getElementById(sec.id) ||
          (sec.fallbackId ? document.getElementById(sec.fallbackId) : null);
        if (el && !observed.includes(el)) {
          observed.push(el);
          observer.observe(el);
        }
      });
    };

    attachTargets();
    const retryId = setTimeout(attachTargets, 400);

    return () => {
      clearTimeout(retryId);
      observer.disconnect();
    };
  }, [location.pathname]);

  const scrollToSection = useCallback(
    (sectionId, fallbackId = null, fallbackRoute = '/') => {
      const attemptScroll = () => {
        const target =
          document.getElementById(sectionId) ||
          (fallbackId ? document.getElementById(fallbackId) : null);
        if (target) {
          if (window.lenis && typeof window.lenis.scrollTo === 'function') {
            window.lenis.scrollTo(target, { offset: -20, duration: 0.9 });
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return true;
        }
        return false;
      };

      if (location.pathname !== fallbackRoute) {
        navigate(fallbackRoute);
        setTimeout(attemptScroll, 240);
      } else {
        attemptScroll();
      }

      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
    },
    [location.pathname, navigate]
  );

  const handleNavigateTarget = useCallback(
    (target) => {
      if (!target) return;
      if (target.href) {
        window.open(target.href, '_blank', 'noopener,noreferrer');
        return;
      }
      if (target.to) {
        navigate(target.to);
        if (window.innerWidth < 768) setIsOpen(false);
        return;
      }
      if (target.sectionId) {
        scrollToSection(target.sectionId, target.fallbackId, '/');
      }
    },
    [navigate, scrollToSection]
  );

  const openBookingWithProfile = useCallback(
    (profOverride = null) => {
      const prof = profOverride || visitorProfile;
      setOrderPrefill(buildBookingPrefillFromProfile(prof));
      toggleOrderModal(true);
    },
    [visitorProfile, setOrderPrefill, toggleOrderModal]
  );

  const handleRestartChat = useCallback((alsoClearProfile = false) => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    setIsTyping(false);
    clearSavedMessages();

    const nextProfile = alsoClearProfile ? clearVisitorProfile() : visitorProfile;
    if (alsoClearProfile) {
      setVisitorProfile(nextProfile);
    }

    const freshWelcome = buildWelcomeMessage(nextProfile);
    if (!alsoClearProfile && nextProfile?.name) {
      freshWelcome.chips = [
        ...DEFAULT_CHIPS.slice(0, 4),
        { label: `Forget saved profile (${nextProfile.name})`, prompt: 'forget me' },
      ];
    }
    setMessages([freshWelcome]);
  }, [visitorProfile]);

  const sendUserPrompt = useCallback(
    (rawText, displayLabel = null) => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed || isTyping) return;

      const userMsg = {
        id: `u-${Date.now()}-${Math.random()}`,
        sender: 'user',
        text: displayLabel || trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      const reply = generateRosaReply({
        rawText: trimmed,
        profile: visitorProfile,
        liveTally,
        whatsappNumber,
        activeSectionLabel: activeSection.label,
        activeRoute: location.pathname || '/',
      });

      const delayMs = Math.min(650, Math.max(350, 320 + Math.round((reply.text?.length || 80) * 1.1)));

      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        setVisitorProfile(reply.updatedProfile || visitorProfile);

        if (reply.themeSwitch) {
          setThemeId(reply.themeSwitch);
        }

        if (reply.clearChat) {
          clearSavedMessages();
          setMessages([
            {
              id: `a-${Date.now()}-${Math.random()}`,
              sender: 'aura',
              text: reply.text,
              chips: reply.chips,
            },
          ]);
          return;
        }

        if (reply.navigateTo) {
          handleNavigateTarget(reply.navigateTo);
        }

        const botMsg = {
          id: `a-${Date.now()}-${Math.random()}`,
          sender: 'aura',
          text: reply.text,
          type: reply.type,
          links: reply.links,
          actions: reply.actions,
          chips: reply.chips,
          themeButtons: reply.themeButtons,
        };

        setMessages((prev) => [...prev, botMsg]);
      }, delayMs);
    },
    [
      isTyping,
      visitorProfile,
      liveTally,
      whatsappNumber,
      activeSection.label,
      location.pathname,
      setThemeId,
      handleNavigateTarget,
    ]
  );

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw || isTyping) return;
    setInput('');
    sendUserPrompt(raw);
  };

  const handleChipClick = (chip) => {
    if (chip.action === 'open_booking') {
      openBookingWithProfile();
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', text: chip.label },
        {
          id: `a-${Date.now() + 1}`,
          sender: 'aura',
          text: `Opened the Confirm & Send Order modal pre-filled with ${
            visitorProfile.name ? `your name (${visitorProfile.name}) and ` : ''
          }your ${liveTally.planName} (${formatINR(liveTally.totalINR)}) estimate!`,
        },
      ]);
      return;
    }
    if (chip.action === 'whatsapp_direct' && chip.href) {
      window.open(chip.href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (chip.prompt) {
      sendUserPrompt(chip.prompt, chip.label);
    }
  };

  const nudgeMessage =
    !isOpen &&
    location.pathname === '/' &&
    SECTION_NUDGES[activeSection.id] &&
    !dismissedNudges[activeSection.id]
      ? SECTION_NUDGES[activeSection.id]
      : null;

  const canSend = input.trim().length > 0 && !isTyping;

  return (
    <div
      className={`rosa-shell fixed z-[9990] flex flex-col ${
        isEditorial
          ? 'bottom-4 right-4 md:bottom-5 md:right-5 items-end'
          : 'bottom-4 right-4 md:bottom-5 md:right-5 items-end'
      }`}
    >
      {/* Mobile Backdrop when Bottom-Sheet is Open (< 768px) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm md:hidden z-[9988]"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slide-Up Chat Window (Responsive Bottom-Sheet < 768px, Floating Card >= 768px) */}
      {isOpen && (
        <div
          style={{
            background: palette.shellBg,
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: `0 24px 64px rgba(0, 0, 0, 0.68), 0 0 36px ${palette.accentGlow}`,
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
          className="rosa-panel z-[9990] fixed inset-x-0 bottom-0 h-[85dvh] max-h-[85dvh] md:static md:w-[410px] md:h-[590px] md:max-h-[82dvh] flex flex-col overflow-hidden transition-all"
          role="dialog"
          aria-label="ROSA AI Studio Concierge"
        >
          {/* Mobile Drag Handle */}
          <div
            className="md:hidden flex justify-center pt-2.5 pb-1 shrink-0"
            style={{ background: palette.headerBg }}
          >
            <span className="h-1 w-10 rounded-full bg-white/30" />
          </div>

          {/* Crisp High-Contrast Header */}
          <div
            style={{
              background: palette.headerBg,
              borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            }}
            className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                style={{
                  background: palette.accentSoft,
                  border: `1px solid ${palette.accentBorder}`,
                  color: palette.accent,
                }}
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              >
                <Sparkles className="w-4 h-4" />
              </div>

              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-white text-sm tracking-wide">
                    ROSA AI
                  </span>
                  {visitorProfile.name && (
                    <span
                      style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        color: '#F1F5F9',
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium max-w-[140px] truncate"
                    >
                      <User className="w-2.5 h-2.5 shrink-0" style={{ color: palette.accent }} />
                      <span className="truncate">Chatting with {visitorProfile.name}</span>
                    </span>
                  )}
                </div>

                <div
                  style={{ color: palette.badgeText }}
                  className="text-[10.5px] font-mono tracking-wider uppercase truncate mt-0.5"
                >
                  <span style={{ color: palette.accent }} className="font-bold">
                    LIVE QUOTE
                  </span>{' '}
                  · {liveTally.planName} · {formatINR(liveTally.totalINR)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleRestartChat(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  color: '#E2E8F0',
                }}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full hover:bg-white/20 hover:text-white transition-colors"
                title="Restart / Clear conversation"
                aria-label="Restart or clear conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: '#FFFFFF',
                }}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full hover:bg-white/25 transition-colors"
                aria-label="Close ROSA AI"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scroll-Aware Status + Horizontal Jump Strip */}
          <div
            style={{
              background: palette.subBarBg,
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            className="px-3 py-2 space-y-1.5 shrink-0"
          >
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-slate-300 truncate">
                <Compass className="w-3 h-3 shrink-0" style={{ color: palette.accent }} />
                <span>You&apos;re viewing:</span>
                <strong className="text-white truncate">{activeSection.label}</strong>
              </span>
              <span className="text-[9.5px] uppercase tracking-wider text-slate-400 shrink-0">
                Jump to
              </span>
            </div>

            <div className="rosa-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {SITE_SECTIONS.map((sec) => {
                const isCurrent =
                  location.pathname === '/' &&
                  (activeSection.id === sec.id || activeSection.id === sec.fallbackId);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id, sec.fallbackId, '/')}
                    style={{
                      background: isCurrent ? palette.accentSoft : 'rgba(255, 255, 255, 0.06)',
                      border: `1px solid ${
                        isCurrent ? palette.accentBorder : 'rgba(255, 255, 255, 0.14)'
                      }`,
                      color: isCurrent ? '#FFFFFF' : '#E2E8F0',
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-mono inline-flex items-center gap-1 hover:bg-white/15 transition-colors"
                  >
                    <Navigation className="w-2.5 h-2.5" style={{ color: palette.accent }} />
                    <span>{sec.shortLabel}</span>
                  </button>
                );
              })}

              {SITE_ROUTES.map((rt) => {
                const isCurrent = location.pathname === rt.to;
                return (
                  <button
                    key={rt.to}
                    type="button"
                    onClick={() => handleNavigateTarget({ to: rt.to })}
                    style={{
                      background: isCurrent ? palette.accentSoft : 'rgba(255, 255, 255, 0.06)',
                      border: `1px solid ${
                        isCurrent ? palette.accentBorder : 'rgba(255, 255, 255, 0.14)'
                      }`,
                      color: isCurrent ? '#FFFFFF' : '#E2E8F0',
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-mono inline-flex items-center gap-1 hover:bg-white/15 transition-colors"
                  >
                    <span>{rt.shortLabel}</span>
                    <ArrowUpRight className="w-2.5 h-2.5" style={{ color: palette.accent }} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Messages Body */}
          <div
            ref={scrollBodyRef}
            className="flex-1 p-4 overflow-y-auto space-y-3 text-left no-lenis overscroll-contain"
          >
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    style={
                      isUser
                        ? {
                            background: palette.userGrad,
                            color: palette.userText,
                          }
                        : {
                            borderLeft: `3px solid ${palette.accent}`,
                          }
                    }
                    className={`max-w-[90%] p-3.5 text-[12.5px] leading-relaxed space-y-2.5 ${
                      isUser
                        ? 'rosa-user-bubble font-semibold'
                        : 'rosa-bot-bubble'
                    }`}
                  >
                    <p className="m-0 whitespace-pre-line">{m.text}</p>

                    {/* Live Itemized Plan Tally Card */}
                    {m.type === 'tally' && (
                      <div className="rosa-tally-card p-3 space-y-2.5 font-mono text-[11px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span
                            style={{ color: palette.accent }}
                            className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Live Build Tally</span>
                          </span>
                          <span className="text-[10px] text-slate-300">
                            {liveTally.estimatedDays}d ETA
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-300">
                              {liveTally.category} · {liveTally.planName}
                            </span>
                            <span className="text-white font-bold">
                              {formatINR(liveTally.planPriceINR)}
                            </span>
                          </div>

                          {liveTally.extraPages.count > 0 && (
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-300">
                                Extra Pages ({liveTally.extraPages.count} ×{' '}
                                {formatINR(liveTally.extraPages.rateINR)})
                              </span>
                              <span className="text-white font-bold">
                                +{formatINR(liveTally.extraPages.subtotalINR)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="pt-1.5 border-t border-white/10 space-y-1">
                          <div className="text-[10px] uppercase tracking-wider text-slate-400">
                            Ticked Add-ons ({liveTally.addonsList.length})
                          </div>
                          {liveTally.addonsList.length > 0 ? (
                            liveTally.addonsList.map((a) => (
                              <div
                                key={a.id}
                                className="flex items-start justify-between gap-2 text-[10.5px] text-slate-100"
                              >
                                <span className="whitespace-normal break-words leading-snug">
                                  • {a.title}
                                </span>
                                <span style={{ color: palette.accent }} className="shrink-0">
                                  +{formatINR(a.priceINR)}
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="text-slate-400">None selected</div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-white/10 space-y-1">
                          <div className="flex items-baseline justify-between">
                            <span className="text-slate-300">Total Estimate</span>
                            <span
                              style={{ color: palette.accent }}
                              className="text-sm font-extrabold"
                            >
                              {formatINR(liveTally.totalINR)} ({formatUSD(liveTally.approxUSD)})
                            </span>
                          </div>
                          <div className="text-[10px] text-emerald-300">
                            {liveTally.paymentSplit.label}
                          </div>
                          <div className="text-[10px] text-slate-300">
                            {liveTally.paymentSplit.scheduleText}
                          </div>
                        </div>

                        <div className="pt-2 flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => openBookingWithProfile()}
                            style={{
                              background: palette.sendBg,
                              color: palette.sendText,
                            }}
                            className="w-full min-h-[38px] px-3 py-2 rounded-xl font-bold text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 hover:opacity-95"
                          >
                            {hasEmailBackend ? (
                              <Send className="w-3.5 h-3.5" />
                            ) : (
                              <MessageCircle className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {hasEmailBackend ? 'Book & Email Receipt' : 'Send Order on WhatsApp'}
                            </span>
                          </button>

                          <div className="grid grid-cols-2 gap-1.5">
                            <a
                              href={liveTally.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold flex items-center justify-center gap-1 no-underline"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>Quick WhatsApp</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => openPrintableEstimate(liveTally)}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[10px] font-bold flex items-center justify-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Print Estimate</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Quick Theme Switcher Buttons inside Chat */}
                    {m.themeButtons && (
                      <div className="space-y-1.5 pt-1">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-300">
                          <Palette className="w-3 h-3" style={{ color: palette.accent }} />
                          <span>Live Studio Themes</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {THEME_OPTIONS.map((t) => {
                            const isCurrent = themeId === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setThemeId(t.id)}
                                style={{
                                  background: isCurrent
                                    ? 'rgba(255, 255, 255, 0.16)'
                                    : 'rgba(255, 255, 255, 0.06)',
                                  border: `1px solid ${
                                    isCurrent ? t.swatch : 'rgba(255, 255, 255, 0.16)'
                                  }`,
                                  color: '#F8FAFC',
                                }}
                                className="px-2.5 py-2 rounded-xl text-[10.5px] font-mono inline-flex items-center gap-2 hover:bg-white/15 transition-colors"
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: t.swatch }}
                                />
                                <span className="truncate">{t.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Navigation Links inside chat bubble */}
                    {m.links?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.links.map((lnk) => (
                          <button
                            key={lnk.label}
                            type="button"
                            onClick={() => handleNavigateTarget(lnk)}
                            className="rosa-chip px-2.5 py-1.5 text-[10.5px] font-mono inline-flex items-center gap-1"
                          >
                            <span>{lnk.label}</span>
                            <ArrowUpRight className="w-3 h-3" style={{ color: palette.accent }} />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* In-Chat Booking & WhatsApp Handoff Buttons */}
                    {m.actions?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.actions.map((act) =>
                          act.type === 'open_booking' ? (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => openBookingWithProfile()}
                              style={{
                                background: palette.sendBg,
                                color: palette.sendText,
                              }}
                              className="px-3 py-1.5 rounded-xl font-mono font-bold text-[10.5px] inline-flex items-center gap-1.5 hover:opacity-95"
                            >
                              <Send className="w-3 h-3" />
                              <span>{act.label}</span>
                            </button>
                          ) : (
                            <a
                              key={act.label}
                              href={act.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04120B] font-mono font-bold text-[10.5px] inline-flex items-center gap-1.5 no-underline"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>{act.label}</span>
                            </a>
                          )
                        )}
                      </div>
                    )}

                    {/* Contextual Follow-Up Chips inside Bot Bubble */}
                    {!isUser && m.chips?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.chips.map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => handleChipClick(chip)}
                            className="rosa-chip px-2.5 py-1 text-[10.5px] font-medium transition-colors"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Natural 3-Dot Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div
                  style={{ borderLeft: `3px solid ${palette.accent}` }}
                  className="rosa-bot-bubble px-3.5 py-2.5 inline-flex items-center gap-1.5"
                  aria-label="ROSA AI is typing"
                >
                  <span
                    className="rosa-typing-dot"
                    style={{ backgroundColor: palette.accent, animationDelay: '0ms' }}
                  />
                  <span
                    className="rosa-typing-dot"
                    style={{ backgroundColor: palette.accent, animationDelay: '160ms' }}
                  />
                  <span
                    className="rosa-typing-dot"
                    style={{ backgroundColor: palette.accent, animationDelay: '320ms' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Crisp Dark Quick-Reply Chips Strip */}
          <div
            style={{
              background: palette.subBarBg,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            className="px-3 py-2 flex flex-wrap gap-1.5 shrink-0 max-h-24 overflow-y-auto no-lenis"
          >
            {DEFAULT_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="rosa-chip px-2.5 py-1 text-[10.5px] font-mono transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Dark Recessed Input Bar + High-Contrast Send Button */}
          <form
            onSubmit={handleFormSubmit}
            style={{
              background: palette.headerBg,
              borderTop: '1px solid rgba(255, 255, 255, 0.14)',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            }}
            className="p-3 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder="Ask ROSA (pricing, tally, GFX, AI, theme)..."
              aria-label="Message ROSA AI"
              style={{
                boxShadow: inputFocused ? `0 0 0 2px ${palette.accentBorder}` : 'none',
                borderColor: inputFocused ? palette.accent : 'rgba(255, 255, 255, 0.2)',
              }}
              className="rosa-input flex-1 min-h-[42px] px-3.5 py-2 text-xs focus:outline-none transition-shadow"
            />
            <button
              type="submit"
              disabled={!canSend}
              style={{
                background: palette.sendBg,
                color: palette.sendText,
                opacity: canSend ? 1 : 0.42,
              }}
              className={`min-w-[42px] min-h-[42px] p-2 rounded-xl font-bold inline-flex items-center justify-center transition-opacity ${
                canSend ? 'hover:opacity-90' : '!cursor-not-allowed'
              }`}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Closed Floating Trigger + Gentle Non-Intrusive Desktop Companion Nudge */}
      {!isOpen && hideRosaTriggerCount === 0 && (
        <div className="flex items-center gap-2.5">
          {nudgeMessage && (
            <div
              style={{
                background: palette.shellBg,
                border: `1px solid ${palette.accentBorder}`,
                boxShadow: `0 12px 30px rgba(0, 0, 0, 0.55)`,
                color: '#F1F5F9',
              }}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium max-w-[270px]"
            >
              <span
                className="w-2 h-2 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: palette.accent }}
              />
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="text-left truncate hover:text-white bg-transparent border-0 p-0 text-[#F1F5F9]"
              >
                {nudgeMessage}
              </button>
              <button
                type="button"
                onClick={() =>
                  setDismissedNudges((prev) => ({ ...prev, [activeSection.id]: true }))
                }
                aria-label="Dismiss hint"
                className="p-0.5 rounded-full text-slate-400 hover:text-white bg-transparent border-0 shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            style={
              !isEditorial
                ? {
                    background: palette.headerBg,
                    borderColor: palette.accentBorder,
                    color: '#FFFFFF',
                    boxShadow: `0 14px 36px rgba(3, 6, 15, 0.72), 0 0 22px ${palette.accentGlow}`,
                  }
                : undefined
            }
            className="ed-rosa-trigger group"
            title="Open ROSA AI Studio Guide"
            aria-label="Open ROSA AI Studio Guide"
            aria-expanded={false}
          >
            <Sparkles
              className="w-5 h-5 md:hidden"
              style={{ color: palette.accent }}
            />
            <span
              className="hidden md:inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor: palette.accent,
                boxShadow: `0 0 10px ${palette.accent}`,
              }}
            />
            <span className="hidden md:inline text-[11px] font-mono uppercase tracking-[0.16em] font-semibold text-white">
              ROSA AI
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default AuraConcierge;
