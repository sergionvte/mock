import { describe, it, expect } from 'vitest';
import { fitText } from '../src/render/text';

const measure = (s: string, size: number) => s.length * size * 0.5;
const opts = { max: 100, min: 20, lineHeight: 1.1, maxLines: 3 };

describe('fitText', () => {
  it('texto corto cabe al tamaño máximo en una línea', () => {
    const r = fitText(measure, 'Hola', { w: 1000, h: 500 }, opts);
    expect(r.size).toBe(100);
    expect(r.lines).toEqual(['Hola']);
    expect(r.overflow).toBe(false);
  });

  it('texto largo se parte en líneas y baja de tamaño', () => {
    const r = fitText(measure, 'Arrastras tareas directo a tu día', { w: 600, h: 400 }, opts);
    expect(r.size).toBeLessThan(100);
    expect(r.size).toBeGreaterThanOrEqual(20);
    expect(r.lines.length).toBeGreaterThan(1);
    expect(r.lines.length).toBeLessThanOrEqual(3);
    for (const l of r.lines) expect(measure(l, r.size)).toBeLessThanOrEqual(600);
    expect(r.lines.length * r.size * 1.1).toBeLessThanOrEqual(400);
    expect(r.overflow).toBe(false);
  });

  it('usa el mayor tamaño posible', () => {
    const r = fitText(measure, 'Arrastras tareas directo a tu día', { w: 600, h: 400 }, opts);
    const bigger = fitText(measure, 'Arrastras tareas directo a tu día', { w: 600, h: 400 }, { ...opts, max: r.size + 1, min: r.size + 1 });
    expect(bigger.overflow).toBe(true);
  });

  it('texto imposible queda en el mínimo y marca overflow', () => {
    const r = fitText(measure, 'palabra '.repeat(80), { w: 300, h: 60 }, opts);
    expect(r.size).toBe(20);
    expect(r.overflow).toBe(true);
  });

  it('texto vacío no produce líneas', () => {
    const r = fitText(measure, '   ', { w: 300, h: 60 }, opts);
    expect(r.lines).toEqual([]);
    expect(r.overflow).toBe(false);
  });

  it('\\n fuerza salto de línea', () => {
    const r = fitText(measure, 'Uno\nDos', { w: 1000, h: 500 }, opts);
    expect(r.lines).toEqual(['Uno', 'Dos']);
  });

  it('una palabra más ancha que la caja marca overflow', () => {
    const r = fitText(measure, 'Supercalifragilisticoespialidoso', { w: 200, h: 500 }, opts);
    expect(r.overflow).toBe(true);
  });
});
