import type { SlideCtx } from './render';
import { placePhone, drawMarks, badgeLabels } from './render';
import { FONTS } from './fonts';
import { text, appIcon, pills } from './draw';
import { campoTheme, themeFromBg } from './color';

export function drawCampo(s: SlideCtx) {
  const { ctx, c, L, W, H, brand, slide } = s;
  const th = c.background.mode === 'manual' ? themeFromBg(c.background.color) : campoTheme(s.assets.iconColor ?? null);
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);

  const small = (size: number) => `500 ${size}px ${FONTS.display}`;
  const big = (size: number) => `800 ${size}px ${FONTS.display}`;
  const meta = { max: L.handle.h * 0.8, min: 18, lineHeight: 1.1, maxLines: 1 };
  ctx.globalAlpha = 0.72;
  text(ctx, brand.handle, L.handle, { font: small, color: th.ink, align: 'right' }, meta);
  if (s.kind === 'cover') text(ctx, brand.seriesName, L.kicker, { font: small, color: th.ink }, meta);
  else text(ctx, `${s.index + 1} / ${s.total}`, L.num, { font: small, color: th.ink }, meta);
  ctx.globalAlpha = 1;

  if (s.kind === 'cover') {
    appIcon(ctx, L.icon, s.assets.icon, th.accent, c.app.name, FONTS.display);
    const t = text(ctx, c.app.name, L.title, { font: big, color: th.ink }, { max: L.title.h * 0.92, min: 56, lineHeight: 0.98, maxLines: 2 }, 'bottom');
    if (t.overflow) s.overflow.push('nombre de la app');
    const b = text(ctx, slide?.title ?? '', L.body, { font: small, color: th.ink }, { max: Math.min(58, L.body.h * 0.9), min: 28, lineHeight: 1.18, maxLines: 3 });
    if (b.overflow) s.overflow.push('frase de portada');
  } else {
    const t = text(ctx, slide?.title ?? '', L.title, { font: big, color: th.ink }, { max: c.format === '9:16' ? 112 : 96, min: 44, lineHeight: 1.02, maxLines: 5 });
    if (t.overflow) s.overflow.push('título');
    const b = text(ctx, slide?.body ?? '', L.body, { font: small, color: th.ink }, { max: 44, min: 26, lineHeight: 1.22, maxLines: 4 });
    if (b.overflow) s.overflow.push('texto');
  }

  const labels = badgeLabels(s, (r) => `★ ${r.toFixed(1)}`);
  if (labels.length) pills(ctx, labels, L.badges, { font: `800 ${L.badges.h * 0.5}px ${FONTS.display}`, fg: th.bg, bg: th.ink, radius: L.badges.h / 2 });

  const pl = placePhone(s, { color: hexA(th.ink, 0.28), blur: 90, offsetY: 40 });
  drawMarks(s, pl, { ink: th.ink, paper: th.bg, font: (w, z) => `${w >= 700 ? 800 : 500} ${z}px ${FONTS.display}` });
  return pl;
}

export function hexA(hex: string, a: number): string {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}
