export async function perfilDeEsquina({ page, base }) {
  await page.goto(base + 'e2e.html');
  await page.waitForFunction(() => window.e2eReady);
  const target = { 0: 166, 1: 157, 2: 148, 5: 130, 10: 111 };
  const got = await page.evaluate((rows) => window.e2e.cornerProfile(rows), Object.keys(target).map(Number));
  for (const [row, x] of Object.entries(target)) {
    if (Math.abs(got[row] - x) > 3) throw new Error(`fila ${row}: ${got[row]} (esperado ${x}±3) → ${JSON.stringify(got)}`);
  }
}

export async function telefonos({ page, base }) {
  await page.goto(base + 'e2e.html');
  await page.waitForFunction(() => window.e2eReady);
  await page.evaluate(() => window.e2e.phones());
  await page.locator('canvas').screenshot({ path: 'e2e/__shots__/telefonos.png' });
}
