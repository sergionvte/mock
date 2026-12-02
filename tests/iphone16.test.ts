import { describe, it, expect } from 'vitest';
import { IPHONE16, cornerPoints, fitScreenshot, screenPathD, PHONE_BOX } from '../src/device/iphone16';

// x del borde visible en la fila y (interpolando la polilínea de la esquina superior izquierda)
function xAtRow(y: number): number {
  const pts = cornerPoints();
  const yc = y + 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if ((y0 - yc) * (y1 - yc) <= 0 && y0 !== y1) return x0 + ((yc - y0) / (y1 - y0)) * (x1 - x0);
  }
  return NaN;
}

describe('geometría iPhone 16', () => {
  it('pantalla y Dynamic Island coinciden con el blueprint', () => {
    expect(IPHONE16.screen).toEqual({ w: 1179, h: 2556 });
    expect(IPHONE16.island).toEqual({ x: 403, y: 34, w: 373, h: 110 });
    expect(PHONE_BOX).toEqual({ w: 1320, h: 2673 });
  });

  it('el perfil de la esquina pasa por las medidas ±3 px', () => {
    const target: Record<number, number> = { 0: 166, 1: 157, 2: 148, 5: 130, 10: 111 };
    for (const [row, x] of Object.entries(target)) {
      expect(Math.abs(xAtRow(Number(row)) - x)).toBeLessThanOrEqual(3);
    }
  });

  it('screenPathD es un path cerrado', () => {
    const d = screenPathD();
    expect(d.startsWith('M')).toBe(true);
    expect(d.trim().endsWith('Z')).toBe(true);
  });

  it('fitScreenshot con captura exacta no recorta', () => {
    expect(fitScreenshot(1179, 2556)).toEqual({ sx: 0, sy: 0, sw: 1179, sh: 2556, landscape: false, exact: true });
  });

  it('fitScreenshot con otro tamaño recorta centrado en proporción 1179/2556', () => {
    const r = fitScreenshot(1179, 2600);
    expect(r.exact).toBe(false);
    expect(r.landscape).toBe(false);
    expect(r.sw / r.sh).toBeCloseTo(1179 / 2556, 3);
    expect(r.sx).toBe(0);
    expect(r.sy).toBeCloseTo((2600 - r.sh) / 2, 5);
  });

  it('fitScreenshot detecta horizontal', () => {
    const r = fitScreenshot(2556, 1179);
    expect(r.landscape).toBe(true);
    expect(r.exact).toBe(true);
  });

  it('fitScreenshot con foto muy ancha recorta los lados', () => {
    const r = fitScreenshot(1000, 1000); // cuadrada → vertical por defecto
    expect(r.landscape).toBe(false);
    expect(r.sh).toBe(1000);
    expect(r.sx).toBeGreaterThan(0);
  });
});
