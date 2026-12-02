import { useEffect, useRef } from 'preact/hooks';
import { FORMAT_SIZE, type Brand, type Carousel } from '../model/defaults';
import { renderSlide, type Assets, type RenderResult } from '../render/render';
import { ensureFonts } from '../render/fonts';

interface Props {
  c: Carousel;
  brand: Brand;
  index: number;
  assets: Assets;
  /** 1 = tamaño real (vista previa); <1 para miniaturas */
  scale?: number;
  class?: string;
  onRender?: (r: RenderResult) => void;
  /** Eventos de puntero en coordenadas del lienzo; `unit` = unidades de lienzo por px de pantalla */
  onPointer?: (type: 'down' | 'move' | 'up', p: { x: number; y: number; unit: number }) => boolean | void;
}

export function SlideCanvas({ c, brand, index, assets, scale = 1, class: cls, onRender, onPointer }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { w, h } = FORMAT_SIZE[c.format];
  useEffect(() => {
    let alive = true;
    ensureFonts().then(() => {
      const cv = ref.current;
      if (!alive || !cv || !c.slides[index]) return;
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.scale(scale, scale);
      const r = renderSlide(ctx, c, brand, index, assets);
      onRender?.(r);
    });
    return () => { alive = false; };
  });
  const ptr = (type: 'down' | 'move' | 'up') => (e: PointerEvent) => {
    if (!onPointer || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const handled = onPointer(type, {
      x: ((e.clientX - rect.left) / rect.width) * w,
      y: ((e.clientY - rect.top) / rect.height) * h,
      unit: w / rect.width,
    });
    if (type === 'down' && handled) ref.current.setPointerCapture(e.pointerId);
    if (handled) e.preventDefault();
  };
  return (
    <canvas
      ref={ref}
      class={cls}
      width={Math.round(w * scale)}
      height={Math.round(h * scale)}
      onPointerDown={ptr('down')}
      onPointerMove={ptr('move')}
      onPointerUp={ptr('up')}
      onPointerCancel={ptr('up')}
      aria-label={`Slide ${index + 1}`}
    />
  );
}
