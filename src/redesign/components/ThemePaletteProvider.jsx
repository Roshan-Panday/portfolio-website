import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'rp_editorial_theme';

export const EDITORIAL_THEMES = [
  {
    id: 'midnight-ice',
    name: 'Midnight Ice',
    shortName: 'Ice',
    bg: '#070B16',
    primary: '#B9D8F2',
    secondary: '#38BDF8',
    text: '#E3EFFB',
    description: 'Deep #070B16, Ice Blue & Electric Cyan',
  },
  {
    id: 'cyber-aurora',
    name: 'Cyber Aurora',
    shortName: 'Aurora',
    bg: '#060714',
    primary: '#A855F7',
    secondary: '#2DD4BF',
    text: '#EDE9FE',
    description: 'Deep #060714, Neon Violet & Mint Cyan',
  },
  {
    id: 'solar-obsidian',
    name: 'Solar Obsidian',
    shortName: 'Solar',
    bg: '#09090B',
    primary: '#F59E0B',
    secondary: '#FB7185',
    text: '#FEF3C7',
    description: 'Rich #09090B, Warm Amber & Coral Rose',
  },
  {
    id: 'velvet-prism',
    name: 'Velvet Prism',
    shortName: 'Velvet',
    bg: '#0A0618',
    primary: '#EC4899',
    secondary: '#60A5FA',
    text: '#FCE7F3',
    description: 'Deep #0A0618, Hot Magenta & Sky Blue',
  },
];

const ThemePaletteContext = createContext({
  themeId: 'midnight-ice',
  activeTheme: EDITORIAL_THEMES[0],
  themes: EDITORIAL_THEMES,
  setThemeId: () => {},
  cycleTheme: () => {},
});

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && EDITORIAL_THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'midnight-ice';
}

export function ThemePaletteProvider({ children, enabled = true }) {
  const [themeId, setThemeIdState] = useState(readStoredTheme);

  const setThemeId = (nextId) => {
    if (!EDITORIAL_THEMES.some((t) => t.id === nextId)) return;
    setThemeIdState(nextId);
    try {
      localStorage.setItem(STORAGE_KEY, nextId);
    } catch {
      // ignore storage access issues
    }
  };

  const cycleTheme = () => {
    const idx = EDITORIAL_THEMES.findIndex((t) => t.id === themeId);
    const next = EDITORIAL_THEMES[(idx + 1) % EDITORIAL_THEMES.length];
    setThemeId(next.id);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.setAttribute('data-ed-theme', themeId);
    } else {
      root.removeAttribute('data-ed-theme');
    }
    return () => {
      root.removeAttribute('data-ed-theme');
    };
  }, [themeId, enabled]);

  const activeTheme = useMemo(
    () => EDITORIAL_THEMES.find((t) => t.id === themeId) || EDITORIAL_THEMES[0],
    [themeId]
  );

  const value = useMemo(
    () => ({
      themeId,
      activeTheme,
      themes: EDITORIAL_THEMES,
      setThemeId,
      cycleTheme,
    }),
    [themeId, activeTheme]
  );

  return (
    <ThemePaletteContext.Provider value={value}>
      {children}
    </ThemePaletteContext.Provider>
  );
}

export function useEditorialTheme() {
  return useContext(ThemePaletteContext);
}

export default ThemePaletteProvider;
