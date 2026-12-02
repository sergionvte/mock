import type { Carousel, Format, FrameColor, Template } from '../../model/defaults';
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

export function StylePanel({ c, set, iconColor }: { c: Carousel; set(p: Partial<Carousel>): void; iconColor: string | null }) {
  const auto = campoTheme(iconColor).bg;
  return (
    <div class="stack">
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
        <small class="muted">Ficha usa fondo neutro; el color del ícono tiñe los puntos de las anotaciones.</small>
      )}
    </div>
  );
}
