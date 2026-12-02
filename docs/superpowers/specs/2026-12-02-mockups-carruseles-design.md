# Mock — Editor de carruseles para recomendar apps (diseño)

Fecha: 2026-12-02 · Estado: borrador para aprobación

## 1. Intención

Herramienta personal para crear carruseles de Instagram y TikTok que recomiendan apps de iPhone. El usuario sube capturas de su iPhone 16 (modelo base, 1179×2556) y la herramienta las monta en un marco fiel al teléfono real, con el nombre de la app, textos cortos y algunos elementos visuales. Todo lleva una identidad propia y consistente (@usuario, nombre de la serie y numeración).

Por qué: compartir recomendaciones con una estética reconocible, sin depender de ShareShot ni de herramientas genéricas, y gastando poco tiempo en cada publicación. **El objetivo principal es que le ahorre trabajo.**

## 2. Objetivos

- Crear un carrusel de 1 a 5 slides (portada + interiores) en pocos minutos, desde el iPhone o desde la compu.
- Marco del iPhone 16 preciso: mismas proporciones, esquinas de pantalla y Dynamic Island que el real.
- Dos plantillas intercambiables en cualquier momento, sin perder contenido: **A · Campo** y **B · Ficha**.
- Cuatro formatos que se reacomodan solos: **9:16** (1080×1920), **4:5** (1080×1350), **3:4** (1080×1440) y **1:1** (1080×1080).
- Datos de la app autocompletados desde la App Store, con captura manual cuando no se encuentran.
- Color de fondo automático a partir del ícono de la app, editable.
- Exportación idéntica a la vista previa, en Safari iOS y en navegadores de escritorio.
- Uso offline e instalable en la pantalla de inicio (PWA).

## 3. No-objetivos

- Backend, cuentas, sincronización entre dispositivos. Los datos viven en el navegador de cada dispositivo.
- Video, animaciones o exportación a MP4.
- Otros modelos de teléfono (por ahora solo iPhone 16 base; la geometría queda parametrizada para añadir más después).
- Stickers estilo caricatura (opción C descartada).
- Edición libre tipo Canva: arrastrar cualquier elemento a cualquier lugar. Las plantillas mandan.

## 4. Anti-objetivos (fracaso aunque "funcione")

- Que el PNG exportado no coincida con la vista previa, sobre todo en iPhone.
- Que hacer un carrusel tome más tiempo que hacerlo en ShareShot más Canva.
- Que el marco se vea "genérico" o con proporciones incorrectas.
- Publicar assets de terceros en el repo público (blueprints de ShareShot, bezels de Apple).
- Fuentes que fallan en silencio al exportar y aparecen con la tipografía de respaldo.

## 5. Restricciones

- Hosting: GitHub Pages en el repo público `sergionvte/mock`, solo archivos estáticos. Se compila con GitHub Actions.
- Debe funcionar en Safari iOS 17+ y en Chrome, Safari y Firefox de escritorio actuales.
- Capturas pesadas (PNG de ~3–6 MB): no pueden ir en localStorage.
- Fuentes con licencia OFL, alojadas en el repo (no Google Fonts en runtime, para que funcione offline y la exportación no dependa de la red).

## 6. Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **1. Render en Canvas 2D** (elegido) | La exportación es idéntica a la vista previa en todos los navegadores. Rápido con imágenes grandes. | El acomodo de texto (saltos de línea, ajuste de tamaño) se programa a mano. |
| 2. HTML/CSS + librería DOM→imagen | Lo más rápido de construir. | En Safari iOS fallan seguido (fuentes, imágenes en blanco en la primera exportación). Rompe el anti-objetivo principal. |
| 3. SVG por slide → PNG | Nítido; el marco ya es SVG. | Safari no aplica bien las fuentes web dentro de un SVG convertido a imagen. El texto también se acomoda a mano. |

**Elegido: 1.** El usuario lo aprobó porque es el único que garantiza el mismo resultado en iPhone y en la compu.

## 7. Diseño

### 7.1 Stack (decisión de Claude)

