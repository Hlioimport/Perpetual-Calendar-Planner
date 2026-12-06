export interface ThemeColorOption {
  id: string;
  name: string;
  colorHex: string;
  accentBg: string;
  hoverBg: string;
  textColor: string;
  ringColor: string;
  gradientClass: string;
}

export interface BackgroundColorOption {
  id: string;
  name: string;
  colorHex: string; // empty string = default system background
  previewHex: string;
  tone: 'system' | 'light' | 'dark';
}

export const THEME_COLOR_PALETTES: ThemeColorOption[] = [
  {
    id: 'indigo',
    name: 'Índigo Real (Padrão HP)',
    colorHex: '#4f46e5',
    accentBg: 'bg-indigo-600',
    hoverBg: 'hover:bg-indigo-700',
    textColor: 'text-indigo-600 dark:text-indigo-400',
    ringColor: 'ring-indigo-500',
    gradientClass: 'from-indigo-600 to-indigo-800'
  },
  {
    id: 'blue',
    name: 'Azul Oceano & Cobalto',
    colorHex: '#2563eb',
    accentBg: 'bg-blue-600',
    hoverBg: 'hover:bg-blue-700',
    textColor: 'text-blue-600 dark:text-blue-400',
    ringColor: 'ring-blue-500',
    gradientClass: 'from-blue-600 to-blue-800'
  },
  {
    id: 'purple',
    name: 'Violeta & Púrpura Nobre',
    colorHex: '#7c3aed',
    accentBg: 'bg-purple-600',
    hoverBg: 'hover:bg-purple-700',
    textColor: 'text-purple-600 dark:text-purple-400',
    ringColor: 'ring-purple-500',
    gradientClass: 'from-purple-600 to-purple-800'
  },
  {
    id: 'emerald',
    name: 'Verde Esmeralda Corporativo',
    colorHex: '#059669',
    accentBg: 'bg-emerald-600',
    hoverBg: 'hover:bg-emerald-700',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    ringColor: 'ring-emerald-500',
    gradientClass: 'from-emerald-600 to-emerald-800'
  },
  {
    id: 'teal',
    name: 'Turquesa & Verde Petróleo',
    colorHex: '#0d9488',
    accentBg: 'bg-teal-600',
    hoverBg: 'hover:bg-teal-700',
    textColor: 'text-teal-600 dark:text-teal-400',
    ringColor: 'ring-teal-500',
    gradientClass: 'from-teal-600 to-teal-800'
  },
  {
    id: 'amber',
    name: 'Âmbar Solar & Dourado',
    colorHex: '#d97706',
    accentBg: 'bg-amber-600',
    hoverBg: 'hover:bg-amber-700',
    textColor: 'text-amber-600 dark:text-amber-400',
    ringColor: 'ring-amber-500',
    gradientClass: 'from-amber-600 to-amber-800'
  },
  {
    id: 'rose',
    name: 'Rubi & Carmim Elegante',
    colorHex: '#e11d48',
    accentBg: 'bg-rose-600',
    hoverBg: 'hover:bg-rose-700',
    textColor: 'text-rose-600 dark:text-rose-400',
    ringColor: 'ring-rose-500',
    gradientClass: 'from-rose-600 to-rose-800'
  },
  {
    id: 'slate',
    name: 'Grafite Titânio & Chumbo',
    colorHex: '#334155',
    accentBg: 'bg-slate-700',
    hoverBg: 'hover:bg-slate-800',
    textColor: 'text-slate-700 dark:text-slate-300',
    ringColor: 'ring-slate-500',
    gradientClass: 'from-slate-700 to-slate-900'
  }
];

