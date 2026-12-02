import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { clear } from 'idb-keyval';
import * as db from '../src/storage/db';
import { defaultBrand, newCarousel, newSlide } from '../src/model/defaults';

const blob = (s: string) => new Blob([s], { type: 'image/png' });

describe('persistencia', () => {
  beforeEach(async () => { await clear(); await clear(db.blobStore); });

  it('loadBrand devuelve la marca por defecto la primera vez y luego la guardada', async () => {
    expect(await db.loadBrand()).toEqual(defaultBrand());
    await db.saveBrand({ ...defaultBrand(), handle: '@yo' });
    expect((await db.loadBrand()).handle).toBe('@yo');
  });

  it('listCarousels ordena por updatedAt descendente', async () => {
    const a = newCarousel(defaultBrand()).carousel; a.updatedAt = 1;
    const b = newCarousel(defaultBrand()).carousel; b.updatedAt = 5;
    await db.saveCarousel(a, false); await db.saveCarousel(b, false);
    expect((await db.listCarousels()).map((c) => c.id)).toEqual([b.id, a.id]);
  });

  it('deleteCarousel borra blobs huérfanos y conserva los compartidos', async () => {
    const shared = await db.putBlob(blob('s'));
    const own = await db.putBlob(blob('o'));
    const a = newCarousel(defaultBrand()).carousel; a.slides = [newSlide(shared), newSlide(own)];
    const b = newCarousel(defaultBrand()).carousel; b.slides = [newSlide(shared)];
    await db.saveCarousel(a); await db.saveCarousel(b);
    await db.deleteCarousel(a.id);
    expect(await db.getBlob(own)).toBeUndefined();
    expect(await db.getBlob(shared)).toBeDefined();
    expect((await db.listCarousels()).map((c) => c.id)).toEqual([b.id]);
  });

  it('deleteCarousel también borra el ícono si nadie más lo usa', async () => {
    const icon = await db.putBlob(blob('i'));
    const a = newCarousel(defaultBrand()).carousel; a.app.iconId = icon;
    await db.saveCarousel(a);
    await db.deleteCarousel(a.id);
    expect(await db.getBlob(icon)).toBeUndefined();
  });

  it('duplicateCarousel asigna un Nº nuevo y avanza la marca', async () => {
    const brand = { ...defaultBrand(), nextNumber: 10 };
    const { carousel: a, brand: b2 } = newCarousel(brand);
    await db.saveCarousel(a);
    const { carousel: d, brand: b3 } = await db.duplicateCarousel(a.id, b2);
    expect(d.number).toBe(11);
    expect(b3.nextNumber).toBe(12);
    expect(d.id).not.toBe(a.id);
    expect((await db.listCarousels()).length).toBe(2);
  });
});
