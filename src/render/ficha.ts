import type { SlideCtx } from './render';
import { placePhone, drawMarks, badgeLabels } from './render';
import { FONTS } from './fonts';
import { text, appIcon, pills } from './draw';
import type { Rect } from './layout';
import { canvasMeasure, fitText } from './text';

export const FICHA = { bg: '#ECEEF1', ink: '#111418', muted: '#5B616B', fallbackAccent: '#3B5BFF' };

const mono = (w: number) => (size: number) => `${w} ${size}px ${FONTS.mono}`;
const sans = (w: number) => (size: number) => `${w} ${size}px ${FONTS.sans}`;

export function drawFicha(s: SlideCtx) {
  const { ctx, c, L, W, H, brand, slide } = s;
  const accent = s.assets.iconColor ?? FICHA.fallbackAccent;
  ctx.fillStyle = FICHA.bg;
  ctx.fillRect(0, 0, W, H);

  const num = `Nº ${String(c.number).padStart(3, '0')}`;
  const hfit = { max: L.header.h * 0.78, min: 16, lineHeight: 1.1, maxLines: 1 };
  const half = (r: Rect, right: boolean): Rect => ({ x: right ? r.x + r.w * 0.45 : r.x, y: r.y, w: r.w * 0.55, h: r.h });
  if (s.kind === 'cover') {
    text(ctx, brand.seriesName.toUpperCase(), half(L.header, false), { font: mono(500), color: FICHA.ink }, hfit);
    text(ctx, num, half(L.header, true), { font: mono(500), color: FICHA.ink, align: 'right' }, hfit);
  } else {
    text(ctx, `${num} · ${c.app.name}`.toUpperCase(), half(L.header, false), { font: mono(500), color: FICHA.ink }, hfit);
    text(ctx, `${s.index + 1} / ${s.total}`, half(L.header, true), { font: mono(500), color: FICHA.ink, align: 'right' }, hfit);
  }
  rule(ctx, L.rule1);

  let pl;
  if (s.kind === 'cover') {
    appIcon(ctx, L.icon, s.assets.icon, accent, c.app.name, FONTS.sans);
    const t = text(ctx, c.app.name, L.title, { font: sans(700), color: FICHA.ink }, { max: L.title.h * 0.8, min: 40, lineHeight: 1.0, maxLines: 2 }, 'middle');
    if (t.overflow) s.overflow.push('nombre de la app');
    dataGrid(s, slide?.title ?? '');
    if (L.rule2) rule(ctx, L.rule2);
    pl = placePhone(s, { color: 'rgba(17,20,24,0.18)', blur: 50, offsetY: 24 });
  } else {
    const hasBody = !!slide?.body?.trim();
    const tBox = hasBody ? { ...L.title, h: L.title.h * 0.66 } : L.title;
    const t = text(ctx, slide?.title ?? '', tBox, { font: sans(700), color: FICHA.ink }, { max: c.format === '1:1' ? 54 : 76, min: 34, lineHeight: 1.08, maxLines: 3 });
    if (t.overflow) s.overflow.push('título');
    if (hasBody) {
      const bBox = { ...L.title, y: L.title.y + tBox.h + 6, h: L.title.h - tBox.h - 6 };
      const b = text(ctx, slide!.body!, bBox, { font: sans(400), color: FICHA.muted }, { max: 34, min: 22, lineHeight: 1.2, maxLines: 2 });
      if (b.overflow) s.overflow.push('texto');
    }
    const labels = badgeLabels(s, (r) => `★ ${r.toFixed(1)}`);
    if (labels.length) pills(ctx, labels, L.badges, { font: `500 ${L.badges.h * 0.46}px ${FONTS.mono}`, fg: FICHA.ink, bg: 'transparent', radius: 4, border: FICHA.ink });
    pl = placePhone(s, { color: 'rgba(17,20,24,0.18)', blur: 50, offsetY: 24 }, { x: L.phone.x, w: W - 2 * L.phone.x });
    if (!pl.landscape) annotations(s, pl, accent);
  }
  drawMarks(s, pl, { ink: FICHA.ink, paper: FICHA.bg, font: (w, z) => `${w >= 700 ? 700 : 600} ${z}px ${FONTS.sans}` });
  return pl;
}

