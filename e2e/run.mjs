// Corre las pruebas en navegador (Chromium) contra el servidor de Vite.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { readdir } from 'node:fs/promises';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const { chromium } = pw;
const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' });
await server.listen();
const base = 'http://localhost:5199/mock/';
const browser = await chromium.launch();
mkdirSync('e2e/__shots__', { recursive: true });
let failed = 0;
const only = process.argv[2];
for (const f of (await readdir('e2e')).filter((f) => f.endsWith('.spec.mjs')).sort()) {
  if (only && !f.includes(only)) continue;
  const mod = await import(`./${f}`);
  for (const [name, fn] of Object.entries(mod)) {
    const context = await browser.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    try {
      await fn({ page, base, errors });
      if (errors.length) throw new Error('errores en consola: ' + errors.join(' | '));
      console.log(`✓ ${f} › ${name}`);
    } catch (e) {
      failed++;
      console.log(`✗ ${f} › ${name}\n   ${e.message}`);
    }
    await context.close();
  }
}
await browser.close();
await server.close();
console.log(failed ? `${failed} fallaron` : 'todo bien');
process.exit(failed ? 1 : 0);
