import { describe, it, expect } from 'vitest';
import { fichaDetailPhone, canCenterPhone } from '../src/render/fichaData';
import { layoutFor } from '../src/render/layout';
import { FORMAT_SIZE, newSlide, type Format } from '../src/model/defaults';
import { phoneHeight } from '../src/render/phone';

describe('centrar el teléfono en interiores de Ficha', () => {
  for (const f of ['9:16', '4:5', '3:4', '1:1'] as Format[]) {
    const L = layoutFor('ficha', f, 'detail');
    const { w: W, h: H } = FORMAT_SIZE[f];

    it(`${f}: centrado si se pide y no hay anotaciones`, () => {
      const s = { ...newSlide('x'), centerPhone: true };
      const p = fichaDetailPhone(L, W, s);
      expect(p.x + p.w / 2).toBeCloseTo(W / 2, 5);
      expect(p.w).toBe(L.phone.w);
      expect(p.y).toBe(L.phone.y);
      expect(p.y + phoneHeight(p.w)).toBeLessThanOrEqual(H);
    });

    it(`${f}: a la izquierda por defecto o si hay anotaciones`, () => {
      expect(fichaDetailPhone(L, W, newSlide('x'))).toEqual(L.phone);
      const s = { ...newSlide('x'), centerPhone: true, annotations: [{ x: 1, y: 1, label: 'a' }] };
      expect(fichaDetailPhone(L, W, s)).toEqual(L.phone);
    });
  }

  it('canCenterPhone: solo sin anotaciones', () => {
    expect(canCenterPhone(newSlide('x'))).toBe(true);
    expect(canCenterPhone({ ...newSlide('x'), annotations: [{ x: 1, y: 1, label: '' }] })).toBe(false);
  });
});
