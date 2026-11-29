/**
 * Color utilities and presets for landing page dynamic branding
 */

export interface ColorPreset {
  id: string;
  name: string;
  tagline: string;
  bg: string;
  card: string;
  selected: string;
  footer: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'bar-neon',
    name: 'Bar Neón & Cócteles',
    tagline: 'Ambiente nocturno, licores y coctelería de autor',
    bg: '#090d16',
    card: '#151c2c',
    selected: '#f43f5e',
    footer: '#060910',
  },
  {
    id: 'cerveceria-amber',
    name: 'Cervecería & Pub',
    tagline: 'Cervezas artesanales, tapas y barril',
    bg: '#121214',
    card: '#1f1f24',
    selected: '#f59e0b',
    footer: '#09090b',
  },
  {
    id: 'cafe-caramelo',
    name: 'Café & Caramelo',
    tagline: 'Cafetería de especialidad, postres y brunch',
    bg: '#fdf8f0',
    card: '#261a12',
    selected: '#d97706',
    footer: '#1c120c',
  },
  {
    id: 'gastrobar-elegante',
    name: 'Gastrobar Elegante',
    tagline: 'Vinos selectos, cocina fusión y música lounge',
    bg: '#f2f3ed',
    card: '#ffffff',
    selected: '#9b1b30',
    footer: '#3d2b1f',
  },
  {
    id: 'rock-and-beer',
    name: 'Rock & Draft Beer',
    tagline: 'Cortes a la parrilla, shots y buen rock',
    bg: '#18181b',
    card: '#27272a',
    selected: '#eab308',
    footer: '#09090b',
  },
  {
    id: 'botanico-gin',
    name: 'Gin & Jardín Botánico',
    tagline: 'Mixología botánica, terraza y cocteles herbales',
    bg: '#f3f7f4',
    card: '#0d2818',
    selected: '#10b981',
    footer: '#081a10',
  },
  {
    id: 'costa-tropical',
    name: 'Bar Tropical & Playa',
    tagline: 'Mojitos, piñas coladas y vibra caribeña',
    bg: '#f0f7fa',
    card: '#0a2540',
    selected: '#0284c7',
    footer: '#041321',
  },
  {
    id: 'minimal-nordic',
    name: 'Café Urbano Nórdico',
    tagline: 'Espacio minimalista, cold brews y repostería',
    bg: '#f8fafc',
    card: '#ffffff',
    selected: '#4f46e5',
    footer: '#0f172a',
  },
];

/**
 * Normalizes a hex color string, ensuring it starts with '#' and is a valid 6-character hex.
 * If invalid, returns the fallback color.
 */
export function normalizeHexColor(input?: string, fallback = '#000000'): string {
  if (!input) return fallback;
  let clean = input.trim();
  if (!clean.startsWith('#')) {
    clean = `#${clean}`;
  }
  // Expand 3-digit hex e.g. #abc -> #aabbcc
  const match3 = clean.match(/^#([0-9a-fA-F]{3})$/);
  if (match3) {
    const chars = match3[1].split('');
    return `#${chars[0]}${chars[0]}${chars[1]}${chars[1]}${chars[2]}${chars[2]}`.toLowerCase();
  }
  const match6 = clean.match(/^#([0-9a-fA-F]{6})$/);
  if (match6) {
    return clean.toLowerCase();
  }
  return fallback;
}

/**
 * Checks if a hex color is considered "dark" using relative luminance (YIQ).
 * Useful for choosing contrasting text color (white on dark, dark on light).
 */
export function isDarkColor(hexColor?: string): boolean {
  if (!hexColor) return false;
  const normalized = normalizeHexColor(hexColor, '#ffffff');
  const hex = normalized.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq < 140; // threshold slightly above 128 for pleasant contrast
}
