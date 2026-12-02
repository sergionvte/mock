import { useEffect, useRef, useState } from 'preact/hooks';
import type { Carousel } from '../model/defaults';
import type { Assets } from '../render/render';
import type { ImgLike } from '../render/phone';
import { getBlob } from '../storage/db';
import { dominantColor } from '../render/color';

const cache = new Map<string, Promise<ImgLike | undefined>>();

export function loadImage(id: string, thumb = false): Promise<ImgLike | undefined> {
  const key = thumb ? id + '@thumb' : id;
  let p = cache.get(key);
  if (!p) {
    p = getBlob(id).then(async (b) => (b ? (thumb ? decodeThumb(b) : decode(b)) : undefined)).catch(() => undefined);
    cache.set(key, p);
  }
  return p;
}

/** Versión reducida (≤360 px de ancho) para miniaturas: no retiene la imagen completa en memoria. */
async function decodeThumb(b: Blob): Promise<ImgLike> {
  const full = await decode(b);
  const w = Math.min(360, full.width);
  const h = Math.round((full.height * w) / full.width);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(full, 0, 0, w, h);
  if ('close' in full) (full as ImageBitmap).close();
  return c;
}

async function decode(b: Blob): Promise<ImgLike> {
  try {
    return await createImageBitmap(b);
  } catch {
    // respaldo para formatos que createImageBitmap no acepta
    const url = URL.createObjectURL(b);
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  }
}

export function iconColorOf(img: ImgLike): string | null {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, 64, 64);
  try {
    return dominantColor(x.getImageData(0, 0, 64, 64).data);
  } catch {
    return null; // imagen "sucia" (sin CORS)
  }
}

/** Carga capturas e ícono del carrusel como imágenes listas para el canvas. */
export function useAssets(c: Carousel | undefined, opts: { coverOnly?: boolean } = {}): Assets & { loading: boolean } {
  const thumb = !!opts.coverOnly;
  const [assets, setAssets] = useState<Assets & { loading: boolean }>({ screenshots: new Map(), loading: true });
  const slides = c ? (thumb ? c.slides.slice(0, 1) : c.slides) : [];
  const key = c ? [c.app.iconId ?? '', ...slides.map((s) => s.screenshotId ?? '')].join('|') : '';
  const seq = useRef(0);
  useEffect(() => {
    if (!c) return;
    const my = ++seq.current;
    const ids = slides.map((s) => s.screenshotId).filter((x): x is string => !!x);
    Promise.all([Promise.all(ids.map(async (id) => [id, await loadImage(id, thumb)] as const)), c.app.iconId ? loadImage(c.app.iconId) : undefined]).then(
      ([shots, icon]) => {
        if (my !== seq.current) return;
        const m = new Map<string, ImgLike>();
        for (const [id, img] of shots) if (img) m.set(id, img);
        setAssets({ screenshots: m, icon, iconColor: icon ? iconColorOf(icon) : null, loading: false });
      },
    );
  }, [key]);
  return assets;
}
