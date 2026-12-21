import { INTERACTION_MODES } from '../store/useThemeStore';

/** Inject or remove a DOM overlay element */
function setOverlay(id, className, active) {
  let el = document.getElementById(id);
  if (active) {
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = className;
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;';
      document.body.appendChild(el);
    }
  } else if (el) {
    el.remove();
  }
}

/** Build a CSS custom property string from a mode config */
function buildCSSVars(theme) {
  // Derive card-bg and border from bg/surface/accent
  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  };
  return {
    '--accent':      theme.accent,
    '--secondary':   theme.secondary,
    '--bg':          theme.bg,
    '--surface':     theme.surface,
    '--text':        theme.text,
    // Extended tokens — used by cards, borders, glows
    '--card-bg':     hexToRgba(theme.surface, 0.85),
    '--border':      hexToRgba(theme.accent, 0.15),
    '--border-soft': hexToRgba(theme.accent, 0.08),
    '--glow':        hexToRgba(theme.accent, 0.25),
    '--glow-strong': hexToRgba(theme.accent, 0.45),
    '--surface-alt': hexToRgba(theme.bg, 0.6),
    '--accent-10':   hexToRgba(theme.accent, 0.10),
    '--accent-20':   hexToRgba(theme.accent, 0.20),
    '--secondary-10':hexToRgba(theme.secondary, 0.10),
  };
}

export function applyTheme(modeId) {
  const theme = INTERACTION_MODES[modeId] || INTERACTION_MODES.aurora;
  const root = document.documentElement;
  const body = document.body;

  // 1. Remove all theme classes
  Object.values(INTERACTION_MODES).forEach((m) => root.classList.remove(m.bodyClass));
  root.classList.add(theme.bodyClass);

  // 2. Inject CSS variables
  const vars = buildCSSVars(theme);
  Object.entries(vars).forEach(([key, val]) => root.style.setProperty(key, val));
  root.style.setProperty('--theme-mode', modeId);

  // 3. Body base styles
  body.style.backgroundColor = theme.bg;
  body.style.color = theme.text;

  // 4. Void mode — cyber scanlines overlay
  setOverlay(
    'void-scanlines',
    'void-scanlines-overlay',
    modeId === 'void'
  );

  // 5. ROSA mode — hex grid overlay
  setOverlay(
    'rosa-hex',
    'rosa-hex-overlay',
    modeId === 'rosa'
  );

  // 6. Prism mode — animated gradient body overlay
  setOverlay(
    'prism-glow',
    'prism-glow-overlay',
    modeId === 'prism'
  );

  // 7. Update any inline mode-aware glow elements
  const glowEls = document.querySelectorAll('[data-accent-glow]');
  glowEls.forEach((el) => {
    el.style.boxShadow = `0 0 40px ${theme.accent}40`;
    el.style.borderColor = `${theme.accent}60`;
  });
}

/** Update CSS custom property for active section background */
export function setSectionBackgroundVar(bgUrl) {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--active-section-bg', `url("${bgUrl}")`);
  }
}

/** Export THEMES alias so ExperienceModeSelector can import it */
export { INTERACTION_MODES as THEMES };
