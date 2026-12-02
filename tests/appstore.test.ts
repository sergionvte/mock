import { describe, it, expect } from 'vitest';
import { parseResults } from '../src/appstore/search';

const full = {
  resultCount: 1,
  results: [{
    trackId: 123, trackName: 'Notion: notas, tareas, IA', sellerName: 'Notion Labs, Inc',
    artworkUrl512: 'https://is1-ssl.mzstatic.com/x/512x512bb.jpg', artworkUrl100: 'https://is1-ssl.mzstatic.com/x/100x100bb.jpg',
    primaryGenreName: 'Productividad', formattedPrice: 'Gratis', price: 0,
    averageUserRating: 4.7863, userRatingCount: 12345, minimumOsVersion: '17.0',
  }],
};

describe('parseResults', () => {
  it('respuesta completa → todos los campos', () => {
    const [a] = parseResults(full);
    expect(a).toEqual({
      storeId: 123, name: 'Notion: notas, tareas, IA', developer: 'Notion Labs, Inc',
      iconUrl: 'https://is1-ssl.mzstatic.com/x/512x512bb.jpg', category: 'Productividad', price: 'Gratis',
      rating: 4.8, ratingCount: 12345, minIOS: '17.0',
    });
  });

  it('sin valoración → rating undefined', () => {
    const r = structuredClone(full);
    delete (r.results[0] as any).averageUserRating;
    delete (r.results[0] as any).userRatingCount;
    const [a] = parseResults(r);
    expect(a.rating).toBeUndefined();
    expect(a.ratingCount).toBeUndefined();
  });

  it('"Free" o precio 0 se normaliza a "Gratis"; con precio se conserva', () => {
    const r = structuredClone(full);
    r.results[0].formattedPrice = 'Free';
    expect(parseResults(r)[0].price).toBe('Gratis');
    r.results[0].formattedPrice = '$99.00';
    r.results[0].price = 99;
    expect(parseResults(r)[0].price).toBe('$99.00');
  });

  it('sin resultados → []', () => {
    expect(parseResults({ resultCount: 0, results: [] })).toEqual([]);
  });

  it('entrada basura → []', () => {
    expect(parseResults(null)).toEqual([]);
    expect(parseResults('hola')).toEqual([]);
    expect(parseResults({ results: [{ foo: 1 }] })).toEqual([]);
  });

  it('usa artworkUrl100 agrandado si no hay 512', () => {
    const r = structuredClone(full);
    delete (r.results[0] as any).artworkUrl512;
    expect(parseResults(r)[0].iconUrl).toBe('https://is1-ssl.mzstatic.com/x/512x512bb.jpg');
  });
});