export const BACKGROUND_COLOR_PALETTES: BackgroundColorOption[] = [
  {
    id: 'default',
    name: 'Padrão do Sistema',
    colorHex: '',
    previewHex: '#f8fafc',
    tone: 'system'
  },
  {
    id: 'ice_blue',
    name: 'Azul Gelo Suave',
    colorHex: '#eff6ff',
    previewHex: '#eff6ff',
    tone: 'light'
  },
  {
    id: 'soft_lavender',
    name: 'Lavanda Clara',
    colorHex: '#f5f3ff',
    previewHex: '#f5f3ff',
    tone: 'light'
  },
  {
    id: 'mint_fresh',
    name: 'Menta Serena',
    colorHex: '#ecfdf5',
    previewHex: '#ecfdf5',
    tone: 'light'
  },
  {
    id: 'warm_sand',
    name: 'Areia Dourada',
    colorHex: '#fefce8',
    previewHex: '#fefce8',
    tone: 'light'
  },
  {
    id: 'rose_blush',
    name: 'Rosa Suave',
    colorHex: '#fff1f2',
    previewHex: '#fff1f2',
    tone: 'light'
  },
  {
    id: 'cool_gray',
    name: 'Cinza Mineral',
    colorHex: '#e2e8f0',
    previewHex: '#e2e8f0',
    tone: 'light'
  },
  {
    id: 'midnight_slate',
    name: 'Azul Noite',
    colorHex: '#0f172a',
    previewHex: '#0f172a',
    tone: 'dark'
  },
  {
    id: 'deep_indigo',
    name: 'Índigo Profundo',
    colorHex: '#1e1b4b',
    previewHex: '#1e1b4b',
    tone: 'dark'
  },
  {
    id: 'oled_black',
    name: 'Preto Grafite',
    colorHex: '#030712',
    previewHex: '#030712',
    tone: 'dark'
  }
];

const THEME_PALETTE_STORAGE_KEY = 'agenda_hp_theme_palette';
const BG_PALETTE_ID_STORAGE_KEY = 'agenda_hp_bg_palette_id';
const BG_CUSTOM_HEX_STORAGE_KEY = 'agenda_hp_bg_custom_hex';

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

export function getActiveThemePaletteId(): string {
  if (typeof window === 'undefined') return 'indigo';
  try {
    return localStorage.getItem(THEME_PALETTE_STORAGE_KEY) || 'indigo';
  } catch {
    return 'indigo';
  }
}

export function setActiveThemePaletteId(paletteId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_PALETTE_STORAGE_KEY, paletteId);
    applyThemeVariables(paletteId);
  } catch {}
}

export function getActiveBackgroundSelection(): { id: string; hex: string } {
  if (typeof window === 'undefined') return { id: 'default', hex: '' };
  try {
    const id = localStorage.getItem(BG_PALETTE_ID_STORAGE_KEY) || 'default';
    if (id === 'default') return { id: 'default', hex: '' };
    if (id === 'custom') {
      const hex = localStorage.getItem(BG_CUSTOM_HEX_STORAGE_KEY) || '';
      return isValidHexColor(hex) ? { id: 'custom', hex } : { id: 'default', hex: '' };
    }
    const preset = BACKGROUND_COLOR_PALETTES.find((p) => p.id === id);
    if (preset) {
      return { id: preset.id, hex: preset.colorHex };
    }
    return { id: 'default', hex: '' };
  } catch {
    return { id: 'default', hex: '' };
  }
}

export function getActiveBackgroundColor(): string {
  return getActiveBackgroundSelection().hex;
}

export function applyBackgroundVariables(hex: string): void {
  if (typeof document === 'undefined') return;
  if (hex && isValidHexColor(hex)) {
    document.documentElement.style.setProperty('--agenda-bg-color', hex);
    document.body.style.backgroundColor = hex;
  } else {
    document.documentElement.style.removeProperty('--agenda-bg-color');
    document.body.style.backgroundColor = '';
  }
}

export function setBackgroundPreset(presetId: string): string {
  const preset = BACKGROUND_COLOR_PALETTES.find((p) => p.id === presetId) || BACKGROUND_COLOR_PALETTES[0];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(BG_PALETTE_ID_STORAGE_KEY, preset.id);
    } catch {}
  }
  applyBackgroundVariables(preset.colorHex);
  return preset.colorHex;
}

export function setCustomBackgroundColor(hex: string): string {
  const normalized = hex.trim();
  if (!isValidHexColor(normalized)) return getActiveBackgroundColor();
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(BG_PALETTE_ID_STORAGE_KEY, 'custom');
      localStorage.setItem(BG_CUSTOM_HEX_STORAGE_KEY, normalized);
    } catch {}
  }
  applyBackgroundVariables(normalized);
  return normalized;
}

export function applyThemeVariables(paletteId: string): void {
  if (typeof document === 'undefined') return;
  const palette = THEME_COLOR_PALETTES.find((p) => p.id === paletteId) || THEME_COLOR_PALETTES[0];
  document.documentElement.style.setProperty('--color-primary', palette.colorHex);
  document.documentElement.setAttribute('data-theme-palette', palette.id);
}

export function initializeThemePalette(): void {
  const active = getActiveThemePaletteId();
  applyThemeVariables(active);
  const bg = getActiveBackgroundSelection();
  applyBackgroundVariables(bg.hex);
}
