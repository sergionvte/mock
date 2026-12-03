import { useRef, useState } from 'preact/hooks';
import { MAX_ANNOTATIONS, MAX_SLIDES, type Brand, type Carousel, type Slide } from '../model/defaults';
import { moveItem, newSlide } from '../model/defaults';
import { SlideStrip } from './SlideStrip';
import { putBlob } from '../storage/db';
import { canShareFiles, downloadZip, isTouch, renderFiles, shareFiles } from '../export/export';
import { IPHONE16 } from '../device/iphone16';
import type { RenderResult } from '../render/render';
import { SlideCanvas } from './SlideCanvas';
import { useAssets } from './useAssets';
import { TextPanel } from './panels/TextPanel';
import { StylePanel } from './panels/StylePanel';
import { AppPanel } from './panels/AppPanel';
import { IconBack, IconLeft, IconPlus, IconRight, IconShare, IconTrash, IconWarn } from './icons';

export type Placing = null | 'annotation' | 'arrow' | 'circle';
type Tab = 'texto' | 'estilo' | 'app';

interface Props { c: Carousel; brand: Brand; list: Carousel[]; onChange(c: Carousel): void; onBrand(b: Brand): void; onBack(): void; onDelete(): void; onSettings(): void }


export function Editor({ c, brand, list, onChange, onBrand, onBack, onDelete, onSettings }: Props) {
  const assets = useAssets(c);
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<Tab>('texto');
  const [placing, setPlacing] = useState<Placing>(null);
  const [render, setRender] = useState<RenderResult | null>(null);
  const [status, setStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [ready, setReady] = useState<{ files: File[]; urls: string[]; share: boolean } | null>(null);
  const addRef = useRef<HTMLInputElement>(null);
  const placementRef = useRef<RenderResult['placement']>(undefined);

  const i = Math.min(sel, c.slides.length - 1);
  const slide = c.slides[i];

  const set = (patch: Partial<Carousel>) => onChange({ ...c, ...patch });
  const setSlide = (patch: Partial<Slide>) => set({ slides: c.slides.map((s, k) => (k === i ? { ...s, ...patch } : s)) });

  const addSlides = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_SLIDES - c.slides.length;
    const ids = [];
    for (const f of [...files].filter((f) => f.type.startsWith('image/')).slice(0, room)) ids.push(await putBlob(f));
    const slides = [...c.slides];
    // si la slide actual está vacía, la primera captura va ahí
    if (!slides[i].screenshotId && ids.length) slides[i] = { ...slides[i], screenshotId: ids.shift() };
    set({ slides: [...slides, ...ids.map((id) => newSlide(id))] });
    if (files.length > room) setStatus(`Máximo ${MAX_SLIDES} slides: se ignoraron ${files.length - room} capturas.`);
  };

  const move = (dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= c.slides.length) return;
    set({ slides: moveItem(c.slides, i, j) });
    setSel(j);
  };

  const removeSlide = () => {
    if (c.slides.length <= 1) return;
    set({ slides: c.slides.filter((_, k) => k !== i) });
    setSel(Math.max(0, i - 1));
  };

  const drag = useRef<{ kind: 'mark' | 'ann'; index: number } | null>(null);

  /** Convierte un punto del lienzo a la captura; null si cae fuera de la pantalla */
  const toShot = (p: { x: number; y: number }, clampInside = false) => {
    const pl = placementRef.current;
    if (!pl) return null;
    const q = pl.toScreen(p);
    const sw = pl.landscape ? IPHONE16.screen.h : IPHONE16.screen.w;
    const sh = pl.landscape ? IPHONE16.screen.w : IPHONE16.screen.h;
    if (clampInside) return { x: Math.round(Math.max(0, Math.min(sw, q.x))), y: Math.round(Math.max(0, Math.min(sh, q.y))) };
    if (q.x < 0 || q.y < 0 || q.x > sw || q.y > sh) return null;
    return { x: Math.round(q.x), y: Math.round(q.y) };
  };

  const place = (p: { x: number; y: number }) => {
    const pt = toShot(p);
    if (!pt) { setStatus('Toca dentro de la pantalla del teléfono.'); return; }
    if (placing === 'annotation') {
      setSlide({ annotations: [...slide.annotations, { ...pt, label: '' }].slice(0, MAX_ANNOTATIONS) });
      setStatus('Anotación agregada: escribe su texto abajo. Arrástrala para moverla.');
    } else if (placing) {
      setSlide({ badges: [...slide.badges, { kind: placing, ...pt, label: '' }] });
      setStatus(placing === 'arrow' ? 'Flecha agregada: escribe su texto abajo. Arrástrala para moverla.' : 'Círculo agregado: escribe su texto abajo. Arrástralo para moverlo.');
    }
    setPlacing(null);
  };

  /** Lo arrastrable más cercano al dedo (flechas, círculos y, en Ficha, anotaciones) */
  const hitTest = (p: { x: number; y: number; unit: number }) => {
    const pl = placementRef.current;
    if (!pl) return null;
    const radius = 30 * p.unit; // ~30 px de pantalla alrededor del punto
    let best: { kind: 'mark' | 'ann'; index: number; d: number } | null = null;
    const consider = (kind: 'mark' | 'ann', index: number, pt: { x: number; y: number }) => {
      const q = pl.toCanvas(pt);
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d <= radius && (!best || d < best.d)) best = { kind, index, d };
    };
    slide.badges.forEach((b, k) => { if (b.kind === 'arrow' || b.kind === 'circle') consider('mark', k, b); });
    if (c.template === 'ficha') slide.annotations.forEach((a, k) => consider('ann', k, a));
    return best as { kind: 'mark' | 'ann'; index: number } | null;
  };

  const onPointer = (type: 'down' | 'move' | 'up', p: { x: number; y: number; unit: number }) => {
    if (type === 'down') {
      if (placing) { place(p); return true; }
      drag.current = hitTest(p);
      return !!drag.current;
    }
    if (!drag.current) return false;
    if (type === 'up') { drag.current = null; return true; }
    const pt = toShot(p, true);
    if (!pt) return true;
    const d = drag.current;
    if (d.kind === 'mark') setSlide({ badges: slide.badges.map((b, k) => (k === d.index && (b.kind === 'arrow' || b.kind === 'circle') ? { ...b, ...pt } : b)) });
    else setSlide({ annotations: slide.annotations.map((a, k) => (k === d.index ? { ...a, ...pt } : a)) });
    return true;
  };

  const doExport = async () => {
    setBusy(true);
    setStatus('Generando imágenes…');
    try {
      const files = await renderFiles(c, brand, assets);
      if (isTouch()) {
        // paso 2 con un toque nuevo: Safari solo deja compartir justo después de tocar
        setReady({ files, urls: files.map((f) => URL.createObjectURL(f)), share: canShareFiles(files) });
        setStatus('');
      } else {
        await downloadZip(c, files);
        setStatus('Descargado el .zip con las imágenes.');
      }
    } catch (e) {
      setStatus('No se pudieron generar las imágenes: ' + (e as Error).message);
    }
    setBusy(false);
  };

  const closeReady = () => { ready?.urls.forEach((u) => URL.revokeObjectURL(u)); setReady(null); };
  const doShare = async () => {
    if (!ready) return;
    const r = await shareFiles(ready.files);
    if (r === 'shared') { closeReady(); setStatus('Listo. Si elegiste "Guardar imágenes", ya están en Fotos.'); }
    else if (r === 'failed') setReady({ ...ready, share: false });
  };

  const warnings: string[] = [];
  if (render?.overflow.length) warnings.push(`No cabe el texto (${render.overflow.join(', ')}): acórtalo.`);
  if (slide?.screenshotId && render?.placement && !render.placement.exact) warnings.push('Esta captura no mide 1179 × 2556 (iPhone 16): se recortó para llenar la pantalla.');
  if (!slide?.screenshotId) warnings.push('Esta slide no tiene captura.');
  if (c.template === 'campo' && slide?.annotations.length) warnings.push('Las anotaciones solo se ven en la plantilla Ficha.');
  if (c.app.source === 'appstore' && !c.app.iconId && i === 0) warnings.push('Falta el ícono: súbelo en la pestaña App.');

  return (
    <div class="page editor">
      <header class="topbar">
        <button class="btn ghost" onClick={onBack}><IconBack /> Carruseles</button>
        <div class="topbar-title">
          <strong>{c.app.name || 'Sin nombre'}</strong>
          <span class="muted small">Nº {String(c.number).padStart(3, '0')}</span>
        </div>
        <button class="btn primary" onClick={doExport} disabled={busy} aria-label="Exportar"><IconShare /> <span class="hide-sm">Exportar</span></button>
      </header>

      <div class="editor-body">
        <SlideStrip slides={c.slides} selected={i}
          onSelect={(k) => { setSel(k); setPlacing(null); }}
          onMove={(from, to) => { set({ slides: moveItem(c.slides, from, to) }); setSel(to); }}
          thumb={(k) => !assets.loading && <SlideCanvas c={c} brand={brand} index={k} assets={assets} scale={0.16} />}>
          {c.slides.length < MAX_SLIDES && (
            <button class="thumb add" onClick={() => addRef.current?.click()} aria-label="Agregar slides"><IconPlus /><span class="small">Agregar</span></button>
          )}
          <input ref={addRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addSlides((e.target as HTMLInputElement).files); (e.target as HTMLInputElement).value = ''; }} />
        </SlideStrip>

        <section class="stage">
          <div class={'stage-canvas' + (placing ? ' placing' : '')}>
            {!assets.loading && slide && (
              <SlideCanvas c={c} brand={brand} index={i} assets={assets} class="preview"
                onRender={(r) => { placementRef.current = r.placement; if (JSON.stringify(r.overflow) !== JSON.stringify(render?.overflow) || r.placement?.exact !== render?.placement?.exact) setRender(r); }}
                onPointer={onPointer} />
            )}
          </div>
          <div class="stage-tools">
            <button class="btn ghost icon" onClick={() => move(-1)} disabled={i === 0} aria-label="Mover a la izquierda" title="Mover antes"><IconLeft /></button>
            <span class="muted small">{i + 1} / {c.slides.length}</span>
            <button class="btn ghost icon" onClick={() => move(1)} disabled={i === c.slides.length - 1} aria-label="Mover a la derecha" title="Mover después"><IconRight /></button>
            <button class="btn ghost icon" onClick={removeSlide} disabled={c.slides.length <= 1} aria-label="Quitar esta slide"><IconTrash /></button>
          </div>
          {placing && <p class="hint">Toca la captura donde quieres {placing === 'annotation' ? 'la anotación' : placing === 'arrow' ? 'que apunte la flecha' : 'el círculo'}. <button class="link" onClick={() => setPlacing(null)}>Cancelar</button></p>}
          {(warnings.length > 0 || status) && (
            <div class="notes" role="status">
              {warnings.map((w) => <p class="warn small"><IconWarn size={16} /> {w}</p>)}
              {status && <p class="small">{status}</p>}
            </div>
          )}
        </section>

        <section class="panel">
          <div class="tabs" role="tablist">
            {(['texto', 'estilo', 'app'] as Tab[]).map((t) => (
              <button role="tab" aria-selected={tab === t} class={'tab' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>
                {t === 'texto' ? 'Contenido' : t === 'estilo' ? 'Estilo' : 'App'}
              </button>
            ))}
          </div>
          <div class="panel-body">
            {tab === 'texto' && slide && <TextPanel c={c} slide={slide} index={i} setSlide={setSlide} placing={placing} setPlacing={setPlacing} />}
            {tab === 'estilo' && <StylePanel c={c} brand={brand} list={list} set={set} onBrand={onBrand} iconColor={assets.iconColor ?? null} onSettings={onSettings} />}
            {tab === 'app' && <AppPanel c={c} brand={brand} set={set} />}
            <div class="danger-zone">
              {confirmDel ? (
                <div class="row"><span class="small">¿Borrar este carrusel?</span><button class="btn danger small" onClick={onDelete}>Sí, borrar</button><button class="btn ghost small" onClick={() => setConfirmDel(false)}>No</button></div>
              ) : (
                <button class="btn ghost small" onClick={() => setConfirmDel(true)}><IconTrash size={16} /> Borrar carrusel</button>
              )}
            </div>
          </div>
        </section>
      </div>

      {ready && (
        <div class="sheet-backdrop" onClick={closeReady}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>{ready.files.length} {ready.files.length === 1 ? 'imagen lista' : 'imágenes listas'}</h2>
            {ready.share ? (
              <>
                <p class="muted small">En el menú que se abre, elige "Guardar imágenes" para mandarlas a Fotos en orden.</p>
                <button class="btn primary big" onClick={doShare}><IconShare /> Guardar en Fotos o compartir</button>
              </>
            ) : (
              <p class="muted small">Mantén presionada cada imagen y elige "Guardar en Fotos".</p>
            )}
            <div class="ready-grid">
              {ready.urls.map((u, k) => <img src={u} alt={ready.files[k].name} />)}
            </div>
            <button class="btn ghost" onClick={closeReady}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}
