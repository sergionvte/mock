// Página de pruebas (solo desarrollo): expone helpers para Playwright.
import { screenPathD } from '../device/iphone16';
import { drawPhone } from '../render/phone';
import { renderSlide } from '../render/render';
import { renderFiles } from '../export/export';
import { ensureFonts } from '../render/fonts';
import { dominantColor } from '../render/color';
import { defaultBrand, newCarousel, newSlide, FORMAT_SIZE, type Format, type Template, type Carousel } from '../model/defaults';
import { sampleScreenshot, sampleIcon } from '../demo/sample';

export function sampleCarousel(template: Template, format: Format): Carousel {
  const { carousel: c } = newCarousel({ ...defaultBrand(), nextNumber: 14 }, { template, format, frameColor: template === 'campo' ? 'ultramarine' : 'black' });
  c.app = { name: 'Tiempo', developer: 'Tiempo Labs', category: 'Productividad', price: 'Gratis', rating: 4.8, minIOS: '17.0', source: 'manual' };
  const s0 = newSlide('shot'); s0.title = 'El planner que por fin uso todos los días.'; s0.badges = [{ kind: 'rating' }, { kind: 'price' }];
  const s1 = newSlide('shot'); s1.title = 'Arrastras tareas directo a tu día.'; s1.body = 'Sin cambiar de vista ni abrir el calendario.';
  s1.annotations = [{ x: 700, y: 860, label: 'Bloques de color por tipo de tarea' }, { x: 1020, y: 2190, label: 'Agregar sin salir de la vista' }];
  s1.badges = [{ kind: 'arrow', x: 600, y: 1100, label: 'Arrastra y suelta' }, { kind: 'circle', x: 1020, y: 2190, label: 'Nueva tarea' }];
  c.slides = [s0, s1, newSlide('land')];
  c.slides[2].title = 'También en horizontal.';
  c.slides[2].badges = [{ kind: 'arrow', x: 1300, y: 600 }];
  const s3 = newSlide('shot'); s3.title = 'Centrado, sin anotaciones.'; s3.centerPhone = true;
  s3.badges = [{ kind: 'arrow', x: 1020, y: 2190, label: 'Agregar tarea' }];
  c.slides.push(s3);
  return c;
}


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
  async renderFichaVariants(): Promise<string[]> {
    await ensureFonts();
    const icon = sampleIcon();
    const assets = { screenshots: new Map<string, any>([['shot', sampleScreenshot()], ['land', sampleScreenshot(2556, 1179)]]), icon, iconColor: '#3B5BFF' };
    const sets: any[] = [[], ['price'], ['category', 'price'], ['category', 'price', 'rating'], undefined, ['category', 'price', 'rating', 'minIOS', 'developer']];
    const out = document.getElementById('out')!;
    out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:12px;align-items:flex-start';
    const overflow: string[] = [];
    for (const f of ['9:16', '3:4', '4:5', '1:1'] as Format[]) for (const fields of sets) {
      const c = sampleCarousel('ficha', f);
      c.fichaFields = fields;
      const cv = document.createElement('canvas');
      const { w, h } = FORMAT_SIZE[f];
      cv.width = w; cv.height = h; cv.style.width = '200px';
      const r = renderSlide(cv.getContext('2d')!, c, defaultBrand(), 0, assets);
      if (r.overflow.length) overflow.push(`${f} ${JSON.stringify(fields)}: ${r.overflow.join(',')}`);
      out.appendChild(cv);
    }
    return overflow;
  },
  async exportOne(): Promise<{ type: string; w: number; h: number; name: string }> {
    const c = sampleCarousel('campo', '9:16');
    const assets = { screenshots: new Map<string, any>([['shot', sampleScreenshot()], ['land', sampleScreenshot(2556, 1179)]]) };
    const [f] = await renderFiles(c, defaultBrand(), assets);
    const bmp = await createImageBitmap(f);
    return { type: f.type, w: bmp.width, h: bmp.height, name: f.name };
  },
  async renderAll(): Promise<void> {
    await ensureFonts();
    const icon = sampleIcon();
    const ic = icon.getContext('2d')!;
    const small = document.createElement('canvas'); small.width = small.height = 64;
    small.getContext('2d')!.drawImage(icon, 0, 0, 64, 64);
    const iconColor = dominantColor(small.getContext('2d')!.getImageData(0, 0, 64, 64).data);
    void ic;
    const assets = { screenshots: new Map<string, any>([['shot', sampleScreenshot()], ['land', sampleScreenshot(2556, 1179)]]), icon, iconColor };
    const out = document.getElementById('out')!;
    out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:12px;align-items:flex-start';
    for (const t of ['campo', 'ficha'] as Template[]) for (const f of ['9:16', '4:5', '3:4', '1:1'] as Format[]) {
      const c = sampleCarousel(t, f);
      for (let i = 0; i < c.slides.length; i++) {
        const cv = document.createElement('canvas');
        const { w, h } = FORMAT_SIZE[f];
        cv.width = w; cv.height = h;
        cv.style.width = '270px';
        cv.dataset.name = `${t}-${f.replace(':', 'x')}-${i}`;
        const r = renderSlide(cv.getContext('2d')!, c, defaultBrand(), i, assets);
        if (r.overflow.length) console.warn(cv.dataset.name, r.overflow.join(','));
        out.appendChild(cv);
      }
    }
  },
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