- Vite + TypeScript, sin framework pesado. La UI del editor usa **Preact** (~4 KB) para formularios y paneles. El render de slides es TypeScript puro sobre `<canvas>`.
- IndexedDB con un wrapper mínimo (`idb-keyval` o equivalente) para carruseles, capturas e íconos.
- `fflate` para el .zip en escritorio.
- `vite-plugin-pwa` para manifest y service worker.
- Vitest para lógica pura; Playwright para pruebas visuales de humo.
- GitHub Actions: build y deploy a Pages en cada push a `main`. `base: '/mock/'`.

### 7.2 Modelo de datos

```ts
type Format = '9:16' | '4:5' | '3:4' | '1:1';
type Template = 'campo' | 'ficha';
type FrameColor = 'black' | 'white' | 'pink' | 'teal' | 'ultramarine';

interface Brand {            // se configura una vez
  handle: string;            // "@usuario"
  seriesName: string;        // p. ej. "Apps que sí"
  nextNumber: number;        // siguiente Nº de la serie
  storeCountry: string;      // "mx" por defecto
}

interface AppInfo {
  name: string; developer?: string;
  iconId?: string;           // blob en IndexedDB
  category?: string; price?: string; rating?: number; ratingCount?: number;
  minIOS?: string; storeId?: number; source: 'appstore' | 'manual';
}

interface Carousel {
  id: string; number: number;          // Nº asignado al crear
  template: Template; format: Format;
  frameColor: FrameColor;
  background: { mode: 'auto' | 'manual'; color: string };
  app: AppInfo;
  slides: Slide[];                     // 1–5; slides[0] es la portada
  createdAt: number; updatedAt: number;
}

interface Slide {
  screenshotId?: string;               // blob en IndexedDB
  title?: string;                      // texto grande
  body?: string;                       // texto secundario (portada: subtítulo)
  annotations: Annotation[];           // máx. 3; se usan en Ficha, se ignoran en Campo
  badges: Badge[];                     // elementos opcionales
}
interface Annotation { x: number; y: number; label: string } // x,y en px de la captura (0–1179, 0–2556)
type Badge = { kind: 'rating' | 'price' } | { kind: 'arrow' | 'circle'; x: number; y: number };
```

Cambiar de plantilla o de formato solo cambia `template` o `format`; el contenido no se toca.

### 7.3 Marco del iPhone 16 (geometría)

Medido de los blueprints de ShareShot (no se versionan) y cruzado con las especificaciones de Apple. Unidades: px de pantalla a 460 ppi.

| Elemento | Valor |
|---|---|
| Pantalla | 1179 × 2556 |
| Esquinas de pantalla | Curva continua tipo *squircle*, equivalente a ~55 pt (165 px). Perfil medido del borde visible: fila 0 → x≈166, fila 1 → 157, fila 2 → 148, fila 5 → 130, fila 10 → 111 (simétrico en ambos ejes). |
| Dynamic Island | x 403–775, y 34–143 (373 × 110, radio 55) relativo a la pantalla |
| Cuerpo | 1297 × 2673 (71.6 × 147.6 mm); pantalla centrada (≈59 px por lado) |
| Radio del cuerpo | ≈223 px (concéntrico con la pantalla) |
| Banda de aluminio visible | ≈14 px, degradado del color del acabado |
| Botones (izq.) | Action ~y 560–660; volumen + ~860–1080; volumen − ~1140–1360; sobresalen ≈10 px |
| Botones (der.) | Lateral ~880–1240; Camera Control ~1760–2040 (casi al ras, tono más claro) |
| Acabados | Negro, Blanco, Rosa, Verde azulado, Ultramar (solo se notan en el canto, igual que en el real) |

Las posiciones de los botones son aproximadas (±1 mm) y quien construya puede afinarlas. **El recorte de la pantalla debe pasar la prueba del perfil medido con ±3 px.**

Orientación horizontal: si la captura mide 2556×1179, el teléfono se dibuja girado 90°. Se soporta con un layout básico por plantilla.

Capturas de otro tamaño: se ajustan con *cover* a 1179×2556 y se muestra un aviso ("no es captura de iPhone 16, puede recortarse").

### 7.4 Plantillas

