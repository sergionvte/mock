import { DEFAULT_FICHA_FIELDS, FICHA_FIELDS, type AppInfo, type FichaField, type Slide } from '../model/types';
import { MARGIN, type Layout, type Rect } from './layout';
import { phoneHeight } from './phone';

export const FICHA_LABELS: Record<FichaField, string> = {
  category: 'Categoría', price: 'Precio', rating: 'Valoración', minIOS: 'Requiere', developer: 'Desarrollador',
};

export function fichaValue(app: AppInfo, f: FichaField): string | undefined {
  switch (f) {
    case 'category': return app.category?.trim() || undefined;
    case 'price': return app.price?.trim() || undefined;
    case 'rating': return app.rating === undefined ? undefined : `★ ${app.rating.toFixed(1)}`;
    case 'minIOS': return app.minIOS?.trim() ? `iOS ${app.minIOS.trim().replace(/\.0$/, '')}+` : undefined;
    case 'developer': return app.developer?.trim() || undefined;
  }
}

/** Pares [etiqueta, valor] visibles, en el orden canónico, solo de campos elegidos que tengan dato. */
export function fichaItems(app: AppInfo, fields: FichaField[] | undefined): [string, string][] {
  const on = new Set(fields ?? DEFAULT_FICHA_FIELDS);
  const out: [string, string][] = [];
  for (const f of FICHA_FIELDS) {
    if (!on.has(f)) continue;
    const v = fichaValue(app, f);
    if (v) out.push([FICHA_LABELS[f], v]);
  }
  return out;
}

/** Columnas y filas de la cuadrícula de datos. `maxRows`: cuántas filas caben a alto cómodo. */
export function gridShape(n: number, wide: boolean, maxRows = Infinity): { cols: number; rows: number } {
  if (!n) return { cols: 0, rows: 0 };
  if (!wide) return n <= maxRows ? { cols: 1, rows: n } : { cols: 2, rows: Math.ceil(n / 2) };
  const cols = n <= 3 ? n : n === 4 ? 2 : 3;
  return { cols, rows: Math.ceil(n / cols) };
}

/** Se puede centrar el teléfono solo si la slide no tiene anotaciones (las notas van a un costado). */
export const canCenterPhone = (s: Pick<Slide, 'annotations'>) => s.annotations.length === 0;

/**
 * Caja del teléfono en interiores de Ficha: a la izquierda (layout) o, si se pidió y se puede,
 * centrada y más grande, hasta el margen inferior.
 */
export function fichaDetailPhone(L: Layout, W: number, H: number, s: Pick<Slide, 'annotations' | 'centerPhone'>): Rect {
  if (!s.centerPhone || !canCenterPhone(s)) return L.phone;
  const w = Math.min(W - 2 * MARGIN, (H - MARGIN - L.phone.y) / phoneHeight(1));
  return { ...L.phone, x: (W - w) / 2, w };
}
