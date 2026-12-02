import type { Format, Template } from '../model/types';

export type Rect = { x: number; y: number; w: number; h: number };
export type Kind = 'cover' | 'detail';
export type Layout = Record<string, Rect>;

const M = 76; // margen ≈7% de 1080
const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

/**
 * Cajas en px del lienzo (1080 de ancho). `phone` solo usa x, y y w: la altura sale del aspecto del teléfono.
 * Campo: kicker/num, handle, icon, title, body, badges, phone.
 * Ficha: header, rule1, icon, title, data, rule2 / badges, phone, notes.
 */
const LAYOUTS: Record<Template, Record<Format, Record<Kind, Layout>>> = {
  campo: {
    '9:16': {
      cover: { kicker: r(M, 66, 560, 44), handle: r(636, 66, 368, 44), icon: r(M, 150, 140, 140), title: r(M, 320, 928, 250), body: r(M, 590, 860, 110), badges: r(M, 716, 928, 56), phone: r(140, 800, 800, 0) },
      detail: { num: r(M, 66, 300, 44), handle: r(636, 66, 368, 44), title: r(M, 140, 928, 300), body: r(M, 452, 928, 120), badges: r(M, 584, 928, 56), phone: r(160, 660, 760, 0) },
    },
    '3:4': {
      cover: { kicker: r(M, 56, 560, 40), handle: r(636, 56, 368, 40), icon: r(M, 124, 110, 110), title: r(M, 256, 928, 190), body: r(M, 456, 860, 86), badges: r(M, 552, 928, 50), phone: r(230, 620, 620, 0) },
      detail: { num: r(M, 56, 300, 40), handle: r(636, 56, 368, 40), title: r(M, 120, 928, 220), body: r(M, 350, 928, 90), badges: r(M, 450, 928, 50), phone: r(240, 520, 600, 0) },
    },
    '4:5': {
      cover: { kicker: r(M, 60, 440, 40), handle: r(560, 60, 444, 40), icon: r(M, 150, 120, 120), title: r(M, 300, 460, 330), body: r(M, 650, 460, 200), badges: r(M, 870, 460, 56), phone: r(570, 230, 470, 0) },
      detail: { num: r(M, 60, 300, 40), handle: r(560, 60, 444, 40), title: r(M, 150, 460, 480), body: r(M, 650, 460, 200), badges: r(M, 870, 460, 56), phone: r(570, 150, 470, 0) },
    },
    '1:1': {
      cover: { kicker: r(M, 56, 440, 40), handle: r(560, 56, 444, 40), icon: r(M, 130, 100, 100), title: r(M, 256, 460, 250), body: r(M, 520, 460, 170), badges: r(M, 710, 460, 52), phone: r(600, 140, 410, 0) },
      detail: { num: r(M, 56, 300, 40), handle: r(560, 56, 444, 40), title: r(M, 130, 460, 400), body: r(M, 550, 460, 170), badges: r(M, 740, 460, 52), phone: r(610, 120, 390, 0) },
    },
  },
  ficha: {
    '9:16': {
      cover: { header: r(M, 60, 928, 40), rule1: r(M, 120, 928, 3), icon: r(M, 170, 130, 130), title: r(236, 170, 768, 130), data: r(M, 350, 928, 260), rule2: r(M, 650, 928, 3), phone: r(240, 700, 600, 0) },
      detail: { header: r(M, 60, 928, 40), rule1: r(M, 120, 928, 3), title: r(M, 160, 928, 200), badges: r(M, 372, 928, 50), phone: r(70, 440, 540, 0), notes: r(650, 440, 354, 1094) },
    },
    '3:4': {
      cover: { header: r(M, 50, 928, 36), rule1: r(M, 104, 928, 3), icon: r(M, 140, 110, 110), title: r(216, 140, 788, 110), data: r(M, 280, 928, 210), rule2: r(M, 520, 928, 3), phone: r(290, 560, 500, 0) },
      detail: { header: r(M, 50, 928, 36), rule1: r(M, 104, 928, 3), title: r(M, 130, 928, 150), badges: r(M, 290, 928, 46), phone: r(70, 350, 450, 0), notes: r(560, 350, 444, 911) },
    },
    '4:5': {
      cover: { header: r(M, 56, 928, 36), rule1: r(M, 110, 928, 3), icon: r(M, 150, 110, 110), title: r(216, 150, 788, 110), data: r(M, 300, 440, 420), phone: r(570, 300, 440, 0) },
      detail: { header: r(M, 56, 928, 36), rule1: r(M, 110, 928, 3), title: r(M, 140, 928, 130), badges: r(M, 280, 928, 46), phone: r(70, 340, 400, 0), notes: r(510, 340, 494, 810) },
    },
    '1:1': {
      cover: { header: r(M, 50, 928, 36), rule1: r(M, 104, 928, 3), icon: r(M, 136, 100, 100), title: r(206, 136, 798, 100), data: r(M, 276, 440, 360), phone: r(600, 276, 360, 0) },
      detail: { header: r(M, 50, 928, 36), rule1: r(M, 104, 928, 3), title: r(M, 124, 928, 100), badges: r(M, 232, 928, 40), phone: r(70, 284, 300, 0), notes: r(410, 284, 594, 607) },
    },
  },
};

export function layoutFor(t: Template, f: Format, kind: Kind): Layout {
  return LAYOUTS[t][f][kind];
}

export const MARGIN = M;
