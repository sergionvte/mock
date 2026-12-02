import type { AppInfo } from '../model/types';

export type AppHit = Omit<AppInfo, 'iconId' | 'source'> & { iconUrl: string };

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

export function parseResults(json: unknown): AppHit[] {
  const results = (json as { results?: unknown })?.results;
  if (!Array.isArray(results)) return [];
  const out: AppHit[] = [];
  for (const r of results as Record<string, unknown>[]) {
    const name = str(r?.trackName);
    const icon = str(r?.artworkUrl512) ?? str(r?.artworkUrl100)?.replace(/\/\d+x\d+bb\./, '/512x512bb.');
    if (!name || !icon) continue;
    const rating = num(r.averageUserRating);
    const fp = str(r.formattedPrice);
    const free = num(r.price) === 0 || /^(free|gratis)$/i.test(fp ?? '');
    out.push({
      storeId: num(r.trackId),
      name,
      developer: str(r.sellerName) ?? str(r.artistName),
      iconUrl: icon,
      category: str(r.primaryGenreName),
      price: free ? 'Gratis' : fp,
      rating: rating === undefined ? undefined : Math.round(rating * 10) / 10,
      ratingCount: num(r.userRatingCount),
      minIOS: str(r.minimumOsVersion),
    });
  }
  return out;
}

const TIMEOUT = 8000;

function searchUrl(term: string, country: string): string {
  const q = new URLSearchParams({ term, entity: 'software', country, lang: 'es_mx', limit: '8' });
  return `https://itunes.apple.com/search?${q}`;
}

let jsonpSeq = 0;
function jsonp(url: string, signal?: AbortSignal): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const cb = `__mockJsonp${++jsonpSeq}`;
    const s = document.createElement('script');
    const w = window as unknown as Record<string, unknown>;
    const done = () => { delete w[cb]; s.remove(); clearTimeout(t); };
    const t = setTimeout(() => { done(); reject(new Error('timeout')); }, TIMEOUT);
    signal?.addEventListener('abort', () => { done(); reject(new DOMException('aborted', 'AbortError')); });
    w[cb] = (data: unknown) => { done(); resolve(data); };
    s.onerror = () => { done(); reject(new Error('jsonp')); };
    s.src = `${url}&callback=${cb}`;
    document.head.appendChild(s);
  });
}

/** Busca apps en la App Store. Intenta fetch (CORS) y si falla usa JSONP. */
export async function searchApps(term: string, country: string, signal?: AbortSignal): Promise<AppHit[]> {
  const url = searchUrl(term.trim(), country || 'mx');
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT);
    signal?.addEventListener('abort', () => ctl.abort());
    const res = await fetch(url, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) throw new Error(String(res.status));
    return parseResults(await res.json());
  } catch (e) {
    if (signal?.aborted) throw e;
    return parseResults(await jsonp(url, signal));
  }
}

/** Descarga el ícono como blob (necesita CORS para usarse en canvas). null si no se puede. */
export async function fetchIcon(url: string): Promise<Blob | null> {
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const b = await res.blob();
    return b.type.startsWith('image/') ? b : null;
  } catch {
    return null;
  }
}
