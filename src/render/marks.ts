import type { Rect } from './layout';

export type Pt = { x: number; y: number };
export type Slot = { mode: 'side'; side: 'left' | 'right'; x: number; w: number } | { mode: 'pill'; w: number };

const GAP = 24; // separación entre teléfono y columna de texto
const MIN_SIDE = 220; // ancho mínimo para poner el texto al costado
const OFF_X = 60, OFF_Y = 120; // distancia de la etiqueta al punto en modo "pill"

/** ¿Dónde cabe el texto de una flecha/círculo? En la columna libre junto al teléfono, o como etiqueta junto al punto. */
export function markSlot(p: Pt, phone: Rect, W: number, _H: number, M: number): Slot {
  const left = phone.x - M - GAP;
  const right = W - (phone.x + phone.w) - M - GAP;
  if (Math.max(left, right) >= MIN_SIDE) {
    // si caben ambos, el lado más cercano al punto (la flecha no cruza la pantalla)
    const useRight = left < MIN_SIDE ? true : right < MIN_SIDE ? false : p.x >= phone.x + phone.w / 2;
    return useRight
      ? { mode: 'side', side: 'right', x: phone.x + phone.w + GAP, w: right }
      : { mode: 'side', side: 'left', x: M, w: left };
  }
  return { mode: 'pill', w: Math.min(440, W - 2 * M) };
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Caja del texto y punto de salida de la flecha/guía.
 * En modo lateral busca la altura libre más cercana al punto; si no hay, devuelve null (usar modo etiqueta).
 */
export function placeLabel(p: Pt, slot: Slot, size: { w: number; h: number }, blocked: Rect[], W: number, H: number, M: number): { box: Rect; tail: Pt } | null {
  if (slot.mode === 'side') {
    const x = slot.side === 'right' ? slot.x : slot.x + slot.w - size.w;
    const base = clamp(p.y - size.h / 2, M, H - M - size.h);
    for (let k = 0; k <= 60; k++) {
      const off = Math.ceil(k / 2) * 20 * (k % 2 ? 1 : -1);
      const y = base + off;
      if (y < M || y > H - M - size.h) continue;
      const box = { x, y, w: size.w, h: size.h };
      if (blocked.some((b) => overlaps(box, { x: b.x - 12, y: b.y - 12, w: b.w + 24, h: b.h + 24 }))) continue;
      return { box, tail: { x: slot.side === 'right' ? box.x : box.x + box.w, y: y + size.h / 2 } };
    }
    return null;
  }
  const toRight = p.x < W / 2;
  const x = clamp(toRight ? p.x + OFF_X : p.x - OFF_X - size.w, M, W - M - size.w);
  const keepOff = { x: p.x - 30, y: p.y - 30, w: 60, h: 60 };
  let y = p.y - OFF_Y - size.h;
  let above = true;
  if (y < M) { y = p.y + OFF_Y; above = false; }
  y = clamp(y, M, H - M - size.h);
  let box = { x, y, w: size.w, h: size.h };
  if (overlaps(box, keepOff)) {
    // no hubo lugar del lado elegido: probar el contrario
    above = !above;
    box = { ...box, y: clamp(above ? p.y - OFF_Y - size.h : p.y + OFF_Y, M, H - M - size.h) };
  }
  return { box, tail: { x: clamp(p.x, box.x + 20, box.x + box.w - 20), y: above ? box.y + box.h : box.y } };
}
