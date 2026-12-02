export type Measure = (s: string, size: number) => number;

export interface FitOpts { max: number; min: number; lineHeight: number; maxLines: number }
export interface FitResult { size: number; lines: string[]; overflow: boolean }

function wrap(measure: Measure, text: string, size: number, width: number): { lines: string[]; tooWide: boolean } {
  const lines: string[] = [];
  let tooWide = false;
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';
    for (const w of words) {
      const cand = line ? line + ' ' + w : w;
      if (!line || measure(cand, size) <= width) {
        line = cand;
      } else {
        lines.push(line);
        line = w;
      }
      if (measure(line, size) > width) tooWide = true;
    }
    lines.push(line);
  }
  return { lines, tooWide };
}

/** Busca el mayor tamaño (paso de 1 px) entre min y max en el que el texto cabe en la caja. */
export function fitText(measure: Measure, text: string, box: { w: number; h: number }, o: FitOpts): FitResult {
  const clean = text.replace(/[ \t]+/g, ' ').trim();
  if (!clean) return { size: o.max, lines: [], overflow: false };
  const fits = (size: number) => {
    const r = wrap(measure, clean, size, box.w);
    const ok = !r.tooWide && r.lines.length <= o.maxLines && r.lines.length * size * o.lineHeight <= box.h;
    return { ok, lines: r.lines };
  };
  let lo = Math.ceil(o.min), hi = Math.floor(o.max);
  if (!fits(lo).ok) return { size: lo, lines: fits(lo).lines, overflow: true };
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid).ok) lo = mid; else hi = mid - 1;
  }
  return { size: lo, lines: fits(lo).lines, overflow: false };
}

/** Medidor basado en canvas para una fuente CSS (`font` con {size} como marcador). */
export function canvasMeasure(ctx: CanvasRenderingContext2D, font: (size: number) => string, letterSpacing = 0): Measure {
  return (s, size) => {
    ctx.font = font(size);
    return ctx.measureText(s).width + letterSpacing * size * Math.max(0, s.length - 1);
  };
}

export function drawLines(ctx: CanvasRenderingContext2D, fit: FitResult, x: number, y: number, lineHeight: number): number {
  // y = parte superior de la caja; se dibuja con baseline "top" ajustada
  ctx.textBaseline = 'alphabetic';
  let cy = y;
  for (const l of fit.lines) {
    cy += fit.size * lineHeight;
    ctx.fillText(l, x, cy - fit.size * (lineHeight - 1) - fit.size * 0.22);
  }
  return cy;
}
