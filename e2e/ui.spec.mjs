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

export async function exportarEnIphoneEnDosPasos({ page, base }) {
  // simula iPhone: pantalla táctil + navigator.share disponible
  await page.addInitScript(() => {
    Object.defineProperty(window, 'matchMedia', { value: (q) => ({ matches: q.includes('coarse'), addEventListener() {}, removeEventListener() {} }) });
    window.__shared = null;
    navigator.canShare = () => true;
    navigator.share = async (d) => {
      if (!navigator.userActivation?.isActive) throw new DOMException('sin gesto', 'NotAllowedError');
      window.__shared = d.files.map((f) => f.name);
    };
  });
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('button', { name: 'Exportar' }).click();
  await page.getByRole('button', { name: /Guardar en Fotos/ }).click();
  await page.waitForFunction(() => window.__shared);
  const names = await page.evaluate(() => window.__shared);
  if (names.join() !== '001-tiempo-01.png,001-tiempo-02.png') throw new Error('compartido: ' + names);
}

export async function guardaAlSalir({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.waitForTimeout(500);
  await page.locator('#f-cover').fill('Cambio de último segundo');
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(150); // menos que el debounce de 350 ms
  await page.goto('about:blank');
  await page.goto(base);
  await page.getByRole('button', { name: 'Abrir Tiempo' }).click();
  await page.waitForSelector('canvas.preview');
  const v = await page.locator('#f-cover').inputValue();
  if (v !== 'Cambio de último segundo') throw new Error('no se guardó: ' + v);
}

export async function inicioCargaSoloLaPortada({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.waitForTimeout(500);
  await page.addInitScript(() => {
    window.__decodes = 0;
    const orig = window.createImageBitmap;
    window.createImageBitmap = (...a) => { window.__decodes++; return orig.apply(window, a); };
  });
  await page.goto('about:blank');
  await page.goto(base);
  await page.getByRole('button', { name: 'Abrir Tiempo' }).waitFor();
  await page.waitForTimeout(800);
  const n = await page.evaluate(() => window.__decodes);
  if (n !== 2) throw new Error(`Inicio decodificó ${n} imágenes (esperado 2: ícono + portada)`);
}

async function storedCarousel(page) {
  return page.evaluate(() => new Promise((res, rej) => {
    const r = indexedDB.open('keyval-store');
    r.onerror = rej;
    r.onsuccess = () => {
      const tx = r.result.transaction('keyval', 'readonly').objectStore('keyval').getAll();
      tx.onsuccess = () => res(tx.result.filter((v) => v && v.slides).sort((a, b) => b.updatedAt - a.updatedAt)[0]);
    };
  }));
}

export async function flechaConTextoYArrastre({ page, base }) {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('button', { name: 'Slide 2' }).first().click();
  await page.getByRole('button', { name: /Flecha/ }).click();
  const box = await page.locator('canvas.preview').boundingBox();
  const from = { x: box.x + box.width * 0.5, y: box.y + box.height * 0.62 };
  await page.mouse.click(from.x, from.y);
  const input = page.locator('[id^=f-mark-]').first();
  await input.fill('Arrastra y suelta');
  await page.waitForTimeout(500);
  const before = (await storedCarousel(page)).slides[1].badges.find((b) => b.kind === 'arrow');
  if (before.label !== 'Arrastra y suelta') throw new Error('sin texto: ' + JSON.stringify(before));
  // arrastrar desde la punta de la flecha
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x - 30, from.y + 40, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const after = (await storedCarousel(page)).slides[1].badges.find((b) => b.kind === 'arrow');
  if (!(after.x < before.x - 50 && after.y > before.y + 50)) throw new Error(`no se movió: ${JSON.stringify(before)} → ${JSON.stringify(after)}`);
  await page.screenshot({ path: 'e2e/__shots__/ui-flecha.png' });
  // quitar solo esa flecha
  await page.getByRole('button', { name: 'Quitar flecha' }).click();
  await page.waitForTimeout(500);
  if ((await storedCarousel(page)).slides[1].badges.some((b) => b.kind === 'arrow')) throw new Error('no se quitó la flecha');
}

export async function configurarMarcaDesdeInicioYEditor({ page, base }) {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(base);
  // aviso en inicio mientras el usuario sea el de ejemplo
  await page.getByRole('button', { name: 'Configurar mi marca' }).click();
  await page.locator('#set-handle').fill('@sergio.apps');
  await page.getByRole('button', { name: 'Guardar' }).click();
  if (await page.getByRole('button', { name: 'Configurar mi marca' }).count()) throw new Error('el aviso sigue visible');
  // desde el editor
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.getByText('@sergio.apps').waitFor();
  await page.getByRole('button', { name: 'Editar marca' }).click();
  await page.locator('#set-series').fill('Apps que uso');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByText('Apps que uso').first().waitFor();
}

export async function elegirDatosDeLaFicha({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.getByRole('button', { name: /Ficha/ }).click();
  await page.getByRole('button', { name: 'Precio', exact: true }).click();
  await page.getByRole('button', { name: 'Valoración', exact: true }).click();
  await page.getByRole('button', { name: 'Desarrollador', exact: true }).click();
  await page.waitForTimeout(500);
  const c = await storedCarousel(page);
  if (JSON.stringify(c.fichaFields) !== JSON.stringify(['category', 'minIOS', 'developer'])) throw new Error('campos: ' + JSON.stringify(c.fichaFields));
  if ((await page.getByRole('button', { name: 'Precio', exact: true }).getAttribute('aria-pressed')) !== 'false') throw new Error('Precio debería verse apagado');
}

async function storedBrand(page) {
  return page.evaluate(() => new Promise((res, rej) => {
    const r = indexedDB.open('keyval-store');
    r.onerror = rej;
    r.onsuccess = () => {
      const tx = r.result.transaction('keyval', 'readonly').objectStore('keyval').get('brand');
      tx.onsuccess = () => res(tx.result);
    };
  }));
}

export async function reordenarArrastrando({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.waitForTimeout(400);
  const before = (await storedCarousel(page)).slides.map((s) => s.id);
  const a = await page.getByRole('button', { name: 'Slide 2' }).boundingBox();
  const b = await page.getByRole('button', { name: 'Slide 1' }).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const after = (await storedCarousel(page)).slides.map((s) => s.id);
  if (JSON.stringify(after) !== JSON.stringify([before[1], before[0]])) throw new Error(`orden: ${before} → ${after}`);
  // la que se movió queda seleccionada y ahora es la portada
  if ((await page.locator('#f-cover').count()) !== 1) throw new Error('la slide movida debería ser la portada seleccionada');
}

export async function cambiarNumeroDePublicacion({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.locator('#f-number').fill('20');
  await page.locator('#f-number').press('Enter');
  await page.locator('#f-number').blur();
  await page.waitForTimeout(500);
  if ((await storedCarousel(page)).number !== 20) throw new Error('número no guardado');
  if ((await storedBrand(page)).nextNumber !== 21) throw new Error('contador: ' + (await storedBrand(page)).nextNumber);
  await page.getByText('Nº 020').first().waitFor();
  // bajar el número no hace retroceder el contador
  await page.locator('#f-number').fill('3');
  await page.locator('#f-number').blur();
  await page.waitForTimeout(500);
  if ((await storedBrand(page)).nextNumber !== 21) throw new Error('el contador retrocedió');
}

export async function centrarTelefonoEnFicha({ page, base }) {
  await page.goto(base);
  await page.getByRole('button', { name: 'Probar con un ejemplo' }).click();
  await page.waitForSelector('canvas.preview');
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.getByRole('button', { name: /Ficha/ }).click();
  await page.getByRole('tab', { name: 'Contenido' }).click();
  await page.getByRole('button', { name: 'Slide 2' }).click();
  const centrado = page.getByRole('button', { name: 'Centrado', exact: true });
  if (!(await centrado.isDisabled())) throw new Error('con anotaciones, Centrado debe estar bloqueado');
  await page.getByRole('button', { name: 'Quitar anotación' }).click();
  await centrado.click();
  await page.waitForTimeout(500);
  const c = await storedCarousel(page);
  if (c.slides[1].centerPhone !== true) throw new Error('no se guardó centerPhone');
  if ((await centrado.getAttribute('aria-pressed')) !== 'true') throw new Error('Centrado debería verse activo');
}