function rule(ctx: CanvasRenderingContext2D, r: Rect) {
  ctx.fillStyle = FICHA.ink;
  ctx.fillRect(r.x, r.y, r.w, r.h);
}

function dataGrid(s: SlideCtx, phrase: string) {
  const { ctx, c, L } = s;
  let box = L.data;
  if (phrase.trim()) {
    const ph: Rect = { ...box, h: Math.min(110, box.h * 0.3) };
    const r = text(ctx, phrase, ph, { font: sans(600), color: FICHA.ink }, { max: 44, min: 26, lineHeight: 1.15, maxLines: 2 });
    if (r.overflow) s.overflow.push('frase de portada');
    box = { ...box, y: box.y + ph.h + 20, h: box.h - ph.h - 20 };
  }
  const items: [string, string][] = [];
  if (c.app.category) items.push(['Categoría', c.app.category]);
  if (c.app.price) items.push(['Precio', c.app.price]);
  if (c.app.rating !== undefined) items.push(['Valoración', `★ ${c.app.rating.toFixed(1)}`]);
  if (c.app.minIOS) items.push(['Requiere', `iOS ${c.app.minIOS.replace(/\.0$/, '')}+`]);
  if (c.app.developer && items.length < 4) items.push(['Desarrollador', c.app.developer]);
  if (!items.length) return;
  const cols = box.w > 600 ? 2 : 1;
  const rows = Math.ceil(items.length / cols);
  const rowH = Math.min(box.h / rows, 120);
  const colW = box.w / cols;
  items.forEach(([label, value], i) => {
    const x = box.x + (i % cols) * colW;
    const y = box.y + Math.floor(i / cols) * rowH;
    text(ctx, label.toUpperCase(), { x, y, w: colW - 24, h: rowH * 0.34 }, { font: mono(400), color: FICHA.muted }, { max: 26, min: 16, lineHeight: 1.1, maxLines: 1 });
    text(ctx, value, { x, y: y + rowH * 0.36, w: colW - 24, h: rowH * 0.46 }, { font: mono(500), color: FICHA.ink }, { max: 44, min: 20, lineHeight: 1.1, maxLines: 1 });
  });
}

function annotations(s: SlideCtx, pl: NonNullable<ReturnType<typeof placePhone>>, accent: string) {
  const { ctx, L } = s;
  const list = (s.slide?.annotations ?? []).slice(0, 3).map((a, i) => ({ a, i, p: pl.toCanvas(a) }));
  if (!list.length) return;
  const N = L.notes;
  const numSize = 24, textMax = s.c.format === '1:1' ? 28 : 34;
  const measure = canvasMeasure(ctx, sans(600));
  let prevBottom = N.y;
  for (const { a, i, p } of [...list].sort((u, v) => u.p.y - v.p.y)) {
    const fit = fitText(measure, a.label, { w: N.w, h: N.h / 3 - numSize - 30 }, { max: textMax, min: 20, lineHeight: 1.2, maxLines: 3 });
    if (fit.overflow) s.overflow.push(`nota ${i + 1}`);
    const blockH = numSize + 8 + fit.lines.length * fit.size * 1.2;
    let top = Math.max(p.y - numSize / 2, prevBottom);
    top = Math.min(top, N.y + N.h - blockH);
    prevBottom = top + blockH + 24;
    s.occupied.push({ x: N.x - 40, y: top, w: N.w + 40, h: blockH });
    const ly = top + numSize / 2;
    // guía
    ctx.strokeStyle = FICHA.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    const elbow = N.x - 36;
    ctx.lineTo(elbow, p.y);
    ctx.lineTo(N.x - 12, ly);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = FICHA.bg; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, String(i + 1).padStart(2, '0'), { x: N.x, y: top, w: N.w, h: numSize }, { font: mono(500), color: FICHA.muted }, { max: numSize, min: numSize, lineHeight: 1, maxLines: 1 });
    ctx.font = sans(600)(fit.size);
    ctx.fillStyle = FICHA.ink;
    fit.lines.forEach((l, k) => ctx.fillText(l, N.x, top + numSize + 8 + k * fit.size * 1.2 + fit.size * 0.95));
  }
}
