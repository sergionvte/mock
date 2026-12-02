import { describe, it, expect } from 'vitest';
import { layoutFor, type Rect } from '../src/render/layout';
import { FORMAT_SIZE, type Format, type Template } from '../src/model/defaults';
import { phoneHeight } from '../src/render/phone';

const formats: Format[] = ['9:16', '4:5', '3:4', '1:1'];
const templates: Template[] = ['campo', 'ficha'];
const kinds = ['cover', 'detail'] as const;

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('layouts', () => {
  for (const t of templates) for (const f of formats) for (const k of kinds) {
    describe(`${t} ${f} ${k}`, () => {
      const L = layoutFor(t, f, k);
      const { w: W, h: H } = FORMAT_SIZE[f];
      const textKeys = Object.keys(L).filter((key) => key !== 'phone');

      it('tiene teléfono y título', () => {
        expect(L.phone).toBeDefined();
        expect(L.title).toBeDefined();
      });

      it('los elementos de texto quedan dentro del lienzo', () => {
        for (const key of textKeys) {
          const r = L[key];
          expect(r.x, key).toBeGreaterThanOrEqual(0);
          expect(r.y, key).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w, key).toBeLessThanOrEqual(W);
          expect(r.y + r.h, key).toBeLessThanOrEqual(H);
        }
      });

      it('nada se solapa (incluido el teléfono)', () => {
        const ph = { ...L.phone, h: phoneHeight(L.phone.w) };
        const all: [string, Rect][] = [...textKeys.map((key) => [key, L[key]] as [string, Rect]), ['phone', ph]];
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          expect(overlap(all[i][1], all[j][1]), `${all[i][0]} vs ${all[j][0]}`).toBe(false);
        }
      });

      if (k === 'detail') {
        it('el teléfono ocupa al menos 55% del alto', () => {
          expect(phoneHeight(L.phone.w)).toBeGreaterThanOrEqual(0.55 * H);
        });
      }
    });
  }

  it('el teléfono está centrado horizontalmente en 9:16 Campo', () => {
    const L = layoutFor('campo', '9:16', 'cover');
    expect(L.phone.x + L.phone.w / 2).toBeCloseTo(540, 0);
  });
});