Las dos comparten: @usuario, Nº de serie, numeración de slide (`2 / 5`), fondo, color de marco y badges.

**A · Campo.** Fondo de color plano (auto desde el ícono). Tipografía display enorme (Bricolage Grotesque 800). Teléfono grande que sale por el borde inferior.
- Portada: kicker ("App de la semana" o el nombre de la serie), ícono, nombre de la app gigante, subtítulo, @usuario, teléfono.
- Interior: `n / total`, frase principal grande, teléfono.

**B · Ficha.** Fondo neutro frío (#ECEEF1) con tinta oscura, Instrument Sans + IBM Plex Mono y reglas finas.
- Portada: encabezado mono (serie · Nº 014), ícono + nombre, cuadrícula de datos (Categoría, Precio, Valoración, Requiere iOS), regla y teléfono.
- Interior: encabezado (Nº · app · `n / total`), frase, teléfono a la izquierda y hasta 3 anotaciones a la derecha. Cada anotación lleva punto, línea guía y texto numerado 01–03. Los datos vacíos se ocultan; nunca se muestra "—" ni un hueco.

Referencia visual aprobada: https://claude.ai/artifact/W7w5mAVmuoo9KLuUyCRD4N (opciones A y B).

**Reacomodo por formato.** Cada plantilla define un layout por formato a partir de una retícula de márgenes (≈7% del ancho). En 9:16 y 3:4 el teléfono va abajo; en 4:5 y 1:1 la portada pasa a dos columnas (texto a la izquierda, teléfono a la derecha). El teléfono nunca ocupa menos del 55% del alto del lienzo en interiores. Quien construya decide las proporciones exactas, y las valida con la prueba visual de 7.10.

**Texto.** Ajuste automático: se reduce el tamaño dentro de un rango hasta que el texto cabe en su caja, con un máximo de líneas por caja. Si aún no cabe, se muestra un aviso en el editor; nunca se recorta en silencio.

### 7.5 Badges (elementos opcionales, sobrios)

Valoración (★ 4.8), precio ("Gratis", "$99"), una flecha fina y un círculo de resalte sobre la captura. Siguen el estilo de la plantilla (Campo: pastilla redonda; Ficha: recuadro mono). Están apagados por defecto.

### 7.6 Datos de la App Store

- iTunes Search API: `https://itunes.apple.com/search?term=…&entity=software&country={storeCountry}&lang=es_mx&limit=8`. Se busca mientras escribes (con debounce) y se elige la app de una lista con ícono.
- Primero se intenta `fetch` con CORS. Si falla, se usa JSONP (`&callback=`), que esta API soporta.
- Campos: `trackName`, `sellerName`, `artworkUrl512`, `primaryGenreName`, `formattedPrice`, `averageUserRating`, `userRatingCount`, `minimumOsVersion`, `trackId`.
- El ícono se descarga y se guarda como blob en IndexedDB, para no depender de la red al reabrir ni "ensuciar" el canvas. **Riesgo a verificar en la implementación:** si mzstatic.com no permite CORS, el ícono no se puede usar en el canvas. En ese caso se pide subirlo a mano (captura del ícono) y se explica por qué.
- Si no se encuentra la app o no hay red, todos los campos se llenan a mano. Cada campo es editable aunque venga de la App Store.

### 7.7 Color automático

Se cuantiza el ícono (p. ej. median-cut sobre 64×64) y se toma el color dominante con saturación suficiente, ignorando blancos y negros casi puros. De ahí sale un fondo claro (tinte del color) y una tinta oscura del mismo tono, con contraste ≥ 4.5:1 verificado. El usuario puede elegir otro color, y "Auto" lo devuelve al calculado.

### 7.8 Editor (responsivo, iPhone y escritorio)

- **Inicio:** lista de carruseles guardados (miniatura de la portada, app, Nº, fecha) y "Nuevo". Se puede duplicar o borrar (con confirmación dentro de la página).
- **Flujo de "Nuevo", pensado para ahorrar trabajo:** buscar la app → subir de 1 a 5 capturas de una vez (selector múltiple; en iPhone abre Fotos) → se genera el carrusel con la plantilla y el formato usados la última vez → solo falta escribir los textos.
- **iPhone:** vista previa arriba, tira de slides deslizable, y abajo pestañas *Contenido / Estilo / Formato* en una hoja inferior. Los textos se editan en campos de formulario, no sobre el canvas. Las anotaciones se colocan tocando la captura.
- **Escritorio:** tres columnas (slides | vista previa | panel), con los mismos controles.
- **Ajustes:** @usuario, nombre de la serie, siguiente Nº y país de la tienda.
- Guardado automático en IndexedDB en cada cambio (con debounce).

### 7.9 Exportación

- Cada slide se renderiza a tamaño completo (1080 de ancho) con la misma función que la vista previa. Antes de dibujar se espera a `document.fonts.load` para cada fuente usada.
- Nombres: `NNN-app-01.png` (p. ej. `014-tiempo-01.png`).
- **iPhone:** `navigator.share({ files })` → hoja de compartir → "Guardar imágenes" (van a Fotos en orden). Si `canShare` no admite archivos, se abre cada PNG para guardarlo a mano.
- **Escritorio:** descarga de un .zip con todos los PNG, o de un PNG individual.

### 7.10 Calidad y pruebas

- Unitarias (Vitest): perfil de esquinas de la pantalla, ajuste de texto, cálculo de color y contraste, parseo de la respuesta de la App Store, layouts por formato (cajas dentro del lienzo y sin solaparse).
- Visual de humo (Playwright, Chromium y WebKit): render de las 2 plantillas × 4 formatos × portada/interior con datos de ejemplo. Se guardan snapshots y se revisan.
- Manual en el iPhone real antes de cerrar: exportar a Fotos, abrir en Instagram y comprobar nitidez y recortes.

### 7.11 Base de conocimiento (preferencia del usuario)

`docs/kb/` en formato Obsidian, con wikilinks y frontmatter: índice del proyecto, arquitectura, geometría del iPhone, plantillas, decisiones (ADR cortos) y un mapa de módulos (diagrama Mermaid). Se actualiza con cada cambio relevante para que el usuario pueda copiarla a su vault. Graphify no está disponible en este entorno; `docs/kb/mapa.md` hace su función por ahora.

## 8. Decisiones del usuario

- Formato carrusel (portada + interiores) en lugar de imagen única.
- Plantillas A · Campo y B · Ficha, intercambiables mientras se edita. C · Stickers descartada.
- Formatos para Instagram y TikTok, incluido el post de Instagram.
- Autocompletar desde la App Store, con captura manual como respaldo.
- Color automático desde el ícono.
- Marco del iPhone 16 dibujado en SVG/vectores a partir de las medidas del blueprint.
- Identidad: @usuario, nombre de la serie y numeración.
- Uso en iPhone y en la compu por igual.
- Render en Canvas 2D (enfoque 1).
- GitHub Pages con build por Actions.

## 9. Decisiones de Claude (revisables)

- Agregar 3:4 y 1:1 a 9:16 y 4:5.
- Badges sobrios, apagados por defecto, en lugar de stickers.
- Preact para la UI; IndexedDB; PWA; `fflate`.
- Fuentes: Bricolage Grotesque (Campo), Instrument Sans + IBM Plex Mono (Ficha), Inter (UI del editor). Todas OFL y alojadas en el repo.
- Máximo 5 slides por carrusel y 3 anotaciones por slide.
- El nuevo carrusel hereda la plantilla y el formato del anterior.
- Captura horizontal soportada con un layout básico.
- El Nº se asigna al crear el carrusel y `nextNumber` sube en uno. Borrar un carrusel no libera su número; duplicar asigna uno nuevo.
- En Ficha el fondo es neutro fijo y el color automático solo tiñe el ícono y los acentos (puntos y reglas de las anotaciones). En Campo el color automático es el fondo.
- En los interiores de Campo, `body` es opcional y va debajo del título, en tamaño menor.

## 10. A criterio de quien construya

- Proporciones exactas de cada layout por formato (dentro de las reglas de 7.4).
- Posición fina de los botones laterales (±1 mm).
- Algoritmo de cuantización del color.
- Estructura de carpetas y de componentes.
