import { useState } from 'preact/hooks';
import type { Brand } from '../model/defaults';

export function Settings({ brand, onSave, onClose }: { brand: Brand; onSave(b: Brand): void; onClose(): void }) {
  const [b, setB] = useState(brand);
  const f = (k: keyof Brand) => (e: Event) => {
    const v = (e.target as HTMLInputElement).value;
    setB({ ...b, [k]: k === 'nextNumber' ? Math.max(1, parseInt(v) || 1) : v });
  };
  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <form class="sheet" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave(b); }}>
        <h2>Tu marca</h2>
        <p class="muted small">Aparece en todas las slides.</p>
        <label class="field"><span>Usuario</span><input id="set-handle" value={b.handle} onInput={f('handle')} /></label>
        <label class="field"><span>Nombre de la serie</span><input id="set-series" value={b.seriesName} onInput={f('seriesName')} /></label>
        <label class="field"><span>Siguiente Nº</span><input id="set-next" type="number" min={1} inputMode="numeric" value={b.nextNumber} onInput={f('nextNumber')} /></label>
        <label class="field"><span>País de la App Store</span>
          <select id="set-country" value={b.storeCountry} onChange={f('storeCountry')}>
            {[['mx', 'México'], ['us', 'Estados Unidos'], ['es', 'España'], ['ar', 'Argentina'], ['co', 'Colombia'], ['cl', 'Chile']].map(([v, l]) => <option value={v}>{l}</option>)}
          </select>
        </label>
        <div class="row end">
          <button type="button" class="btn ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>
    </div>
  );
}
