# Mock — Editor de carruseles · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Editor web estático (GitHub Pages) que arma carruseles de 1 a 5 slides con capturas dentro de un iPhone 16 preciso, con las plantillas Campo y Ficha en 4 formatos, y los exporta a PNG.

**Architecture:** El motor de render es Canvas 2D en TypeScript puro (`src/render`), alimentado por un modelo serializable (`src/model`). La UI es Preact (`src/ui`) y solo edita el modelo; vista previa y exportación llaman a la misma función `renderSlide`. Persistencia en IndexedDB; deploy con GitHub Actions.

**Tech Stack:** Vite 8, TypeScript, Preact + @preact/preset-vite, idb-keyval, fflate, figma-squircle, @fontsource (Bricolage Grotesque, Instrument Sans, IBM Plex Mono, Inter), vite-plugin-pwa, Vitest, Playwright (Chromium).

**Spec:** `docs/superpowers/specs/2026-12-02-mockups-carruseles-design.md`

## Global Constraints

- Lienzos: 9:16 = 1080×1920, 4:5 = 1080×1350, 3:4 = 1080×1440, 1:1 = 1080×1080.
- Pantalla 1179×2556; Dynamic Island x 403–775, y 34–143 (radio 55); cuerpo 1297×2673, radio ≈223; banda 14 px.
- Perfil del recorte de pantalla (±3 px): fila 0 → 166, 1 → 157, 2 → 148, 5 → 130, 10 → 111.
- Máx. 5 slides por carrusel; máx. 3 anotaciones por slide.
- Contraste tinta/fondo ≥ 4.5:1.
- Nombre de archivo exportado: `NNN-app-01.png` (Nº con 3 dígitos, app en slug).
- Vite `base: '/mock/'`. No se versionan blueprints de ShareShot ni bezels de Apple.
- Toda la UI y los textos están en español (México).
- WebKit no está instalado en este entorno: las pruebas automatizadas corren en Chromium y Safari iOS se prueba a mano.

## Review Focus

1. Capturas que no miden 1179×2556 (otros iPhone, recortes o fotos): se ajustan con cover, el editor muestra un aviso y no truena. → test en Task 3 (`fitScreenshot`).
2. Texto muy largo o vacío en título y cuerpo: se reduce hasta el mínimo y se marca `overflow`; con texto vacío no se dibuja nada. → tests en Task 4.
3. Ícono con fondo blanco o negro, o monocromo: el color automático no puede devolver blanco o gris puro sin contraste. → test en Task 5.
4. Respuesta vacía de la App Store o campos ausentes (sin rating, gratis): el parser devuelve campos `undefined` y Ficha los oculta. → tests en Tasks 6 y 7.
5. Formato 1:1 con portada Ficha: todos los elementos caben dentro del lienzo y no se solapan. → test de layout en Task 7.

---

### Task 1: Andamiaje, build y deploy

**Files:** create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `.gitignore`, `.github/workflows/deploy.yml`, `vitest.config.ts`.

- [ ] Paso 1: `npm init` + dependencias del Tech Stack; scripts `dev`, `build`, `test` (vitest run) y `e2e`.
- [ ] Paso 2: `vite.config.ts` con preset Preact, `base: '/mock/'` y el plugin PWA (manifest: nombre "Mock", `display: standalone`, color del tema).
- [ ] Paso 3: workflow de Pages: checkout → setup-node 22 → `npm ci` → `npm test` → `npm run build` → upload-pages-artifact (`dist`) → deploy-pages. Se dispara en push a `main` y con `workflow_dispatch`.
- [ ] Paso 4: verificar que `npm run build` genere `dist/index.html`.
- [ ] Paso 5: commit.

### Task 2: Modelo y valores por defecto

**Files:** `src/model/types.ts`, `src/model/defaults.ts`, `tests/model.test.ts`

**Produces:** los tipos de la spec §7.2 (`Format`, `Template`, `FrameColor`, `Brand`, `AppInfo`, `Carousel`, `Slide`, `Annotation`, `Badge`). Además:
- `FORMAT_SIZE: Record<Format, {w:number;h:number}>`
- `defaultBrand(): Brand` (handle `"@tu.usuario"`, seriesName `"Apps que sí"`, nextNumber 1, storeCountry `"mx"`)
- `newCarousel(brand: Brand, prev?: Pick<Carousel,'template'|'format'|'frameColor'>): { carousel: Carousel; brand: Brand }`: asigna `brand.nextNumber`, lo incrementa y hereda plantilla, formato y color de `prev`.
- `exportName(c: Carousel, index: number): string`

- [ ] Tests: `newCarousel` asigna el Nº 1 y devuelve una marca con nextNumber 2; hereda `template:'ficha'` de prev; `exportName` con Nº 14, app "Tiempo Pro!" e índice 0 → `014-tiempo-pro-01.png`; `FORMAT_SIZE['3:4']` → 1080×1440.
- [ ] Implementar, pasar los tests y hacer commit.

