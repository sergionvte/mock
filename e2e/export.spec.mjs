export async function exportaPNG({ page, base }) {
  await page.goto(base + 'e2e.html');
  await page.waitForFunction(() => window.e2eReady);
  const r = await page.evaluate(() => window.e2e.exportOne());
  if (r.type !== 'image/png') throw new Error('tipo ' + r.type);
  if (r.w !== 1080 || r.h !== 1920) throw new Error(`tamaño ${r.w}×${r.h}`);
  if (r.name !== '014-tiempo-01.png') throw new Error('nombre ' + r.name);
}
