import { FORMAT_SIZE, type Brand, type Carousel, type Slide } from '../model/defaults';
import { layoutFor, type Kind, type Layout, MARGIN } from './layout';
import { drawPhone, phoneHeight, type ImgLike, type PhonePlacement } from './phone';
import { drawCampo } from './campo';
import { drawFicha } from './ficha';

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
}

export interface RenderResult { overflow: string[]; placement?: PhonePlacement }

export function renderSlide(ctx: CanvasRenderingContext2D, c: Carousel, brand: Brand, index: number, assets: Assets): RenderResult {
  const { w: W, h: H } = FORMAT_SIZE[c.format];
  const slide = c.slides[index];
  const kind: Kind = index === 0 ? 'cover' : 'detail';
  const s: SlideCtx = {
    ctx, c, brand, slide, index, total: c.slides.length, kind,
    L: layoutFor(c.template, c.format, kind), W, H, assets, overflow: [],
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  const placement = c.template === 'campo' ? drawCampo(s) : drawFicha(s);
  ctx.restore();
  return { overflow: s.overflow, placement };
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
  const hasBadges = (s.slide?.badges ?? []).some((b) => b.kind === 'rating' || b.kind === 'price');
  const bodyText = s.kind === 'cover' ? s.slide?.title : s.slide?.body;
  for (const [k, r] of Object.entries(s.L)) {
    if (k === 'phone' || k === 'notes') continue;
    if (k === 'badges' && !hasBadges) continue;
    if (k === 'body' && !bodyText?.trim()) continue;
    top = Math.max(top, r.y + r.h + 40);
  }
  const avail = s.H - top - MARGIN;
  const w = Math.max(200, Math.min(area.w, avail / phoneHeight(1, true)));
  const h = phoneHeight(w, true);
  const portraitH = phoneHeight(p.w);
  const y = top + Math.max(0, Math.min(avail, portraitH) - h) / 2;
  return drawPhone(s.ctx, { x: area.x + (area.w - w) / 2, y, width: w, finish: s.c.frameColor, screenshot: shot, shadow });
}

/** Flechas y círculos sobre la captura */
export function drawMarks(s: SlideCtx, pl: PhonePlacement, color: string) {
  const { ctx } = s;
  for (const b of s.slide?.badges ?? []) {
    if (b.kind !== 'arrow' && b.kind !== 'circle') continue;
    const p = pl.toCanvas({ x: b.x, y: b.y });
    const unit = pl.box.w / 10;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(5, unit * 0.09);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (b.kind === 'circle') {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, unit * 1.3, unit * 0.9, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const sx = p.x + unit * 2.2, sy = p.y - unit * 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(p.x + unit * 1.6, p.y - unit * 0.2, p.x + unit * 0.25, p.y - unit * 0.1);
      ctx.stroke();
      const a = Math.atan2(-unit * 0.1 - -unit * 0.2, unit * 0.25 - unit * 1.6);
      const hx = p.x + unit * 0.25, hy = p.y - unit * 0.1, L = unit * 0.45;
      ctx.beginPath();
      ctx.moveTo(hx + L * Math.cos(a + Math.PI - 0.5), hy + L * Math.sin(a + Math.PI - 0.5));
      ctx.lineTo(hx, hy);
      ctx.lineTo(hx + L * Math.cos(a + Math.PI + 0.5), hy + L * Math.sin(a + Math.PI + 0.5));
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function badgeLabels(s: SlideCtx, ratingFmt: (r: number) => string): string[] {
  const out: string[] = [];
  for (const b of s.slide?.badges ?? []) {
    if (b.kind === 'rating' && s.c.app.rating !== undefined) out.push(ratingFmt(s.c.app.rating));
    if (b.kind === 'price' && s.c.app.price) out.push(s.c.app.price);
  }
  return out;
}
