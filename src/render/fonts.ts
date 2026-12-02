import '@fontsource/bricolage-grotesque/latin-500.css';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-600.css';
import '@fontsource/instrument-sans/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';

export const FONTS = {
  display: '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif',
  sans: '"Instrument Sans", "Helvetica Neue", Arial, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
};

const NEEDED = [
  `500 40px "Bricolage Grotesque"`, `800 40px "Bricolage Grotesque"`,
  `400 40px "Instrument Sans"`, `600 40px "Instrument Sans"`, `700 40px "Instrument Sans"`,
  `400 40px "IBM Plex Mono"`, `500 40px "IBM Plex Mono"`,
];

let ready: Promise<void> | null = null;
/** Espera a que todas las fuentes del render estén cargadas (si no, el canvas usa la de respaldo). */
export function ensureFonts(): Promise<void> {
  ready ??= Promise.all(NEEDED.map((f) => document.fonts.load(f, 'AaÑñ★0123'))).then(() => undefined);
  return ready;
}
