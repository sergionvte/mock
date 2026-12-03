import { describe, it, expect } from 'vitest';
import { moveItem, applyNumber, numberTakenBy, defaultBrand, newCarousel } from '../src/model/defaults';

describe('reordenar slides', () => {
  it('mueve un elemento a otra posición', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c']);
  });
  it('ignora índices fuera de rango', () => {
    expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 0, 9)).toEqual(['b', 'a']);
  });
  it('no modifica el arreglo original', () => {
    const src = ['a', 'b', 'c'];
    moveItem(src, 2, 0);
    expect(src).toEqual(['a', 'b', 'c']);
  });
});

describe('número de publicación', () => {
  it('subir el número adelanta el contador de la marca', () => {
    expect(applyNumber({ ...defaultBrand(), nextNumber: 5 }, 20).nextNumber).toBe(21);
  });
  it('bajar el número no hace retroceder el contador', () => {
    expect(applyNumber({ ...defaultBrand(), nextNumber: 30 }, 3).nextNumber).toBe(30);
  });
  it('detecta si otro carrusel ya usa ese número', () => {
    const a = newCarousel({ ...defaultBrand(), nextNumber: 7 }).carousel;
    a.app.name = 'Notion';
    const b = newCarousel({ ...defaultBrand(), nextNumber: 8 }).carousel;
    expect(numberTakenBy([a, b], b.id, 7)?.app.name).toBe('Notion');
    expect(numberTakenBy([a, b], b.id, 8)).toBeUndefined();
    expect(numberTakenBy([a, b], b.id, 9)).toBeUndefined();
  });
});
