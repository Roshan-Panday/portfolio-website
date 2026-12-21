import { create } from 'zustand';

/**
 * 4 Interaction Modes — each completely different experience:
 *
 * AURORA    – Clean, professional, calm dark theme. Smooth eases, subtle animations.
 *             Target: business professionals, recruiters, general visitors.
 *
 * PRISM     – Vivid, bright, warm gradient palette. Bouncy spring animations, rounded bubbly UI.
 *             Playful confetti cursor. Target: creative professionals, vibrant aesthetic lovers.
 *
 * VOID      – Cyberpunk neon on pitch black, matrix scanlines, glitch transitions, neon cursor.
 *             Target: Gen Z, engineers & coders, gamers, bold dark theme lovers.
 *
 * ROSA      – Sci-Fi holographic, hex grid overlay, JARVIS-style HUD elements, arc reactor glow.
 *             Target: tech enthusiasts, sci-fi lovers, Tony Stark fans.
 */
export const INTERACTION_MODES = {
  aurora: {
    id: 'aurora',
    name: 'Aurora Protocol',
    tagline: 'Clean • Professional • Timeless',
    emoji: '🌊',
    accent: '#00d4ff',
    secondary: '#7b00ff',
    bg: '#020209',
    surface: '#0a0a14',
    text: '#f0f0ff',
    swatches: ['#00d4ff', '#7b00ff', '#020209'],
    cursorStyle: 'default',        // clean dot cursor, cyan glow
    particleDensity: 'medium',
    transitionStyle: 'smooth',     // ease-in-out, 0.4s
    animationIntensity: 'subtle',  // gentle scroll reveals
    bodyClass: 'theme-aurora',
  },
  prism: {
    id: 'prism',
    name: 'Prism Radiance',
    tagline: 'Editorial • Soft Rose & Champagne Gold',
    emoji: '✨',
    accent: '#ff6b9d',
    secondary: '#f4d068',
    bg: '#0b0711',
    surface: '#150e20',
    text: '#fdf0f5',
    swatches: ['#ff6b9d', '#f4d068', '#0b0711'],
    cursorStyle: 'sparkle',        // sparkle trail, pink
    particleDensity: 'high',
    transitionStyle: 'smooth',     // elegant editorial transition
    animationIntensity: 'energetic',
    bodyClass: 'theme-prism',
  },
  void: {
    id: 'void',
    name: 'Void.exe',
    tagline: 'Dark • Neon Cyan & Violet • High-Tech',
    emoji: '⚡',
    accent: '#00f3ff',
    secondary: '#9d4edd',
    bg: '#030308',
    surface: '#0a0a14',
    text: '#e0f7fc',
    swatches: ['#00f3ff', '#9d4edd', '#030308'],
    cursorStyle: 'glitch',         // precision reticle crosshair
    particleDensity: 'dense',
    transitionStyle: 'smooth',     // clean high-tech transitions
    animationIntensity: 'precise',
    bodyClass: 'theme-void',
  },
  rosa: {
    id: 'rosa',
    name: 'ROSA AI',
    tagline: 'Sci-Fi • Holographic • Reactive',
    emoji: '🤖',
    accent: '#00c8ff',
    secondary: '#ff7700',
    bg: '#000510',
    surface: '#001428',
    text: '#c8f0ff',
    swatches: ['#00c8ff', '#ff7700', '#000510'],
    cursorStyle: 'hud',            // HUD targeting reticle cursor
    particleDensity: 'medium',
    transitionStyle: 'holo',       // holographic scan lines on transitions
    animationIntensity: 'precise', // military-precise, snappy
    bodyClass: 'theme-rosa',
  },
};

/** Visitor purposes (professional terminology) */
export const VISITOR_PURPOSES = [
  { id: 'prospect', label: 'Prospective Client', desc: 'Looking to hire for a project', icon: '💼' },
  { id: 'recruiter', label: 'Talent Scout', desc: 'Evaluating for a role or team', icon: '🔍' },
  { id: 'peer', label: 'Fellow Developer', desc: 'Just exploring the craft', icon: '👨‍💻' },
  { id: 'casual', label: 'Curious Explorer', desc: 'Here for vibes and inspiration', icon: '🚀' },
];

/** Identity groups with suggested modes */
export const IDENTITY_GROUPS = [
  {
    id: 'professional',
    label: 'Professional',
    desc: 'Business-focused, results-driven',
    icon: '💼',
    suggestedMode: 'aurora',
  },
  {
    id: 'creative',
    label: 'Creative Spirit',
    desc: 'Visual, expressive, vibrant taste',
    icon: '🎨',
    suggestedMode: 'prism',
  },
  {
    id: 'digitalNative',
    label: 'Digital Native',
    desc: 'Bold, unfiltered, Gen Z energy',
    icon: '⚡',
    suggestedMode: 'void',
  },
  {
    id: 'techEnthusiast',
    label: 'Tech Enthusiast',
    desc: 'Sci-fi, AI, futurist mindset',
    icon: '🤖',
    suggestedMode: 'rosa',
  },
];

/** Log a visitor session to localStorage */
function logVisitorSession(data) {
  try {
    const sessions = JSON.parse(localStorage.getItem('rp_visitor_log') || '[]');
    sessions.push({
      ...data,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screenRes: `${window.screen.width}x${window.screen.height}`,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      referrer: document.referrer || 'direct',
      sessionId: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    });
    // Keep only last 200 sessions
    if (sessions.length > 200) sessions.splice(0, sessions.length - 200);
    localStorage.setItem('rp_visitor_log', JSON.stringify(sessions));
  } catch (e) {
    // silently fail if storage is full
  }
}

const STORAGE_KEY = 'rp_experience_mode';
const SESSION_ONBOARD_KEY = 'rp_session_onboarded'; // resets every browser session

const savedMode = localStorage.getItem(STORAGE_KEY) || 'aurora';
// Show onboarding every new browser session (sessionStorage resets on tab close)
const isOnboarded = sessionStorage.getItem(SESSION_ONBOARD_KEY) === 'true';

export const useThemeStore = create((set, get) => ({
  mode: INTERACTION_MODES[savedMode] ? savedMode : 'aurora',
  showOnboarding: !isOnboarded,
  visitorData: null,
  activeSection: 'hero',

  setMode: (modeId) => {
    if (!INTERACTION_MODES[modeId]) return;
    localStorage.setItem(STORAGE_KEY, modeId);
    set({ mode: modeId });
  },

  setActiveSection: (sectionId) => {
    if (sectionId && get().activeSection !== sectionId) {
      set({ activeSection: sectionId });
    }
  },

  completeOnboarding: (visitorData) => {
    const suggestedMode = visitorData.suggestedMode || 'aurora';
    localStorage.setItem(STORAGE_KEY, suggestedMode);
    // Mark as onboarded for this browser SESSION only
    sessionStorage.setItem(SESSION_ONBOARD_KEY, 'true');
    logVisitorSession(visitorData);
    set({ mode: suggestedMode, showOnboarding: false, visitorData });
  },

  resetOnboarding: () => {
    sessionStorage.removeItem(SESSION_ONBOARD_KEY);
    set({ showOnboarding: true });
  },
}));