### Task 3: Geometría y dibujo del iPhone 16

**Files:** `src/device/iphone16.ts`, `src/render/phone.ts`, `tests/iphone16.test.ts`, `e2e/corner-profile.spec.ts`

**Produces:**
- `IPHONE16`: constantes de la Global Constraints, más `buttons` y `finishes: Record<FrameColor,{a,b,btn}>`.
- `screenPathD(): string` y `bodyPathD(): string` (SVG d, vía figma-squircle; se ajustan `cornerRadius`/`cornerSmoothing` hasta pasar el perfil).
- `PHONE_BOX = {w:1321,h:2673}`: cuerpo más los botones que sobresalen.
- `fitScreenshot(imgW:number, imgH:number): {sx,sy,sw,sh, landscape:boolean, exact:boolean}`: rectángulo fuente para cover a 1179×2556 (o 2556×1179).
- `drawPhone(ctx, opts:{x:number;y:number;width:number;rotation?:number;finish:FrameColor;screenshot?:CanvasImageSource & {width:number;height:number}}): void`: dibuja en el sistema del cuerpo escalado a `width`. Si la captura es horizontal, el teléfono rota 90°.

- [ ] Tests unitarios: `fitScreenshot(1179,2556)` → exact y sin recorte; `fitScreenshot(1170,2532)` → exact false, recorte centrado y proporción 1179/2556; `fitScreenshot(2556,1179)` → landscape true.
- [ ] Test e2e (Chromium): rellena `screenPathD()` en un canvas 1179×2556, recorre las filas 0, 1, 2, 5 y 10 y comprueba que el primer pixel opaco quede a ±3 de 166, 157, 148, 130 y 111.
- [ ] Implementar, ajustar los parámetros del squircle, pasar los tests y hacer commit.

### Task 4: Ajuste de texto

**Files:** `src/render/text.ts`, `tests/text.test.ts`

**Produces:** `fitText(measure:(s:string,size:number)=>number, text:string, box:{w:number;h:number}, opts:{max:number;min:number;lineHeight:number;maxLines:number}): {size:number; lines:string[]; overflow:boolean}`. Parte palabras por espacios, respeta `\n` y busca el mayor tamaño entre `min` y `max` que quepa (en alto y en `maxLines`). Más `drawLines(ctx, fit, x, y, lineHeight)`.

- [ ] Tests con un medidor falso (`len*size*0.5`): texto corto → `size==max` en 1 línea; texto largo → envuelve y baja de tamaño; texto imposible → `size==min` y `overflow:true`; texto vacío → `lines:[]`; `\n` fuerza el salto.
- [ ] Implementar, pasar los tests y hacer commit.

### Task 5: Color automático

**Files:** `src/render/color.ts`, `tests/color.test.ts`

**Produces:** `dominantColor(rgba: Uint8ClampedArray): string | null` (hex; ignora alfa < 128 y píxeles con saturación < 0.15 o luminosidad fuera de 0.08–0.95; con un histograma de 4 bits por canal elige el contenedor más pesado ponderado por saturación). `campoTheme(hex: string|null): {bg:string; ink:string; accent:string}`: bg con L≈0.90 del mismo tono e ink con L≈0.18; con null usa el azul de la maqueta. `contrast(a:string,b:string): number`.

