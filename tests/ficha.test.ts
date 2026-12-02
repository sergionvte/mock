import { describe, it, expect } from 'vitest';
import { fichaItems, gridShape } from '../src/render/fichaData';
import { DEFAULT_FICHA_FIELDS, type AppInfo } from '../src/model/defaults';

const app: AppInfo = { name: 'Tiempo', category: 'Productividad', price: 'Gratis', rating: 4.8, minIOS: '17.0', developer: 'Tiempo Labs', source: 'manual' };

describe('datos de la ficha', () => {
  it('por defecto muestra categoría, precio, valoración y iOS (sin desarrollador)', () => {
    expect(DEFAULT_FICHA_FIELDS).toEqual(['category', 'price', 'rating', 'minIOS']);
    expect(fichaItems(app, undefined).map(([l]) => l)).toEqual(['Categoría', 'Precio', 'Valoración', 'Requiere']);
  });

  it('respeta los campos elegidos y su formato', () => {
    expect(fichaItems(app, ['rating', 'developer'])).toEqual([['Valoración', '★ 4.8'], ['Desarrollador', 'Tiempo Labs']]);
    expect(fichaItems(app, ['minIOS'])).toEqual([['Requiere', 'iOS 17+']]);
  });

  it('omite los campos elegidos que no tienen dato', () => {
    expect(fichaItems({ name: 'X', source: 'manual', price: 'Gratis' }, ['category', 'price', 'rating'])).toEqual([['Precio', 'Gratis']]);
  });

  it('sin campos elegidos no hay datos', () => {
    expect(fichaItems(app, [])).toEqual([]);
  });

  it('acomodo en columna ancha: 1-3 en una fila, 4 en 2×2, 5 en 3+2', () => {
    expect(gridShape(0, true)).toEqual({ cols: 0, rows: 0 });
    expect(gridShape(1, true)).toEqual({ cols: 1, rows: 1 });
    expect(gridShape(2, true)).toEqual({ cols: 2, rows: 1 });
    expect(gridShape(3, true)).toEqual({ cols: 3, rows: 1 });
    expect(gridShape(4, true)).toEqual({ cols: 2, rows: 2 });
    expect(gridShape(5, true)).toEqual({ cols: 3, rows: 2 });
  });

  it('acomodo en columna angosta: uno por fila', () => {
    expect(gridShape(3, false)).toEqual({ cols: 1, rows: 3 });
    expect(gridShape(3, false, 4)).toEqual({ cols: 1, rows: 3 });
  });

  it('columna angosta sin alto suficiente: pasa a dos columnas', () => {
    expect(gridShape(5, false, 3)).toEqual({ cols: 2, rows: 3 });
    expect(gridShape(4, false, 3)).toEqual({ cols: 2, rows: 2 });
  });
});
