export interface HSL { h: number; s: number; l: number }

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}

export const hexToHsl = (hex: string): HSL => rgbToHsl(...hexToRgb(hex));

export function hslToHex({ h, s, l }: HSL): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

/** Color dominante "con carácter" de un ícono (RGBA). null si es blanco/negro/gris. */
export function dominantColor(rgba: Uint8ClampedArray): string | null {
  const bins = new Map<number, { w: number; r: number; g: number; b: number }>();
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    const { s, l } = rgbToHsl(r, g, b);
    if (s < 0.15 || l < 0.08 || l > 0.95) continue;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bin = bins.get(key) ?? { w: 0, r: 0, g: 0, b: 0 };
    const w = 0.5 + s; // favorece colores saturados
    bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
    bins.set(key, bin);
  }
  let best: { w: number; r: number; g: number; b: number } | null = null;
  for (const b of bins.values()) if (!best || b.w > best.w) best = b;
  return best ? rgbToHex(best.r / best.w, best.g / best.w, best.b / best.w) : null;
}

function luminance(hex: string): number {
  const c = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const DEFAULT_CAMPO = { bg: '#DCE2FF', ink: '#101A4A', accent: '#3B5BFF' };

/** Fondo claro del mismo tono + tinta oscura, garantizando contraste ≥ 4.5 */
export function campoTheme(hex: string | null): { bg: string; ink: string; accent: string } {
  if (!hex) return { ...DEFAULT_CAMPO };
  const { h, s } = hexToHsl(hex);
  const bg = hslToHex({ h, s: Math.min(1, Math.max(0.45, s * 0.85)), l: 0.9 });
  let l = 0.18;
  let ink = hslToHex({ h, s: Math.min(0.75, Math.max(0.4, s)), l });
  while (contrast(bg, ink) < 4.5 && l > 0.04) {
    l -= 0.02;
    ink = hslToHex({ h, s: Math.min(0.75, Math.max(0.4, s)), l });
  }
  return { bg, ink, accent: hex.toUpperCase() };
}

/** Tema a partir de un fondo elegido a mano: tinta oscura del mismo tono o blanca, la que contraste más. */
export function themeFromBg(bg: string): { bg: string; ink: string; accent: string } {
  const { h, s } = hexToHsl(bg);
  let ink = hslToHex({ h, s: Math.min(0.75, s), l: 0.14 });
  if (contrast(bg, ink) < 4.5) ink = contrast(bg, '#FFFFFF') >= contrast(bg, '#0B0B0C') ? '#FFFFFF' : '#0B0B0C';
  return { bg: bg.toUpperCase(), ink, accent: bg.toUpperCase() };
}