- [ ] Tests: un ícono sólido azul (#3B5BFF) da un tono cercano a 230°; un ícono 80% blanco + 20% rojo da rojo; uno blanco/gris puro da null; para 5 tonos distintos, `contrast(bg, ink) >= 4.5`.
- [ ] Implementar, pasar los tests y hacer commit.

### Task 6: Búsqueda en la App Store

**Files:** `src/appstore/search.ts`, `tests/appstore.test.ts`

**Produces:** `parseResults(json: unknown): AppHit[]`, donde `AppHit = Omit<AppInfo,'iconId'|'source'> & {iconUrl:string}`. `rating` se redondea a 1 decimal y `price` viene de `formattedPrice`; "Gratis"/"Free" o 0 se normalizan a "Gratis". `searchApps(term:string, country:string, signal?:AbortSignal): Promise<AppHit[]>`: intenta fetch y, si falla por CORS o red, usa JSONP con un `<script>` y callback global único, con timeout de 8 s. `fetchIcon(url): Promise<Blob|null>`: pide `artworkUrl512` con `mode:'cors'` y devuelve null si falla.

- [ ] Tests de `parseResults`: respuesta completa → todos los campos; sin `averageUserRating` → `rating` undefined; `{resultCount:0}` → `[]`; entrada basura → `[]`.
- [ ] Implementar, pasar los tests y hacer commit.

### Task 7: Layouts y plantillas Campo y Ficha

**Files:** `src/render/layout.ts`, `src/render/fonts.ts`, `src/render/campo.ts`, `src/render/ficha.ts`, `src/render/render.ts`, `tests/layout.test.ts`, `e2e/render.spec.ts`

**Produces:**
- `type Rect={x:number;y:number;w:number;h:number}`.
- `layoutFor(t:Template, f:Format, kind:'cover'|'detail'): Record<string,Rect>`. Llaves de Campo: `kicker, handle, icon, title, body, phone`; de Ficha: `header, name, data, rule1, title, phone, notes`. `phone.w` en px del lienzo; la altura del teléfono es `phone.w*2673/1321`.
- `ensureFonts(): Promise<void>` (espera `document.fonts.load` de cada familia y peso).
- `renderSlide(ctx: CanvasRenderingContext2D, c: Carousel, index:number, assets: {screenshots: Map<string,ImageBitmap|HTMLImageElement>; icon?: ImageBitmap|HTMLImageElement}): {overflow:string[]}`: dibuja a tamaño `FORMAT_SIZE[c.format]`.
- Reglas: en Ficha se ocultan los campos de datos vacíos; las anotaciones van ancladas a coordenadas de la captura, convertidas al lienzo con la misma transformación del teléfono; los badges `rating`/`price` se dibujan solo si existe el dato.

- [ ] Tests de layout: para las 2 plantillas × 4 formatos × 2 tipos, todos los rects de texto quedan dentro del lienzo y no se solapan entre sí (el teléfono puede salir por abajo en Campo). En interiores, la altura del teléfono es ≥ 55% del alto del lienzo.
- [ ] Test e2e: la página `/e2e.html` renderiza las 16 combinaciones con datos de ejemplo y no lanza errores; se guardan capturas en `e2e/__shots__` para revisión visual.
- [ ] Implementar, revisar las capturas, corregir y hacer commit.

### Task 8: Persistencia

**Files:** `src/storage/db.ts`, `tests/db.test.ts` (con `fake-indexeddb`)

**Produces:** `loadBrand(): Promise<Brand>`, `saveBrand(b)`, `listCarousels(): Promise<Carousel[]>` (por `updatedAt` desc), `saveCarousel(c)`, `deleteCarousel(id)` (borra también los blobs que ya no usa ningún carrusel), `putBlob(blob): Promise<string>`, `getBlob(id): Promise<Blob|undefined>`, `duplicateCarousel(id, brand): Promise<{carousel, brand}>`.

- [ ] Tests: guardar y listar ordena por fecha; borrar elimina los blobs huérfanos y conserva los compartidos; duplicar asigna un Nº nuevo.
- [ ] Implementar, pasar los tests y hacer commit.

### Task 9: Exportación

**Files:** `src/export/export.ts`

**Produces:** `renderToBlob(c, index, assets): Promise<Blob>` (OffscreenCanvas si existe, si no `<canvas>`; `ensureFonts` antes). `exportAll(c, assets): Promise<'shared'|'zip'|'opened'>`: si `navigator.canShare({files})`, llama a `share`; en escritorio, zip con fflate y descarga; si nada funciona, abre cada PNG.

- [ ] Verificación: en e2e, `renderToBlob` produce un PNG de 1080×1920 para 9:16.
- [ ] Commit.

### Task 10: UI del editor

**Files:** `src/ui/App.tsx`, `src/ui/Home.tsx`, `src/ui/Editor.tsx`, `src/ui/Preview.tsx`, `src/ui/panels/*.tsx`, `src/ui/AppSearch.tsx`, `src/ui/Settings.tsx`, `src/ui/styles.css`

Flujo de la spec §7.8:
- Inicio: lista de carruseles y botón "Nuevo".
- Nuevo: buscar la app (o "Llenar a mano") → subir capturas (`<input type=file multiple accept="image/*">`) → editor.
- Editor: tira de slides con reordenar y borrar; paneles Contenido (título, texto, anotaciones colocadas tocando la vista previa, badges), Estilo (plantilla, color de marco, fondo Auto/manual) y Formato; botón Exportar.
- Ajustes de la marca.
- Responsivo: en móvil (<900 px) hoja inferior con pestañas; en escritorio, 3 columnas.
- Avisos: captura no exacta, texto que no cabe e ícono que no se pudo descargar.

- [ ] Verificación: smoke e2e. Crear un carrusel con llenado manual y 2 capturas generadas, cambiar a Ficha y 4:5, y exportar sin errores en consola.
- [ ] Commit.

### Task 11: Base de conocimiento y cierre

**Files:** `docs/kb/*.md`, `README.md`

- [ ] Notas: `index.md`, `arquitectura.md`, `iphone16-geometria.md`, `plantillas.md`, `decisiones.md` y `mapa.md` (Mermaid de módulos). Todas con frontmatter y wikilinks.
- [ ] README: cómo usarla, cómo activar Pages (Settings → Pages → Source: GitHub Actions) y cómo instalarla en el iPhone.
- [ ] `npm test && npm run build && npm run e2e` en verde; commit y push.
