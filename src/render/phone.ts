import type { FrameColor } from '../model/types';
import { IPHONE16, PHONE_BOX, framePathD, fitScreenshot } from '../device/iphone16';

export type ImgLike = CanvasImageSource & { width: number; height: number };

export interface PhoneOpts {
  /** Esquina superior izquierda de la caja del teléfono, en unidades del lienzo */
  x: number;
  y: number;
  /** Ancho de la caja (incluye botones). En horizontal, la caja es apaisada. */
  width: number;
  finish: FrameColor;
  screenshot?: ImgLike;
  /** Forzar orientación cuando no hay captura */
  landscape?: boolean;
  shadow?: { color: string; blur: number; offsetY: number };
}

export interface PhonePlacement {
  /** coordenadas de la captura (px de pantalla 1179×2556 o 2556×1179) → lienzo */
  toCanvas(p: { x: number; y: number }): { x: number; y: number };
  /** lienzo → coordenadas de la captura */
  toScreen(p: { x: number; y: number }): { x: number; y: number };
  landscape: boolean;
  exact: boolean;
  box: { x: number; y: number; w: number; h: number };
}

/** Alto de la caja del teléfono para un ancho dado */
export function phoneHeight(width: number, landscape = false): number {
  return landscape ? (width * PHONE_BOX.w) / PHONE_BOX.h : (width * PHONE_BOX.h) / PHONE_BOX.w;
}

let paths: { body: Path2D; glass: Path2D; screen: Path2D } | null = null;
function getPaths() {
  if (!paths) {
    paths = {
      body: new Path2D(framePathD(IPHONE16.bezel)),
      glass: new Path2D(framePathD(IPHONE16.bezel - IPHONE16.band)),
      screen: new Path2D(framePathD(0)),
    };
  }
  return paths;
}

export function drawPhone(ctx: CanvasRenderingContext2D, o: PhoneOpts): PhonePlacement {
  const fit = o.screenshot ? fitScreenshot(o.screenshot.width, o.screenshot.height) : null;
  const landscape = fit ? fit.landscape : !!o.landscape;
  const { w: SW, h: SH } = IPHONE16.screen;
  const B = IPHONE16.bezel;
  const f = IPHONE16.finishes[o.finish];
  const P = getPaths();
  const boxW = o.width;
  const boxH = phoneHeight(o.width, landscape);
  const scale = landscape ? boxW / PHONE_BOX.h : boxW / PHONE_BOX.w;

  const base = ctx.getTransform();
  ctx.save();
  // centro de la caja → sistema de pantalla (origen arriba-izquierda de la pantalla, sin rotar)
  ctx.translate(o.x + boxW / 2, o.y + boxH / 2);
  if (landscape) ctx.rotate(-Math.PI / 2);
  ctx.scale(scale, scale);
  ctx.translate(-SW / 2, -SH / 2);

  // botones
  ctx.fillStyle = f.btn;
  for (const b of IPHONE16.buttons.left) roundRect(ctx, -B - 10, b.y - B, 14, b.h, 5);
  for (const b of IPHONE16.buttons.right) roundRect(ctx, SW + B - 4, b.y - B, 14, b.h, 5);
  ctx.globalAlpha = 0.8;
  const cc = IPHONE16.buttons.cameraControl;
  roundRect(ctx, SW + B - 4, cc.y - B, 10, cc.h, 4);
  ctx.globalAlpha = 1;

  // cuerpo de aluminio
  const g = ctx.createLinearGradient(-B, 0, SW + B, 0);
  g.addColorStop(0, f.a);
  g.addColorStop(0.05, f.b);
  g.addColorStop(0.95, f.b);
  g.addColorStop(1, f.a);
  ctx.save();
  if (o.shadow) {
    // shadowBlur/shadowOffset van en px del lienzo (no les afecta la transformación)
    ctx.shadowColor = o.shadow.color;
    ctx.shadowBlur = o.shadow.blur;
    ctx.shadowOffsetY = o.shadow.offsetY;
  }
  ctx.fillStyle = g;
  ctx.fill(P.body);
  ctx.restore();

  // cristal negro alrededor de la pantalla
  ctx.fillStyle = '#0A0A0B';
  ctx.fill(P.glass);

  // pantalla
  ctx.save();
  ctx.clip(P.screen);
  ctx.fillStyle = '#16171A';
  ctx.fillRect(0, 0, SW, SH);
  let imgM: DOMMatrix;
  if (landscape) {
    ctx.translate(SW, 0);
    ctx.rotate(Math.PI / 2);
    imgM = ctx.getTransform();
    if (o.screenshot && fit) ctx.drawImage(o.screenshot, fit.sx, fit.sy, fit.sw, fit.sh, 0, 0, SH, SW);
  } else {
    imgM = ctx.getTransform();
    if (o.screenshot && fit) ctx.drawImage(o.screenshot, fit.sx, fit.sy, fit.sw, fit.sh, 0, 0, SW, SH);
  }
  ctx.restore();

  // Dynamic Island
  const isl = IPHONE16.island;
  ctx.fillStyle = '#000';
  roundRect(ctx, isl.x, isl.y, isl.w, isl.h, isl.h / 2);

  // filo de luz
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.stroke(P.body);
  ctx.restore();

  const m = base.inverse().multiply(imgM);
  const inv = m.inverse();
  return {
    toCanvas: (p) => {
      const r = m.transformPoint(new DOMPoint(p.x, p.y));
      return { x: r.x, y: r.y };
    },
    toScreen: (p) => {
      const r = inv.transformPoint(new DOMPoint(p.x, p.y));
      return { x: r.x, y: r.y };
    },
    landscape,
    exact: fit ? fit.exact : true,
    box: { x: o.x, y: o.y, w: boxW, h: boxH },
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
