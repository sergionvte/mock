import { get, set, del, entries, createStore } from 'idb-keyval';
import { defaultBrand, uid, type Brand, type Carousel } from '../model/defaults';

export const blobStore = createStore('mock-blobs', 'blobs');
const BRAND = 'brand';
const PREFIX = 'c:';

export async function loadBrand(): Promise<Brand> {
  return { ...defaultBrand(), ...((await get<Brand>(BRAND)) ?? {}) };
}
export const saveBrand = (b: Brand) => set(BRAND, b);

export async function listCarousels(): Promise<Carousel[]> {
  const all = await entries<string, Carousel>();
  return all.filter(([k]) => String(k).startsWith(PREFIX)).map(([, v]) => v).sort((a, b) => b.updatedAt - a.updatedAt);
}

export const getCarousel = (id: string) => get<Carousel>(PREFIX + id);

/** Guarda el carrusel; con `touch` actualiza updatedAt. */
export async function saveCarousel(c: Carousel, touch = true): Promise<Carousel> {
  const out = touch ? { ...c, updatedAt: Date.now() } : c;
  await set(PREFIX + c.id, out);
  return out;
}

const blobIds = (c: Carousel): string[] =>
  [c.app.iconId, ...c.slides.map((s) => s.screenshotId)].filter((x): x is string => !!x);

export async function deleteCarousel(id: string): Promise<void> {
  const c = await getCarousel(id);
  await del(PREFIX + id);
  if (!c) return;
  const inUse = new Set((await listCarousels()).flatMap(blobIds));
  await Promise.all(blobIds(c).filter((b) => !inUse.has(b)).map((b) => del(b, blobStore)));
}

export async function putBlob(b: Blob): Promise<string> {
  const id = uid();
  await set(id, b, blobStore);
  return id;
}
export const getBlob = (id: string) => get<Blob>(id, blobStore);

export async function duplicateCarousel(id: string, brand: Brand): Promise<{ carousel: Carousel; brand: Brand }> {
  const src = await getCarousel(id);
  if (!src) throw new Error('No existe el carrusel');
  const now = Date.now();
  const carousel: Carousel = {
    ...structuredClone(src), id: uid(), number: brand.nextNumber, createdAt: now, updatedAt: now,
  };
  carousel.slides = carousel.slides.map((s) => ({ ...s, id: uid() }));
  await saveCarousel(carousel, false);
  const nb = { ...brand, nextNumber: brand.nextNumber + 1 };
  await saveBrand(nb);
  return { carousel, brand: nb };
}
