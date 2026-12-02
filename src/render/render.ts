import { FORMAT_SIZE, type Brand, type Carousel, type Slide } from '../model/defaults';
import { layoutFor, type Kind, type Layout, type Rect, MARGIN } from './layout';
import { drawPhone, phoneHeight, type ImgLike, type PhonePlacement } from './phone';
import { drawCampo } from './campo';
import { drawFicha } from './ficha';
import { markSlot, placeLabel } from './marks';
import { canvasMeasure, fitText } from './text';

export interface Assets {
  screenshots: Map<string, ImgLike>;
  icon?: ImgLike;
  /** color dominante del ícono (ver color.ts) */
  iconColor?: string | null;
}

export interface SlideCtx {
  ctx: CanvasRenderingContext2D;
  c: Carousel;
  brand: Brand;
  slide: Slide;
  index: number;
  total: number;
  kind: Kind;
  L: Layout;
  W: number;
  H: number;
  assets: Assets;
  overflow: string[];
  /** cajas ya ocupadas por texto dibujado (p. ej. notas de Ficha) */
  occupied: Rect[];
}

export interface RenderResult { overflow: string[]; placement?: PhonePlacement }

export function renderSlide(ctx: CanvasRenderingContext2D, c: Carousel, brand: Brand, index: number, assets: Assets): RenderResult {
  const { w: W, h: H } = FORMAT_SIZE[c.format];
  const slide = c.slides[index];
  const kind: Kind = index === 0 ? 'cover' : 'detail';
  const s: SlideCtx = {
    ctx, c, brand, slide, index, total: c.slides.length, kind,
    L: layoutFor(c.template, c.format, kind), W, H, assets, overflow: [], occupied: [],
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  const placement = c.template === 'campo' ? drawCampo(s) : drawFicha(s);
  ctx.restore();
  return { overflow: s.overflow, placement };
}

/** Cajas del layout que tienen contenido en esta slide (para no encimar nada encima). */
export function contentRects(s: SlideCtx): Rect[] {
  const hasBadges = (s.slide?.badges ?? []).some((b) => b.kind === 'rating' || b.kind === 'price');
  const bodyText = s.kind === 'cover' ? s.slide?.title : s.slide?.body;
  const out: Rect[] = [];
  for (const [k, r] of Object.entries(s.L)) {
    if (k === 'phone' || k === 'notes') continue;
    if (k === 'badges' && !hasBadges) continue;
    if (k === 'body' && !bodyText?.trim()) continue;
    out.push(r);
  }
  return out;
}

/** Coloca el teléfono según el layout; si la captura es horizontal, lo acomoda apaisado. */
export function placePhone(s: SlideCtx, shadow?: { color: string; blur: number; offsetY: number }, landscapeArea?: { x: number; w: number }) {
  const shot = s.slide?.screenshotId ? s.assets.screenshots.get(s.slide.screenshotId) : undefined;
  const p = s.L.phone;
  const landscape = !!shot && shot.width > shot.height;
  if (!landscape) {
    return drawPhone(s.ctx, { x: p.x, y: p.y, width: p.w, finish: s.c.frameColor, screenshot: shot, shadow });
  }
  const area = landscapeArea ?? { x: MARGIN, w: s.W - 2 * MARGIN };
  // debajo de todo el texto del layout (en dos columnas el teléfono horizontal ocupa todo el ancho)
  let top = p.y;
  for (const r of contentRects(s)) top = Math.max(top, r.y + r.h + 40);
  const avail = s.H - top - MARGIN;
  const w = Math.max(200, Math.min(area.w, avail / phoneHeight(1, true)));
  const h = phoneHeight(w, true);
  const portraitH = phoneHeight(p.w);
  const y = top + Math.max(0, Math.min(avail, portraitH) - h) / 2;
  return drawPhone(s.ctx, { x: area.x + (area.w - w) / 2, y, width: w, finish: s.c.frameColor, screenshot: shot, shadow });
}

export interface MarkStyle { ink: string; paper: string; font: (weight: number, size: number) => string }

/** Flechas y círculos sobre la captura, con texto opcional */
export function drawMarks(s: SlideCtx, pl: PhonePlacement, st: MarkStyle) {
  const { ctx } = s;
  const unit = pl.box.w / 10;
  const lw = Math.max(5, unit * 0.09);
  for (const b of s.slide?.badges ?? []) {
    if (b.kind !== 'arrow' && b.kind !== 'circle') continue;
    const p = pl.toCanvas({ x: b.x, y: b.y });
    const rx = unit * 1.3, ry = unit * 0.9;
    ctx.save();
    ctx.strokeStyle = st.ink;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (b.kind === 'circle') {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx, ry, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
    const label = b.label?.trim();
    let tail: { x: number; y: number };
    if (label) {
      const blocked = [...contentRects(s), ...s.occupied];
      const measure = canvasMeasure(ctx, (z) => st.font(700, z));
      const layoutFor_ = (slot: ReturnType<typeof markSlot>) => {
        const side = slot.mode === 'side';
        const size = side ? 40 : 34;
        const maxW = side ? Math.min(slot.w, 380) : slot.w;
        const pad = side ? 0 : size * 0.55;
        const fit = fitText(measure, label, { w: maxW - 2 * pad, h: size * 1.2 * 3 }, { max: size, min: 22, lineHeight: 1.18, maxLines: 3 });
        ctx.font = st.font(700, fit.size);
        const textW = Math.max(...fit.lines.map((l) => ctx.measureText(l).width));
        const box = { w: textW + 2 * pad, h: fit.lines.length * fit.size * 1.18 + 2 * pad * 0.8 };
        return { side, pad, fit, placed: placeLabel(p, slot, box, blocked, s.W, s.H, MARGIN / 2) };
      };
      let slot = markSlot(p, pl.box, s.W, s.H, MARGIN / 2);
      let lay = layoutFor_(slot);
      if (!lay.placed) { slot = { mode: 'pill', w: Math.min(440, s.W - MARGIN) }; lay = layoutFor_(slot); }
      const { side, pad, fit } = lay;
      const placed = lay.placed!;
      if (fit.overflow) s.overflow.push(b.kind === 'arrow' ? 'texto de flecha' : 'texto de círculo');
      ctx.font = st.font(700, fit.size);
      const r = placed.box;
      s.occupied.push(r);
      tail = placed.tail;
      if (!side) {
        ctx.fillStyle = st.ink;
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(r.h / 2, fit.size));
        ctx.fill();
      }
      ctx.fillStyle = side ? st.ink : st.paper;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = slot.mode === 'side' && slot.side === 'left' ? 'right' : 'left';
      const tx = side && slot.mode === 'side' && slot.side === 'left' ? r.x + r.w : r.x + pad;
      fit.lines.forEach((l, k) => ctx.fillText(l, tx, r.y + pad * 0.8 + k * fit.size * 1.18 + fit.size * 0.92));
    } else {
      const dir = p.x < s.W / 2 ? 1 : -1;
      tail = { x: p.x + dir * unit * 2.2, y: p.y - unit * 1.6 };
    }
    if (b.kind === 'arrow') arrow(ctx, tail, p, unit);
    else if (label) {
      // guía del texto al borde del círculo
      const a = Math.atan2(tail.y - p.y, tail.x - p.x);
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry);
      ctx.lineWidth = lw * 0.6;
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** Flecha curva de `from` a `to` con punta en `to` */
function arrow(ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }, unit: number) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const end = { x: to.x - (dx / len) * unit * 0.2, y: to.y - (dy / len) * unit * 0.2 };
  // curva suave: control desplazado en perpendicular
  const c = { x: (from.x + end.x) / 2 - (dy / len) * len * 0.18, y: (from.y + end.y) / 2 + (dx / len) * len * 0.18 };
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(c.x, c.y, end.x, end.y);
  ctx.stroke();
  const a = Math.atan2(end.y - c.y, end.x - c.x);
  const L = unit * 0.45;
  ctx.beginPath();
  ctx.moveTo(end.x - L * Math.cos(a - 0.5), end.y - L * Math.sin(a - 0.5));
  ctx.lineTo(end.x, end.y);
  ctx.lineTo(end.x - L * Math.cos(a + 0.5), end.y - L * Math.sin(a + 0.5));
  ctx.stroke();
}

export function badgeLabels(s: SlideCtx, ratingFmt: (r: number) => string): string[] {
  const out: string[] = [];
  for (const b of s.slide?.badges ?? []) {
    if (b.kind === 'rating' && s.c.app.rating !== undefined) out.push(ratingFmt(s.c.app.rating));
    if (b.kind === 'price' && s.c.app.price) out.push(s.c.app.price);
  }
  return out;
}
