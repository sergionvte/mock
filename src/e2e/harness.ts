// Página de pruebas (solo desarrollo): expone helpers para Playwright.
import { screenPathD } from '../device/iphone16';
import { drawPhone } from '../render/phone';

function sample(w: number, h: number, hue = 225): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, `hsl(${hue} 90% 60%)`);
  g.addColorStop(1, `hsl(${hue + 60} 90% 70%)`);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff'; x.font = `bold ${w / 8}px sans-serif`; x.fillText('9:41', w * 0.12, w * 0.12);
  return c;
}

const api = {
  cornerProfile(rows: number[]): Record<number, number> {
    const c = new OffscreenCanvas(400, 200);
    const x = c.getContext('2d')!;
    x.fill(new Path2D(screenPathD()));
    const d = x.getImageData(0, 0, 400, 200).data;
    const out: Record<number, number> = {};
    for (const y of rows) { let i = 0; while (i < 400 && d[(y * 400 + i) * 4 + 3] < 128) i++; out[y] = i; }
    return out;
  },
  phones(): void {
    const c = document.createElement('canvas');
    c.width = 1600; c.height = 900;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#DCE2FF'; ctx.fillRect(0, 0, 1600, 900);
    const fins = ['black', 'white', 'pink', 'teal', 'ultramarine'] as const;
    fins.forEach((f, i) => drawPhone(ctx, { x: 40 + i * 230, y: 40, width: 200, finish: f, screenshot: sample(1179, 2556, i * 50),
      shadow: { color: 'rgba(16,26,74,.3)', blur: 30, offsetY: 15 } }));
    drawPhone(ctx, { x: 1200, y: 300, width: 380, finish: 'black', screenshot: sample(2556, 1179, 10) });
    document.getElementById('out')!.appendChild(c);
  },
};
(window as any).e2e = api;
(window as any).e2eReady = true;
