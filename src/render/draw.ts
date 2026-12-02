// Utilidades de dibujo compartidas por las plantillas
import type { Rect } from './layout';
import { canvasMeasure, fitText, type FitOpts, type FitResult } from './text';
import type { ImgLike } from './phone';

export interface TextStyle { font: (size: number) => string; color: string; align?: 'left' | 'right' | 'center' }

export function text(
  ctx: CanvasRenderingContext2D, s: string, box: Rect, st: TextStyle, fit: FitOpts,
  valign: 'top' | 'middle' | 'bottom' = 'top',
): FitResult {
  const res = fitText(canvasMeasure(ctx, st.font), s, box, fit);
  if (!res.lines.length) return res;
  ctx.save();
  ctx.font = st.font(res.size);
  ctx.fillStyle = st.color;
  ctx.textAlign = st.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  const lh = res.size * fit.lineHeight;
  const total = lh * res.lines.length;
  let y = box.y + (valign === 'middle' ? (box.h - total) / 2 : valign === 'bottom' ? box.h - total : 0);
  const x = st.align === 'right' ? box.x + box.w : st.align === 'center' ? box.x + box.w / 2 : box.x;
  for (const l of res.lines) {
    // baseline ≈ 0.8 del tamaño dentro de cada línea
    ctx.fillText(l, x, y + (lh - res.size) / 2 + res.size * 0.8);
    y += lh;
  }
  ctx.restore();
  return res;
}

/** Ícono de app con máscara redondeada tipo iOS; sin imagen, un cuadro de color con la inicial */
export function appIcon(ctx: CanvasRenderingContext2D, box: Rect, icon: ImgLike | undefined, accent: string, name: string, font: string) {
  const s = Math.min(box.w, box.h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, s, s, s * 0.225);
  ctx.clip();
  if (icon) {
    ctx.drawImage(icon, box.x, box.y, s, s);
  } else {
    ctx.fillStyle = accent;
    ctx.fillRect(box.x, box.y, s, s);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${s * 0.5}px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((name.trim()[0] ?? '·').toUpperCase(), box.x + s / 2, box.y + s / 2 + s * 0.03);
  }
  ctx.restore();
}

/** Fila de "pastillas" (valoración, precio). Devuelve el ancho usado. */
export function pills(
  ctx: CanvasRenderingContext2D, labels: string[], box: Rect,
  st: { font: string; fg: string; bg: string; radius: number; border?: string },
) {
  let x = box.x;
  const h = box.h;
  ctx.save();
  ctx.font = st.font;
  ctx.textBaseline = 'middle';
  for (const l of labels) {
    const w = ctx.measureText(l).width + h * 0.9;
    if (x + w > box.x + box.w) break;
    ctx.beginPath();
    ctx.roundRect(x, box.y, w, h, st.radius);
    ctx.fillStyle = st.bg;
    ctx.fill();
    if (st.border) { ctx.strokeStyle = st.border; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = st.fg;
    ctx.fillText(l, x + h * 0.45, box.y + h / 2 + 1);
    x += w + 16;
  }
  ctx.restore();
}

export function ratingLabel(r?: number): string | undefined {
  return r === undefined ? undefined : `★ ${r.toFixed(1)}`;
}
