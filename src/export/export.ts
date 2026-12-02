import { zipSync } from 'fflate';
import { FORMAT_SIZE, exportName, slug, type Brand, type Carousel } from '../model/defaults';
import { renderSlide, type Assets } from '../render/render';
import { ensureFonts } from '../render/fonts';

/** Renderiza una slide a PNG a tamaño completo con la misma función que la vista previa. */
export async function renderToBlob(c: Carousel, brand: Brand, index: number, assets: Assets): Promise<Blob> {
  await ensureFonts();
  const { w, h } = FORMAT_SIZE[c.format];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  renderSlide(canvas.getContext('2d')!, c, brand, index, assets);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo generar el PNG'))), 'image/png'));
}

export async function renderFiles(c: Carousel, brand: Brand, assets: Assets): Promise<File[]> {
  const files: File[] = [];
  for (let i = 0; i < c.slides.length; i++) {
    files.push(new File([await renderToBlob(c, brand, i, assets)], exportName(c, i), { type: 'image/png' }));
  }
  return files;
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const isTouch = () => matchMedia('(pointer: coarse)').matches;

export type ExportResult = 'shared' | 'zip' | 'cancelled' | 'opened';

/**
 * iPhone/Android: hoja de compartir (→ "Guardar imágenes" manda a Fotos).
 * Escritorio: .zip con todos los PNG.
 */
export async function exportAll(c: Carousel, brand: Brand, assets: Assets): Promise<ExportResult> {
  const files = await renderFiles(c, brand, assets);
  if (isTouch() && navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
      // si falla, cae al siguiente método
    }
  }
  if (isTouch()) {
    // sin hoja de compartir: abrir cada imagen para guardarla con pulsación larga
    for (const f of files) window.open(URL.createObjectURL(f), '_blank');
    return 'opened';
  }
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) entries[f.name] = new Uint8Array(await f.arrayBuffer());
  const zip = zipSync(entries, { level: 0 });
  const n = String(c.number).padStart(3, '0');
  download(new Blob([zip as BlobPart], { type: 'application/zip' }), `${n}-${slug(c.app.name) || 'app'}.zip`);
  return 'zip';
}
