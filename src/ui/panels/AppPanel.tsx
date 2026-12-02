import { useRef, useState } from 'preact/hooks';
import type { AppInfo, Brand, Carousel } from '../../model/defaults';
import { putBlob } from '../../storage/db';
import { fetchIcon } from '../../appstore/search';
import { AppSearch } from '../NewFlow';
import { IconImage } from '../icons';

export function AppPanel({ c, brand, set }: { c: Carousel; brand: Brand; set(p: Partial<Carousel>): void }) {
  const [searching, setSearching] = useState(false);
  const [msg, setMsg] = useState('');
  const iconRef = useRef<HTMLInputElement>(null);
  const app = c.app;
  const setApp = (p: Partial<AppInfo>) => set({ app: { ...app, ...p } });
  const txt = (k: keyof AppInfo) => (e: Event) => setApp({ [k]: (e.target as HTMLInputElement).value || undefined } as Partial<AppInfo>);

  if (searching) {
    return (
      <div class="stack">
        <AppSearch country={brand.storeCountry} autoFocus onPick={async (h) => {
          if (h) {
            const { iconUrl, ...rest } = h;
            const blob = await fetchIcon(iconUrl);
            setApp({ ...rest, iconId: blob ? await putBlob(blob) : app.iconId, source: 'appstore' });
            setMsg(blob ? 'Datos actualizados desde la App Store.' : 'Datos actualizados, pero no se pudo bajar el ícono: súbelo a mano.');
          }
          setSearching(false);
        }} />
        <button class="btn ghost" onClick={() => setSearching(false)}>Cancelar</button>
      </div>
    );
  }

  return (
    <div class="stack">
      <button class="btn" onClick={() => setSearching(true)}>Buscar en la App Store</button>
      {msg && <p class="small muted">{msg}</p>}
      <label class="field"><span>Nombre</span><input id="a-name" value={app.name} onInput={(e) => setApp({ name: (e.target as HTMLInputElement).value })} /></label>
      <div class="field">
        <span>Ícono</span>
        <input ref={iconRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = (e.target as HTMLInputElement).files?.[0];
          if (f) setApp({ iconId: await putBlob(f) });
          (e.target as HTMLInputElement).value = '';
        }} />
        <button class="btn" onClick={() => iconRef.current?.click()}><IconImage size={18} /> {app.iconId ? 'Cambiar ícono' : 'Subir ícono'}</button>
        <small class="muted">Imagen cuadrada; las esquinas se redondean solas.</small>
      </div>
      <div class="two">
        <label class="field"><span>Categoría</span><input id="a-cat" value={app.category ?? ''} onInput={txt('category')} /></label>
        <label class="field"><span>Precio</span><input id="a-price" value={app.price ?? ''} placeholder="Gratis" onInput={txt('price')} /></label>
        <label class="field"><span>Valoración</span><input id="a-rating" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={app.rating ?? ''}
          onInput={(e) => { const v = parseFloat((e.target as HTMLInputElement).value); setApp({ rating: Number.isFinite(v) ? Math.max(0, Math.min(5, v)) : undefined }); }} /></label>
        <label class="field"><span>Requiere iOS</span><input id="a-ios" value={app.minIOS ?? ''} placeholder="17.0" onInput={txt('minIOS')} /></label>
      </div>
      <label class="field"><span>Desarrollador</span><input id="a-dev" value={app.developer ?? ''} onInput={txt('developer')} /></label>
      <small class="muted">Los campos vacíos no se muestran en la ficha.</small>
    </div>
  );
}
