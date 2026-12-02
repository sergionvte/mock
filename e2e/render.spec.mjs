export async function plantillas({ page, base }) {
  await page.goto(base + 'e2e.html');
  await page.waitForFunction(() => window.e2eReady);
  await page.evaluate(() => window.e2e.renderAll());
  const n = await page.locator('canvas').count();
  if (n !== 24) throw new Error(`se esperaban 24 slides, hay ${n}`);
  await page.locator('#out').screenshot({ path: 'e2e/__shots__/plantillas.png' });
}

export async function fichaConDatosVariables({ page, base }) {
  await page.goto(base + 'e2e.html');
  await page.waitForFunction(() => window.e2eReady);
  const overflow = await page.evaluate(() => window.e2e.renderFichaVariants());
  if (overflow.length) throw new Error('texto que no cabe: ' + overflow.join(' | '));
  await page.locator('#out').screenshot({ path: 'e2e/__shots__/ficha-datos.png' });
}
