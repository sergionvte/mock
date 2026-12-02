export type Format = '9:16' | '4:5' | '3:4' | '1:1';
export type Template = 'campo' | 'ficha';
export type FrameColor = 'black' | 'white' | 'pink' | 'teal' | 'ultramarine';

export interface Brand {
  handle: string;
  seriesName: string;
  nextNumber: number;
  storeCountry: string;
}

export interface AppInfo {
  name: string;
  developer?: string;
  iconId?: string;
  category?: string;
  price?: string;
  rating?: number;
  ratingCount?: number;
  minIOS?: string;
  storeId?: number;
  source: 'appstore' | 'manual';
}

export interface Annotation { x: number; y: number; label: string }
export type Badge = { kind: 'rating' | 'price' } | Mark;
export interface Mark { kind: 'arrow' | 'circle'; x: number; y: number; label?: string }

export interface Slide {
  id: string;
  screenshotId?: string;
  title?: string;
  body?: string;
  annotations: Annotation[];
  badges: Badge[];
}

export interface Carousel {
  id: string;
  number: number;
  template: Template;
  format: Format;
  frameColor: FrameColor;
  background: { mode: 'auto' | 'manual'; color: string };
  app: AppInfo;
  slides: Slide[];
  createdAt: number;
  updatedAt: number;
}

export const MAX_SLIDES = 5;
export const MAX_ANNOTATIONS = 3;
