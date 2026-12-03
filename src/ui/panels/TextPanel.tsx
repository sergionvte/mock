import { useRef } from 'preact/hooks';
import { MAX_ANNOTATIONS, type Badge, type Carousel, type Slide } from '../../model/defaults';
import { putBlob } from '../../storage/db';
import { canCenterPhone } from '../../render/fichaData';
import type { Placing } from '../Editor';
import { IconImage, IconTrash } from '../icons';

interface Props { c: Carousel; slide: Slide; index: number; setSlide(p: Partial<Slide>): void; placing: Placing; setPlacing(p: Placing): void }

export function TextPanel({ c, slide, index, setSlide, placing, setPlacing }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cover = index === 0;
  const has = (k: Badge['kind']) => slide.badges.some((b) => b.kind === k);
  const toggle = (k: 'rating' | 'price') =>
    setSlide({ badges: has(k) ? slide.badges.filter((b) => b.kind !== k) : [...slide.badges, { kind: k }] });
  const marks = slide.badges.filter((b) => b.kind === 'arrow' || b.kind === 'circle');

  return (
    <div class="stack">
      {cover ? (
        <label class="field">
          <span>Frase de portada</span>
          <textarea id="f-cover" rows={2} placeholder="Ej. El planner que por fin uso todos los días." value={slide.title}
            onInput={(e) => setSlide({ title: (e.target as HTMLTextAreaElement).value })} />
          <small class="muted">El nombre de la app sale en grande arriba.</small>
        </label>
      ) : (
        <>
          <label class="field">
            <span>Título</span>
            <textarea id="f-title" rows={2} placeholder="Lo que más te gusta de esta pantalla" value={slide.title}
              onInput={(e) => setSlide({ title: (e.target as HTMLTextAreaElement).value })} />
          </label>
          <label class="field">
            <span>Texto (opcional)</span>
            <textarea id="f-body" rows={2} value={slide.body}
              onInput={(e) => setSlide({ body: (e.target as HTMLTextAreaElement).value })} />
          </label>
        </>
      )}

      <div class="field">
        <span>Captura</span>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = (e.target as HTMLInputElement).files?.[0];
          if (f) setSlide({ screenshotId: await putBlob(f) });
          (e.target as HTMLInputElement).value = '';
        }} />
        <button class="btn" onClick={() => fileRef.current?.click()}><IconImage size={18} /> {slide.screenshotId ? 'Cambiar captura' : 'Subir captura'}</button>
      </div>

      {c.template === 'ficha' && !cover && (
        <div class="field">
          <span>Teléfono</span>
          <div class="seg">
            <button class={'seg-btn' + (!slide.centerPhone || !canCenterPhone(slide) ? ' on' : '')} aria-pressed={!slide.centerPhone || !canCenterPhone(slide)}
              onClick={() => setSlide({ centerPhone: false })}><strong>A la izquierda</strong></button>
            <button class={'seg-btn' + (slide.centerPhone && canCenterPhone(slide) ? ' on' : '')} aria-pressed={!!slide.centerPhone && canCenterPhone(slide)}
              disabled={!canCenterPhone(slide)} onClick={() => setSlide({ centerPhone: true })}><strong>Centrado</strong></button>
          </div>
          {!canCenterPhone(slide) && <small class="muted">Para centrarlo, quita las anotaciones de esta slide: van a un costado del teléfono.</small>}
        </div>
      )}

      {!cover && (
        <div class="field">
          <span>Anotaciones <em class="muted">· plantilla Ficha</em></span>
          {slide.annotations.map((a, k) => (
            <div class="row" key={k}>
              <span class="num">{String(k + 1).padStart(2, '0')}</span>
              <input id={`f-ann-${k}`} value={a.label} placeholder="Qué señala" onInput={(e) =>
                setSlide({ annotations: slide.annotations.map((x, j) => (j === k ? { ...x, label: (e.target as HTMLInputElement).value } : x)) })} />
              <button class="btn ghost icon" aria-label="Quitar anotación" onClick={() => setSlide({ annotations: slide.annotations.filter((_, j) => j !== k) })}><IconTrash size={16} /></button>
            </div>
          ))}
          {slide.annotations.length < MAX_ANNOTATIONS && (
            <button class={'btn' + (placing === 'annotation' ? ' active' : '')} onClick={() => setPlacing(placing === 'annotation' ? null : 'annotation')}>
              + Anotación (toca la captura)
            </button>
          )}
          {slide.annotations.length > 0 && <small class="muted">Para moverlas, arrástralas en la vista previa.</small>}
        </div>
      )}

      <div class="field">
        <span>Elementos</span>
        <div class="chips">
          <button class={'chip' + (has('rating') ? ' on' : '')} disabled={c.app.rating === undefined} onClick={() => toggle('rating')}>★ Valoración</button>
          <button class={'chip' + (has('price') ? ' on' : '')} disabled={!c.app.price} onClick={() => toggle('price')}>Precio</button>
          <button class={'chip' + (placing === 'arrow' ? ' on' : '')} onClick={() => setPlacing(placing === 'arrow' ? null : 'arrow')}>↙ Flecha</button>
          <button class={'chip' + (placing === 'circle' ? ' on' : '')} onClick={() => setPlacing(placing === 'circle' ? null : 'circle')}>◯ Círculo</button>
        </div>
        {c.template === 'ficha' && index === 0 && (has('rating') || has('price')) && <small class="muted">En la portada de Ficha estas etiquetas no se dibujan: valoración y precio se eligen en Estilo → Datos en la ficha.</small>}
        {(c.app.rating === undefined || !c.app.price) && <small class="muted">Valoración y precio se activan cuando la app tiene esos datos (pestaña App).</small>}
        {marks.length > 0 && (
          <div class="marks">
            {slide.badges.map((b, k) => (b.kind === 'arrow' || b.kind === 'circle') && (
              <div class="row" key={k}>
                <span class="num" aria-hidden="true">{b.kind === 'arrow' ? '↙' : '◯'}</span>
                <input id={`f-mark-${k}`} value={b.label ?? ''} placeholder={b.kind === 'arrow' ? 'Texto de la flecha (opcional)' : 'Texto del círculo (opcional)'}
                  onInput={(e) => setSlide({ badges: slide.badges.map((x, j) => (j === k && (x.kind === 'arrow' || x.kind === 'circle') ? { ...x, label: (e.target as HTMLInputElement).value } : x)) })} />
                <button class="btn ghost icon" aria-label={b.kind === 'arrow' ? 'Quitar flecha' : 'Quitar círculo'} onClick={() => setSlide({ badges: slide.badges.filter((_, j) => j !== k) })}><IconTrash size={16} /></button>
              </div>
            ))}
            <small class="muted">Para moverlos, arrástralos en la vista previa.</small>
          </div>
        )}
      </div>
    </div>
  );
}
