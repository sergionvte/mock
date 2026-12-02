import { useEffect, useRef, useState } from 'preact/hooks';
import type { AppInfo, Brand } from '../model/defaults';
import { MAX_SLIDES } from '../model/types';
import { fetchIcon, searchApps, type AppHit } from '../appstore/search';
import { putBlob } from '../storage/db';
import { IconBack, IconImage, IconSearch } from './icons';

export interface NewResult { app: AppInfo; screenshotIds: string[]; iconFailed?: boolean }

export function NewFlow({ brand, onCancel, onDone }: { brand: Brand; onCancel(): void; onDone(r: NewResult, tweak?: unknown): void }) {
  const [app, setApp] = useState<AppInfo | null>(null);
  const [iconFailed, setIconFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = async (h: AppHit | null) => {
    if (!h) { setApp({ name: '', source: 'manual' }); return; }
    setBusy(true);
    const { iconUrl, ...rest } = h;
    const blob = await fetchIcon(iconUrl);
    const iconId = blob ? await putBlob(blob) : undefined;
    setIconFailed(!blob);
    setApp({ ...rest, iconId, source: 'appstore' });
    setBusy(false);
  };

  const onFiles = async (files: FileList | null) => {
    if (!app || !files?.length) return;
    setBusy(true);
    const list = [...files].filter((f) => f.type.startsWith('image/')).slice(0, MAX_SLIDES);
    const ids: string[] = [];
    for (const f of list) ids.push(await putBlob(f));
    onDone({ app, screenshotIds: ids, iconFailed });
  };

  return (
    <div class="page narrow">
      <header class="topbar">
        <button class="btn ghost" onClick={app ? () => setApp(null) : onCancel}><IconBack /> {app ? 'Otra app' : 'Cancelar'}</button>
        <div class="step muted small">Paso {app ? 2 : 1} de 2</div>
      </header>
      <main class="flow">
        {!app ? (
          <AppSearch country={brand.storeCountry} onPick={pick} busy={busy} />
        ) : (
          <section class="stack">
            <h1>Sube tus capturas</h1>
            <p class="muted">De 1 a {MAX_SLIDES}, en el orden del carrusel. La primera va en la portada. Lo ideal son capturas del iPhone 16 (1179 × 2556).</p>
            <div class="picked">
              <strong>{app.name || 'App sin nombre'}</strong>
              <span class="muted small">{app.source === 'appstore' ? [app.category, app.price].filter(Boolean).join(' · ') : 'Datos a mano: los llenas en el editor'}</span>
              {iconFailed && <span class="warn small">No se pudo bajar el ícono. Puedes subirlo en el editor.</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles((e.target as HTMLInputElement).files)} />
            <button class="btn primary big" disabled={busy} onClick={() => fileRef.current?.click()}>
              <IconImage /> {busy ? 'Guardando…' : 'Elegir capturas'}
            </button>
            <button class="btn ghost" disabled={busy} onClick={() => onDone({ app, screenshotIds: [], iconFailed })}>Seguir sin capturas</button>
          </section>
        )}
      </main>
    </div>
  );
}

export function AppSearch({ country, onPick, busy, autoFocus = true }: { country: string; onPick(h: AppHit | null): void; busy?: boolean; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<AppHit[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'done'>('idle');
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setHits([]); setState('idle'); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      setState('loading');
      searchApps(term, country, ctl.signal)
        .then((r) => { setHits(r); setState('done'); })
        .catch((e) => { if (!ctl.signal.aborted) { console.warn(e); setState('error'); } });
    }, 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q, country]);

  return (
    <section class="stack">
      <h1>¿Qué app recomiendas?</h1>
      <label class="search">
        <IconSearch />
        <input id="app-search" type="search" placeholder="Nombre de la app" value={q} autoFocus={autoFocus} autoComplete="off"
          onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      </label>
      {state === 'loading' && <p class="muted small">Buscando en la App Store…</p>}
      {state === 'error' && <p class="warn small">No se pudo conectar con la App Store. Revisa tu conexión o llena los datos a mano.</p>}
      {state === 'done' && !hits.length && <p class="muted small">Sin resultados para "{q.trim()}".</p>}
      <ul class="hits">
        {hits.map((h) => (
          <li key={h.storeId ?? h.name}>
            <button class="hit" disabled={busy} onClick={() => onPick(h)}>
              <img src={h.iconUrl.replace('512x512', '100x100')} alt="" width={48} height={48} loading="lazy" />
              <span class="hit-text">
                <strong>{h.name}</strong>
                <span class="muted small">{[h.developer, h.category, h.rating !== undefined ? `★ ${h.rating.toFixed(1)}` : null].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button class="btn ghost" disabled={busy} onClick={() => onPick(null)}>No la encuentro: llenar a mano</button>
    </section>
  );
}
