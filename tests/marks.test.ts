import { describe, it, expect } from 'vitest';
import { markSlot, placeLabel } from '../src/render/marks';
import type { Rect } from '../src/render/layout';

const W = 1080, H = 1920, M = 40;
const inside = (r: Rect) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('texto de flechas y círculos', () => {
  // Ficha 9:16 interior: teléfono a la izquierda, mucho espacio a la derecha
  const phoneLeft: Rect = { x: 70, y: 440, w: 540, h: 1094 };
  // Campo 9:16 interior: teléfono centrado y ancho, poco espacio a los lados
  const phoneWide: Rect = { x: 160, y: 660, w: 760, h: 1539 };

  it('con espacio lateral el texto va en la columna libre, sin tapar el teléfono', () => {
    const p = { x: 400, y: 900 };
    const slot = markSlot(p, phoneLeft, W, H, M);
    expect(slot.mode).toBe('side');
    const { box, tail } = placeLabel(p, slot, { w: Math.min(300, slot.w), h: 90 }, [], W, H, M)!;
    expect(inside(box)).toBe(true);
    expect(overlap(box, phoneLeft)).toBe(false);
    expect(tail.x).toBeCloseTo(box.x, 0); // la flecha sale del borde del texto que mira al punto
  });

  it('sin espacio lateral usa una etiqueta junto al punto, dentro del lienzo', () => {
    for (const p of [{ x: 200, y: 700 }, { x: 900, y: 700 }, { x: 540, y: 1850 }, { x: 880, y: 1880 }]) {
      const slot = markSlot(p, phoneWide, W, H, M);
      expect(slot.mode).toBe('pill');
      const { box } = placeLabel(p, slot, { w: 320, h: 70 }, [], W, H, M)!;
      expect(inside(box), JSON.stringify(p)).toBe(true);
    }
  });

  it('la etiqueta nunca cubre el punto señalado', () => {
    for (const p of [{ x: 200, y: 700 }, { x: 900, y: 1500 }, { x: 540, y: 1000 }]) {
      const slot = markSlot(p, phoneWide, W, H, M);
      const { box } = placeLabel(p, slot, { w: 320, h: 70 }, [], W, H, M)!;
      const pad = 30;
      expect(overlap(box, { x: p.x - pad, y: p.y - pad, w: 2 * pad, h: 2 * pad })).toBe(false);
    }
  });

  it('la etiqueta se va hacia el lado con más espacio', () => {
    const right = placeLabel({ x: 250, y: 1000 }, markSlot({ x: 250, y: 1000 }, phoneWide, W, H, M), { w: 300, h: 70 }, [], W, H, M)!;
    expect(right.box.x).toBeGreaterThan(250);
    const left = placeLabel({ x: 850, y: 1000 }, markSlot({ x: 850, y: 1000 }, phoneWide, W, H, M), { w: 300, h: 70 }, [], W, H, M)!;
    expect(left.box.x + left.box.w).toBeLessThan(850);
  });

  it('el texto lateral esquiva otros textos; si no hay hueco devuelve null', () => {
    const p = { x: 400, y: 900 };
    const slot = markSlot(p, phoneLeft, W, H, M);
    const note: Rect = { x: 650, y: 850, w: 354, h: 120 };
    const r = placeLabel(p, slot, { w: 300, h: 90 }, [note], W, H, M)!;
    expect(r).not.toBeNull();
    expect(overlap(r.box, note)).toBe(false);
    const wall: Rect = { x: 600, y: 0, w: 480, h: H };
    expect(placeLabel(p, slot, { w: 300, h: 90 }, [wall], W, H, M)).toBeNull();
  });

  it('con espacio a ambos lados, el texto va del lado más cercano al punto', () => {
    const centered: Rect = { x: 290, y: 400, w: 500, h: 1012 };
    const r = markSlot({ x: 720, y: 1300 }, centered, W, H, M);
    expect(r.mode === 'side' && r.side).toBe('right');
    const l = markSlot({ x: 330, y: 1300 }, centered, W, H, M);
    expect(l.mode === 'side' && l.side).toBe('left');
  });
});
