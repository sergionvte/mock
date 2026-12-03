import { DEFAULT_FICHA_FIELDS, FICHA_FIELDS, applyNumber, numberTakenBy, type Brand, type Carousel, type FichaField, type Format, type FrameColor, type Template } from '../../model/defaults';
import { FICHA_LABELS, fichaValue } from '../../render/fichaData';
import { IPHONE16 } from '../../device/iphone16';
import { campoTheme } from '../../render/color';

const FORMATS: [Format, string, string][] = [
  ['9:16', '9:16', 'Stories, Reels, TikTok'],
  ['4:5', '4:5', 'Post de Instagram'],
  ['3:4', '3:4', 'Grid de Instagram'],
  ['1:1', '1:1', 'Cuadrado'],
];
const FRAMES: [FrameColor, string][] = [['black', 'Negro'], ['white', 'Blanco'], ['pink', 'Rosa'], ['teal', 'Verde azulado'], ['ultramarine', 'Ultramar']];
const SWATCHES = ['#DCE2FF', '#FFE3D6', '#DDF3E4', '#FBE7F3', '#FFF1C7', '#E6E8EC', '#111418'];

export function StylePanel({ c, brand, list, set, onBrand, iconColor, onSettings }: { c: Carousel; brand: Brand; list: Carousel[]; set(p: Partial<Carousel>): void; onBrand(b: Brand): void; iconColor: string | null; onSettings(): void }) {
  const taken = numberTakenBy(list, c.id, c.number);
  const auto = campoTheme(iconColor).bg;
  return (
    <div class="stack">
      <div class="field">
        <span>Tu marca</span>
        <div class="brand-row">
          <div class="brand-text">
            <strong>{brand.handle}</strong>
            <small class="muted">{brand.seriesName}</small>
          </div>
          <button class="btn small" onClick={onSettings} aria-label="Editar marca">Editar</button>
        </div>
        <small class="muted">Se aplica a todos tus carruseles.</small>
      </div>
      <label class="field">
        <span>Nº de esta publicación</span>
        <input id="f-number" type="number" inputMode="numeric" min={1} value={c.number}
          onChange={(e) => {
            const n = parseInt((e.target as HTMLInputElement).value, 10);
            if (!Number.isFinite(n) || n < 1) { (e.target as HTMLInputElement).value = String(c.number); return; }
            set({ number: n });
            onBrand(applyNumber(brand, n));
          }} />
        {taken ? (
          <small class="warn">El Nº {String(c.number).padStart(3, '0')} ya lo usa «{taken.app.name || 'otro carrusel'}».</small>
        ) : (
          <small class="muted">El siguiente carrusel nuevo será el Nº {String(Math.max(brand.nextNumber, c.number + 1)).padStart(3, '0')}.</small>
        )}
      </label>
      <div class="field">
        <span>Plantilla</span>
        <div class="seg">
          {(['campo', 'ficha'] as Template[]).map((t) => (
            <button class={'seg-btn' + (c.template === t ? ' on' : '')} onClick={() => set({ template: t })}>
              <strong>{t === 'campo' ? 'Campo' : 'Ficha'}</strong>
              <small>{t === 'campo' ? 'Color de la app, letra grande' : 'Catálogo con datos y notas'}</small>
            </button>
          ))}
        </div>
      </div>
      <div class="field">
        <span>Formato</span>
        <div class="seg four">
          {FORMATS.map(([f, label, hint]) => (
            <button class={'seg-btn' + (c.format === f ? ' on' : '')} onClick={() => set({ format: f })}>
              <i class="ratio" style={{ aspectRatio: f.replace(':', '/') }} />
              <strong>{label}</strong>
              <small>{hint}</small>
            </button>
          ))}
        </div>
      </div>
      <div class="field">
        <span>Color del iPhone</span>
        <div class="swatches">
          {FRAMES.map(([k, label]) => (
            <button class={'swatch' + (c.frameColor === k ? ' on' : '')} title={label} aria-label={label} onClick={() => set({ frameColor: k })}
              style={{ background: `linear-gradient(135deg, ${IPHONE16.finishes[k].b}, ${IPHONE16.finishes[k].a})` }} />
          ))}
        </div>
      </div>
      {c.template === 'campo' ? (
        <div class="field">
          <span>Fondo</span>
          <div class="swatches">
            <button class={'swatch auto' + (c.background.mode === 'auto' ? ' on' : '')} onClick={() => set({ background: { ...c.background, mode: 'auto' } })}
              style={{ background: auto }} title="Automático (del ícono)">Auto</button>
            {SWATCHES.map((s) => (
              <button class={'swatch' + (c.background.mode === 'manual' && c.background.color.toUpperCase() === s ? ' on' : '')} style={{ background: s }}
                aria-label={s} onClick={() => set({ background: { mode: 'manual', color: s } })} />
            ))}
            <label class="swatch picker" title="Otro color">
              <input id="f-bg" type="color" value={c.background.mode === 'manual' ? c.background.color : auto}
                onInput={(e) => set({ background: { mode: 'manual', color: (e.target as HTMLInputElement).value } })} />
            </label>
          </div>
          <small class="muted">Auto toma el color del ícono de la app.</small>
        </div>
      ) : (
        <>
          <div class="field">
            <span>Datos en la ficha</span>
            <div class="chips">
              {FICHA_FIELDS.map((f) => {
                const on = (c.fichaFields ?? DEFAULT_FICHA_FIELDS).includes(f);
                const has = !!fichaValue(c.app, f);
                return (
                  <button class={'chip' + (on ? ' on' : '') + (has ? '' : ' empty')} aria-pressed={on} title={has ? '' : 'Sin dato: llénalo en la pestaña App'}
                    onClick={() => {
                      const cur = new Set<FichaField>(c.fichaFields ?? DEFAULT_FICHA_FIELDS);
                      if (on) cur.delete(f); else cur.add(f);
                      set({ fichaFields: FICHA_FIELDS.filter((x) => cur.has(x)) });
                    }}>
                    {f === 'minIOS' ? 'Requiere iOS' : FICHA_LABELS[f]}
                  </button>
                );
              })}
            </div>
            <small class="muted">Se ven en la portada. Los que no tienen dato no aparecen aunque estén prendidos; llénalos en la pestaña App.</small>
          </div>
          <small class="muted">Ficha usa fondo neutro; el color del ícono tiñe los puntos de las anotaciones.</small>
        </>
      )}
    </div>
  );
}
