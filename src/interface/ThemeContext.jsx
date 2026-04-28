import { createContext, useContext, useState, useEffect } from 'react';

const THEMES = {
  pastel:   {
    name: 'Пастель',
    bg: '#f8f4ef',
    primary: '#c9a86c',
    secondary: '#d9b47e',
    glow: 'rgba(201,168,108,0.18)',
    textBright: '#111111',
    textMid: '#1f1f1f',
    textDim: '#2e2e2e',
    surface: '#fffaf5',
    panel: 'rgba(255, 250, 244, 0.92)',
    border: 'rgba(109, 93, 76, 0.16)',
    borderLit: 'rgba(199, 165, 111, 0.34)',
    bodyBg: 'radial-gradient(1200px 700px at 20% 0%, #fff4e7 0%, #f8f4ef 60%)',
  },
  night:    {
    name: 'Ночной',
    bg: '#0b0e17',
    primary: '#7cc8ff',
    secondary: '#b388ff',
    glow: 'rgba(124,200,255,0.2)',
    textBright: '#f2f4ff',
    textMid: '#cdd4ef',
    textDim: '#99a4c8',
    surface: '#0f1320',
    panel: 'rgba(15, 19, 32, 0.92)',
    border: 'rgba(255, 255, 255, 0.08)',
    borderLit: 'rgba(124, 200, 255, 0.34)',
    bodyBg: 'radial-gradient(1000px 600px at 20% 0%, #162036 0%, #0b0e17 65%)',
  },
  neon:     { name: 'Неон',      bg: '#07080d', primary: '#00ffb3', secondary: '#7c3aed', glow: 'rgba(0,255,179,0.15)', textBright: '#e9f8ff', textMid: '#c2d4de', textDim: '#8aa2af', surface: '#0c0e17', panel: 'rgba(12, 14, 23, 0.92)', border: 'rgba(255, 255, 255, 0.08)', borderLit: 'rgba(0, 255, 179, 0.28)', bodyBg: '#07080d' },
  plasma:   { name: 'Плазма',    bg: '#08050f', primary: '#e879f9', secondary: '#06b6d4', glow: 'rgba(232,121,249,0.15)', textBright: '#f4efff', textMid: '#ddd2f2', textDim: '#b0a1c7', surface: '#13091d', panel: 'rgba(19, 9, 29, 0.9)', border: 'rgba(255, 255, 255, 0.08)', borderLit: 'rgba(232,121,249,0.28)', bodyBg: '#08050f' },
  solar:    { name: 'Солнечная', bg: '#20160b', primary: '#fb923c', secondary: '#facc15', glow: 'rgba(251,146,60,0.15)', textBright: '#fff4df', textMid: '#ecd6b1', textDim: '#c4aa83', surface: '#2a1c0f', panel: 'rgba(42, 28, 15, 0.9)', border: 'rgba(255, 224, 176, 0.14)', borderLit: 'rgba(251,146,60,0.32)', bodyBg: '#20160b' },
  quantum:  { name: 'Квантовый', bg: '#020d0f', primary: '#38bdf8', secondary: '#818cf8', glow: 'rgba(56,189,248,0.15)', textBright: '#e7fbff', textMid: '#c3e9f0', textDim: '#8ebec9', surface: '#08171b', panel: 'rgba(8, 23, 27, 0.9)', border: 'rgba(203, 242, 255, 0.12)', borderLit: 'rgba(56,189,248,0.32)', bodyBg: '#020d0f' },
  bio:      { name: 'Биолог.',   bg: '#040d04', primary: '#4ade80', secondary: '#22d3ee', glow: 'rgba(74,222,128,0.15)', textBright: '#ecfff2', textMid: '#cbefd8', textDim: '#99c5ac', surface: '#0b170b', panel: 'rgba(11, 23, 11, 0.9)', border: 'rgba(209, 255, 222, 0.12)', borderLit: 'rgba(74,222,128,0.32)', bodyBg: '#040d04' },
  crimson:  { name: 'Алый',      bg: '#16090b', primary: '#f43f5e', secondary: '#f97316', glow: 'rgba(244,63,94,0.15)', textBright: '#ffeef2', textMid: '#f4ccd4', textDim: '#cc9ca6', surface: '#1f0e12', panel: 'rgba(31, 14, 18, 0.9)', border: 'rgba(255, 217, 224, 0.12)', borderLit: 'rgba(244,63,94,0.3)', bodyBg: '#16090b' },
};

const ThemeCtx = createContext(null);

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('akyl-theme') || 'pastel');

  const theme = THEMES[themeKey] || THEMES.neon;

  useEffect(() => {
    localStorage.setItem('akyl-theme', themeKey);
    const r = document.documentElement.style;
    r.setProperty('--forge-bg',       theme.bg);
    r.setProperty('--forge-surface',  theme.surface || theme.bg);
    r.setProperty('--forge-panel',    theme.panel || theme.bg);
    r.setProperty('--forge-border',   theme.border || 'rgba(255, 255, 255, 0.08)');
    r.setProperty('--forge-border-lit', theme.borderLit || theme.glow);
    r.setProperty('--neon-primary',   theme.primary);
    r.setProperty('--neon-accent',    theme.secondary);
    r.setProperty('--theme-glow',     theme.glow);
    r.setProperty('--text-bright',    theme.textBright || '#111111');
    r.setProperty('--text-mid',       theme.textMid || '#1f1f1f');
    r.setProperty('--text-dim',       theme.textDim || '#2e2e2e');
    
    // Add RGB value for transparent layers
    const rgb = hexToRgbValues(theme.primary);
    r.setProperty('--neon-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    
    document.body.style.background = theme.bodyBg || theme.bg;
  }, [themeKey, theme]);

  return (
    <ThemeCtx.Provider value={{ themeKey, setThemeKey, theme, themes: THEMES }}>
      {children}
    </ThemeCtx.Provider>
  );
}

// Helper
function hexToRgbValues(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0,2), 16);
  const g = parseInt(h.substring(2,4), 16);
  const b = parseInt(h.substring(4,6), 16);
  return { r, g, b };
}

export const useTheme = () => useContext(ThemeCtx);
