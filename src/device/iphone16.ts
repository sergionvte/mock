import type { FrameColor } from '../model/types';

/**
 * Geometría del iPhone 16 (modelo base) en px de pantalla a 460 ppi.
 * Pantalla, esquinas y Dynamic Island medidos del blueprint de ShareShot
 * (el blueprint no se versiona; solo estas medidas).
 */

// Perfil de la esquina superior izquierda: para la fila y (0..165) de la pantalla,
// x donde empieza la zona visible. Medido fila por fila y limpiado del rayado.
const CORNER_PROFILE = [
  166, 158, 149, 141, 136, 130, 126, 122, 116, 114, 111, 108, 105, 102, 100, 97, 95, 92, 90, 88, 86, 84, 82, 81, 79, 77,
  75, 74, 72, 71, 69, 68, 66, 65, 64, 62, 61, 60, 58, 57, 56, 55, 54, 53, 52, 51, 50, 48, 47, 47, 46, 45, 44, 43, 42, 41,
  40, 39, 38, 38, 37, 36, 35, 35, 34, 33, 32, 32, 31, 30, 30, 29, 28, 28, 27, 26, 26, 25, 25, 24, 24, 23, 22, 22, 21, 21,
  20, 20, 19, 19, 18, 18, 17, 17, 17, 16, 16, 15, 15, 15, 14, 14, 13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10, 10, 9, 9,
  8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2,
  2, 2, 1, 1, 1, 1, 1, 1, 1, 1,
];

const BEZEL = 58.5; // pantalla → borde exterior del cuerpo
const BAND = 14; // aluminio visible desde el frente
const BTN = 12; // espacio lateral para botones que sobresalen

export const IPHONE16 = {
  screen: { w: 1179, h: 2556 },
  island: { x: 403, y: 34, w: 373, h: 110 },
  bezel: BEZEL,
  band: BAND,
  // Botones en coordenadas del cuerpo (y desde el borde superior del cuerpo)
  buttons: {
    left: [
      { y: 560, h: 100 }, // Action button
      { y: 860, h: 220 }, // volumen +
      { y: 1140, h: 220 }, // volumen −
    ],
    right: [{ y: 880, h: 360 }], // lateral
    cameraControl: { y: 1760, h: 280 },
  },
  finishes: {
    black: { a: '#2B2D30', b: '#4A4D52', btn: '#3A3C40' },
    white: { a: '#CFCFCA', b: '#F4F4F0', btn: '#E0E0DB' },
    pink: { a: '#E39DC4', b: '#F7CDE4', btn: '#ECB2D2' },
    teal: { a: '#8DBAB7', b: '#C5E2DF', btn: '#A6CDCA' },
    ultramarine: { a: '#7A8EE8', b: '#AFBDF8', btn: '#91A3EF' },
  } satisfies Record<FrameColor, { a: string; b: string; btn: string }>,
} as const;

const BODY = { w: IPHONE16.screen.w + 2 * BEZEL, h: IPHONE16.screen.h + 2 * BEZEL }; // 1296 × 2673
export const PHONE_BOX = { w: BODY.w + 2 * BTN, h: BODY.h }; // 1320 × 2673
/** Origen de la pantalla dentro de PHONE_BOX */
export const SCREEN_ORIGIN = { x: BTN + BEZEL, y: BEZEL };

type Pt = [number, number];

/** Polilínea de la esquina superior izquierda, de (N,0) a (0,N), desplazada `offset` hacia afuera. */
export function cornerPoints(offset = 0): Pt[] {
  const v = CORNER_PROFILE;
  const n = v.length;
  let d = 0;
  while (d < n && v[d] > d) d++;
  const raw: Pt[] = [[n, 0]];
  for (let t = n - 1; t >= d; t--) raw.push([t + 0.5, v[t]]);
  for (let y = d; y < n; y++) raw.push([v[y], y + 0.5]);
  raw.push([0, n]);
  if (!offset) return raw;
  return raw.map((p, i) => {
    const k = 12; // ventana amplia: el perfil viene en pasos de 1 px
    const a = raw[Math.max(0, i - k)], b = raw[Math.min(raw.length - 1, i + k)];
    const tx = b[0] - a[0], ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    return [p[0] + (-ty / len) * offset, p[1] + (tx / len) * offset];
  });
}

/** Path SVG (coordenadas de pantalla) de la pantalla expandida `offset` px, con esquinas concéntricas. */
export function framePathD(offset = 0): string {
  const { w, h } = IPHONE16.screen;
  const tl = cornerPoints(offset);
  const rev = [...tl].reverse();
  const f = (n: number) => +n.toFixed(2);
  const pts: Pt[] = [
    ...rev,
    ...tl.map(([x, y]): Pt => [w - x, y]),
    ...rev.map(([x, y]): Pt => [w - x, h - y]),
    ...tl.map(([x, y]): Pt => [x, h - y]),
  ];
  return 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}

export const screenPathD = (): string => framePathD(0);

export interface ScreenFit { sx: number; sy: number; sw: number; sh: number; landscape: boolean; exact: boolean }

/** Recorte de la imagen fuente para llenar la pantalla (cover). */
export function fitScreenshot(imgW: number, imgH: number): ScreenFit {
  const landscape = imgW > imgH;
  const tw = landscape ? IPHONE16.screen.h : IPHONE16.screen.w;
  const th = landscape ? IPHONE16.screen.w : IPHONE16.screen.h;
  const exact = imgW === tw && imgH === th;
  const ta = tw / th;
  if (imgW / imgH > ta) {
    const sw = imgH * ta;
    return { sx: (imgW - sw) / 2, sy: 0, sw, sh: imgH, landscape, exact };
  }
  const sh = imgW / ta;
  return { sx: 0, sy: (imgH - sh) / 2, sw: imgW, sh, landscape, exact };
}
