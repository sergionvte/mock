import { describe, it, expect } from 'vitest';
import { defaultBrand, newCarousel, exportName, FORMAT_SIZE } from '../src/model/defaults';

describe('modelo', () => {
  it('newCarousel asigna el Nº de la marca e incrementa nextNumber', () => {
    const { carousel, brand } = newCarousel(defaultBrand());
    expect(carousel.number).toBe(1);
    expect(brand.nextNumber).toBe(2);
    expect(carousel.slides).toHaveLength(0);
  });

  it('newCarousel hereda plantilla, formato y color del anterior', () => {
    const { carousel } = newCarousel(defaultBrand(), { template: 'ficha', format: '4:5', frameColor: 'pink' });
    expect(carousel.template).toBe('ficha');
    expect(carousel.format).toBe('4:5');
    expect(carousel.frameColor).toBe('pink');
  });

  it('exportName arma NNN-slug-NN.png', () => {
    const { carousel } = newCarousel({ ...defaultBrand(), nextNumber: 14 });
    carousel.app.name = 'Tiempo Pro!';
    expect(exportName(carousel, 0)).toBe('014-tiempo-pro-01.png');
  });

  it('exportName quita acentos y usa "app" si no hay nombre', () => {
    const { carousel } = newCarousel(defaultBrand());
    carousel.app.name = 'Ñandú Café';
    expect(exportName(carousel, 2)).toBe('001-nandu-cafe-03.png');
    carousel.app.name = '  ';
    expect(exportName(carousel, 0)).toBe('001-app-01.png');
  });

  it('FORMAT_SIZE tiene los 4 lienzos', () => {
    expect(FORMAT_SIZE['9:16']).toEqual({ w: 1080, h: 1920 });
    expect(FORMAT_SIZE['4:5']).toEqual({ w: 1080, h: 1350 });
    expect(FORMAT_SIZE['3:4']).toEqual({ w: 1080, h: 1440 });
    expect(FORMAT_SIZE['1:1']).toEqual({ w: 1080, h: 1080 });
  });
});
