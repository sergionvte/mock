// Captura falsa de una app de planner, para pruebas y para el ejemplo del editor.
export function sampleScreenshot(w = 1179, h = 2556): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  const land = w > h;
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h);
  const f = (wt: number, s: number) => `${wt} ${s}px -apple-system, "Instrument Sans", sans-serif`;
  x.fillStyle = '#111'; x.font = f(600, 50); x.fillText('9:41', land ? 190 : 170, 130);
  x.fillStyle = '#8A8F98'; x.font = f(400, 44); x.fillText('Martes, 2 de diciembre', 80, 330);
  x.fillStyle = '#111'; x.font = f(800, 124); x.fillText('Hoy', 80, 460);
  const blocks: [number, number, string, string][] = [[780, 150, '#3B5BFF', 'Gym'], [960, 320, '#FF8A3D', 'Diseño: landing'], [1320, 150, '#2BB673', 'Comida con Ana'], [1500, 140, '#B05CFF', 'Leer 20 min'], [1680, 300, '#3B5BFF', 'Revisar correos']];
  ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].forEach((hh, i) => {
    const y = 760 + i * 180; if (y > h - 300) return;
    x.fillStyle = '#9AA0AA'; x.font = f(400, 36); x.fillText(hh, 80, y + 14);
    x.fillStyle = '#EEF0F3'; x.fillRect(230, y, w - 309, 3);
  });
  for (const [y, bh, col, t] of blocks) {
    if (y + bh > h - 260) continue;
    x.globalAlpha = 0.14; x.fillStyle = col; x.beginPath(); x.roundRect(250, y, w - 329, bh, 34); x.fill();
    x.globalAlpha = 1; x.beginPath(); x.roundRect(250, y, 14, bh, 7); x.fill();
    x.fillStyle = '#111'; x.font = f(600, 46); x.fillText(t, 300, y + 70);
  }
  x.fillStyle = '#3B5BFF'; x.beginPath(); x.arc(w - 159, h - 366, 82, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath();
  x.moveTo(w - 159, h - 406); x.lineTo(w - 159, h - 326); x.moveTo(w - 199, h - 366); x.lineTo(w - 119, h - 366); x.stroke();
  x.fillStyle = '#F7F8FA'; x.fillRect(0, h - 226, w, 226);
  x.fillStyle = '#111'; x.beginPath(); x.roundRect(w / 2 - 200, h - 48, 400, 14, 7); x.fill();
  return c;
}

export function sampleIcon(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#4E6BFF'); g.addColorStop(1, '#2C45E0');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#fff';
  x.beginPath(); x.roundRect(120, 130, 272, 260, 40); x.fill();
  x.fillStyle = '#3B5BFF'; x.fillRect(120, 200, 272, 22);
  x.beginPath(); x.roundRect(170, 260, 90, 60, 12); x.fill();
  return c;
}

export const canvasToBlob = (c: HTMLCanvasElement): Promise<Blob> =>
  new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));
