import type { Brand, Carousel, Format, Slide } from './types';

export * from './types';

export const FORMAT_SIZE: Record<Format, { w: number; h: number }> = {
  '9:16': { w: 1080, h: 1920 },
  '4:5': { w: 1080, h: 1350 },
  '3:4': { w: 1080, h: 1440 },
  '1:1': { w: 1080, h: 1080 },
};

export const uid = (): string =>
  (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));

export function defaultBrand(): Brand {
  return { handle: '@tu.usuario', seriesName: 'Apps que sí', nextNumber: 1, storeCountry: 'mx' };
}

export function newSlide(screenshotId?: string): Slide {
  return { id: uid(), screenshotId, title: '', body: '', annotations: [], badges: [] };
}

export function newCarousel(
  brand: Brand,
  prev?: Pick<Carousel, 'template' | 'format' | 'frameColor'>,
): { carousel: Carousel; brand: Brand } {
  const now = Date.now();
  const carousel: Carousel = {
    id: uid(),
    number: brand.nextNumber,
    template: prev?.template ?? 'campo',
    format: prev?.format ?? '9:16',
    frameColor: prev?.frameColor ?? 'black',
    background: { mode: 'auto', color: '#DCE2FF' },
    app: { name: '', source: 'manual' },
    slides: [],
    createdAt: now,
    updatedAt: now,
  };
  return { carousel, brand: { ...brand, nextNumber: brand.nextNumber + 1 } };
}

export function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function exportName(c: Carousel, index: number): string {
  const n = String(c.number).padStart(3, '0');
  return `${n}-${slug(c.app.name) || 'app'}-${String(index + 1).padStart(2, '0')}.png`;
}

/** Copia del arreglo con el elemento `from` movido a la posición `to` (acotada al rango). */
export function moveItem<T>(arr: readonly T[], from: number, to: number): T[] {
  const out = [...arr];
  if (from < 0 || from >= out.length) return out;
  const [it] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(out.length, to)), 0, it);
  return out;
}

/** Marca tras asignar el Nº `n` a un carrusel: el contador solo avanza, nunca retrocede. */
export function applyNumber(brand: Brand, n: number): Brand {
  return { ...brand, nextNumber: Math.max(brand.nextNumber, n + 1) };
}

/** Otro carrusel (distinto de `selfId`) que ya usa el Nº `n`. */
export function numberTakenBy(list: Carousel[], selfId: string, n: number): Carousel | undefined {
  return list.find((c) => c.id !== selfId && c.number === n);
}
