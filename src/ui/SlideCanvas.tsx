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
  onTap?: (p: { x: number; y: number }) => void;
}

export function SlideCanvas({ c, brand, index, assets, scale = 1, class: cls, onRender, onTap }: Props) {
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
  const tap = (e: MouseEvent) => {
    if (!onTap || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    onTap({ x: ((e.clientX - rect.left) / rect.width) * w, y: ((e.clientY - rect.top) / rect.height) * h });
  };
  return (
    <canvas
      ref={ref}
      class={cls}
      width={Math.round(w * scale)}
      height={Math.round(h * scale)}
      onClick={tap}
      aria-label={`Slide ${index + 1}`}
    />
  );
}
