---
tipo: arquitectura
proyecto: mock
tags: [mock, arquitectura]
---
# Arquitectura

**Idea central:** la vista previa y la exportación usan la **misma función** `renderSlide()` sobre un `<canvas>` de 1080 px de ancho. Por eso el PNG exportado es idéntico a lo que ves, también en Safari de iOS. Ver [[decisiones#Canvas en vez de HTML→imagen]].

## Capas
| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Modelo | `src/model/` | Tipos (`Carousel`, `Slide`, `Brand`…), valores por defecto, nombres de archivo |
| Dispositivo | `src/device/iphone16.ts` | Geometría del iPhone 16, recorte de pantalla, ajuste de capturas → [[iphone16-geometria]] |
| Render | `src/render/` | `renderSlide`, plantillas `campo.ts` y `ficha.ts`, layouts, texto, color, fuentes → [[plantillas]] |
| App Store | `src/appstore/search.ts` | Búsqueda (fetch → respaldo JSONP) y descarga del ícono |
| Almacenamiento | `src/storage/db.ts` | IndexedDB: carruseles, marca y blobs (capturas/íconos) |
| Exportación | `src/export/export.ts` | PNG por slide; compartir en iPhone y .zip en escritorio |
| Interfaz | `src/ui/` | Preact: Inicio, Nuevo, Editor (paneles Contenido/Estilo/App), Ajustes |

## Flujo de datos
1. La UI edita un `Carousel` (objeto plano) → `App.change()` → guarda en IndexedDB con debounce de 350 ms.
2. `useAssets()` carga capturas e ícono como `ImageBitmap` y calcula el color del ícono.
3. `SlideCanvas` llama a `renderSlide(ctx, carousel, brand, index, assets)` en cada cambio.
4. Exportar = `renderToBlob()` con la misma función → `navigator.share` o `.zip`.

## Pruebas
- `npm test`: Vitest (modelo, geometría, texto, color, App Store, layouts, IndexedDB).
- `npm run e2e`: Chromium + Vite (perfil de esquina, 24 renders, exportación, flujo de UI). Las capturas quedan en `e2e/__shots__/`.
- Safari iOS se prueba a mano (WebKit no está en el entorno de CI).

## Deploy
GitHub Actions (`.github/workflows/deploy.yml`): en cada push a `main` corre `npm test`, `npm run build` y publica `dist/` en Pages. `base: '/mock/'`.
