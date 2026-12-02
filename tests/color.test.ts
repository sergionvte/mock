import { describe, it, expect } from 'vitest';
import { dominantColor, campoTheme, contrast, hexToHsl } from '../src/render/color';

function pixels(parts: [string, number][], alpha = 255): Uint8ClampedArray {
  const total = 64 * 64;
  const out = new Uint8ClampedArray(total * 4);
  let i = 0;
  for (const [hex, frac] of parts) {
    const n = Math.round(total * frac);
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    for (let k = 0; k < n && i < total; k++, i++) out.set([r, g, b, alpha], i * 4);
  }
  return out;
}

describe('color automático', () => {
  it('ícono azul sólido → tono azul', () => {
    const hex = dominantColor(pixels([['#3B5BFF', 1]]))!;
    expect(Math.abs(hexToHsl(hex).h - 230)).toBeLessThan(10);
  });

  it('ícono mayormente blanco con algo de rojo → rojo', () => {
    const hex = dominantColor(pixels([['#FFFFFF', 0.8], ['#E53935', 0.2]]))!;
    const h = hexToHsl(hex).h;
    expect(h < 15 || h > 345).toBe(true);
  });

  it('ícono blanco y gris → null', () => {
    expect(dominantColor(pixels([['#FFFFFF', 0.6], ['#808080', 0.4]]))).toBeNull();
  });

  it('píxeles transparentes se ignoran', () => {
    expect(dominantColor(pixels([['#3B5BFF', 1]], 0))).toBeNull();
  });

  it('campoTheme mantiene contraste ≥ 4.5 para varios tonos', () => {
    for (const hex of ['#3B5BFF', '#E53935', '#FFC107', '#2BB673', '#B05CFF', '#00BCD4']) {
      const t = campoTheme(hex);
      expect(contrast(t.bg, t.ink)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('campoTheme(null) usa el azul por defecto', () => {
    expect(campoTheme(null).bg.toUpperCase()).toBe('#DCE2FF');
  });

  it('contrast blanco/negro = 21', () => {
    expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 1);
  });
});
