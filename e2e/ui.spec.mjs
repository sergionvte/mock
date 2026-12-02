// Smoke de la interfaz: flujo manual con 2 capturas, cambio de plantilla/formato y exportación.
async function pngBuffer(page, w, h, hue) {
  const data = await page.evaluate(([w, h, hue]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = `hsl(${hue} 80% 60%)`; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.font = 'bold 120px sans-serif'; x.fillText('Captura', 100, 400);
    return c.toDataURL('image/png').split(',')[1];
  }, [w, h, hue]);
  return Buffer.from(data, 'base64');
}

export async function flujoManualEscritorio({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Nuevo carrusel' }).click();
  await page.getByRole('button', { name: /llenar a mano/ }).click();
  const files = [
    { name: 'a.png', mimeType: 'image/png', buffer: await pngBuffer(page, 1179, 2556, 200) },
    { name: 'b.png', mimeType: 'image/png', buffer: await pngBuffer(page, 1170, 2532, 20) },
  ];
  await page.locator('input[type=file]').setInputFiles(files);
  await page.waitForSelector('canvas.preview');
  // datos de la app
  await page.getByRole('tab', { name: 'App' }).click();
  await page.locator('#a-name').fill('Mi App');
  await page.locator('#a-cat').fill('Productividad');
  await page.locator('#a-price').fill('Gratis');
  await page.locator('#a-rating').fill('4.6');
  await page.getByRole('tab', { name: 'Contenido' }).click();
  await page.locator('#f-cover').fill('La app que me ordena la semana.');
  await page.getByRole('button', { name: 'Slide 2' }).first().click();
  await page.locator('#f-title').fill('Todo en una sola vista.');
  // anotación tocando la captura
  await page.getByRole('button', { name: /Anotación/ }).click();
  const box = await page.locator('canvas.preview').boundingBox();
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.6);
  await page.locator('#f-ann-0').fill('Aquí se ve todo');
  // estilo
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.getByRole('button', { name: /Ficha/ }).click();
  await page.getByRole('button', { name: /^4:5/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'e2e/__shots__/ui-escritorio.png' });
  if (!(await page.getByText('no mide 1179').count())) throw new Error('falta el aviso de captura no exacta');
  // exportar → zip
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar' }).click();
  const d = await dl;
  if (d.suggestedFilename() !== '001-mi-app.zip') throw new Error('zip: ' + d.suggestedFilename());
  // persistencia: recargar y ver la tarjeta
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByText('Mi App').waitFor();
}

export async function ejemploEnIphone({ page, base }) {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'e2e/__shots__/ui-iphone.png' });
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflowX) throw new Error('hay scroll horizontal en móvil');
  await page.getByRole('button', { name: 'Carruseles' }).click();
  await page.screenshot({ path: 'e2e/__shots__/ui-inicio-iphone.png' });
}
