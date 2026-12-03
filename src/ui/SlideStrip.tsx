import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Slide } from '../model/defaults';

interface Props {
  slides: Slide[];
  selected: number;
  onSelect(k: number): void;
  /** mover la slide `from` a la posición `to` */
  onMove(from: number, to: number): void;
  thumb(k: number): ComponentChildren;
  children?: ComponentChildren; // botón "Agregar", input oculto
}

interface Drag {
  pointerId: number;
  el: HTMLElement;
  cur: number;
  x: number;
  y: number;
  touch: boolean;
  active: boolean;
  timer?: number;
}

const LONG_PRESS = 350; // ms para empezar a arrastrar en pantallas táctiles
const SLOP = 8; // px de movimiento que cancelan la pulsación larga (es scroll)

/** Tira de miniaturas: tocar selecciona; arrastrar (mouse) o mantener y arrastrar (táctil) reordena. */
export function SlideStrip({ slides, selected, onSelect, onMove, thumb, children }: Props) {
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const stripRef = useRef<HTMLElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const [dragging, setDragging] = useState<number | null>(null);

  // En iOS, una vez activo el arrastre, impedir que la tira haga scroll
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const block = (e: TouchEvent) => { if (drag.current?.active) e.preventDefault(); };
    el.addEventListener('touchmove', block, { passive: false });
    return () => el.removeEventListener('touchmove', block);
  }, []);

  const activate = (d: Drag) => {
    d.active = true;
    try { d.el.setPointerCapture(d.pointerId); } catch { /* el puntero ya no existe */ }
    navigator.vibrate?.(10);
    setDragging(d.cur);
  };

  const end = () => {
    const d = drag.current;
    if (!d) return;
    clearTimeout(d.timer);
    if (d.active) { suppressClick.current = true; onSelect(d.cur); }
    drag.current = null;
    setDragging(null);
  };

  const down = (k: number) => (e: PointerEvent) => {
    const d: Drag = { pointerId: e.pointerId, el: e.currentTarget as HTMLElement, cur: k, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', active: false };
    if (d.touch) d.timer = window.setTimeout(() => drag.current === d && activate(d), LONG_PRESS);
    drag.current = d;
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
    if (!d.active) {
      if (d.touch) { if (dist > SLOP) { clearTimeout(d.timer); drag.current = null; } return; }
      if (dist < 6) return;
      activate(d);
    }
    e.preventDefault();
    // la miniatura cuyo centro quede más cerca del dedo
    let target = d.cur, best = Infinity;
    thumbs.current.forEach((t, k) => {
      if (!t || k >= slides.length) return;
      const r = t.getBoundingClientRect();
      const dd = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (dd < best) { best = dd; target = k; }
    });
    if (target !== d.cur) {
      onMove(d.cur, target);
      d.cur = target;
      setDragging(target);
    }
  };

  return (
    <aside class="strip" aria-label="Slides" ref={stripRef} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      {slides.map((s, k) => (
        <button
          key={s.id}
          ref={(el) => { thumbs.current[k] = el; }}
          class={'thumb' + (k === selected ? ' on' : '') + (k === dragging ? ' dragging' : '')}
          onPointerDown={down(k)}
          onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } onSelect(k); }}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={`Slide ${k + 1}`}
          title="Arrastra para reordenar"
        >
          {thumb(k)}
          <span class="thumb-n">{k === 0 ? 'Portada' : k + 1}</span>
        </button>
      ))}
      {children}
    </aside>
  );
}
