---
tipo: mapa
proyecto: mock
tags: [mock, grafo]
---
# Mapa de módulos

Sustituye a graphify (no disponible en el entorno). Actualizar cuando cambien dependencias entre módulos.

```mermaid
graph TD
  main[main.tsx] --> App[ui/App]
  App --> Home[ui/Home]
  App --> NewFlow[ui/NewFlow]
  App --> Editor[ui/Editor]
  App --> Settings[ui/Settings]
  Editor --> Panels[ui/panels: Texto · Estilo · App]
  Editor --> SlideCanvas[ui/SlideCanvas]
  Editor --> SlideStrip[ui/SlideStrip]
  Home --> SlideCanvas
  Editor --> Export[export/export]
  NewFlow --> AppStore[appstore/search]
  Panels --> AppStore
  SlideCanvas --> Render[render/render]
  Export --> Render
  Render --> Campo[render/campo]
  Render --> Ficha[render/ficha]
  Campo --> Draw[render/draw · text · color · fonts]
  Ficha --> Draw
  Render --> Layout[render/layout]
  Render --> Marks[render/marks]
  Render --> Phone[render/phone]
  Phone --> Device[device/iphone16]
  App --> DB[storage/db]
  useAssets[ui/useAssets] --> DB
  Editor --> useAssets
  Home --> useAssets
  DB --> Model[model]
  Render --> Model
```

## Puntos de entrada útiles
- Cambiar el aspecto de una plantilla → `src/render/campo.ts` / `src/render/ficha.ts`.
- Mover cajas de un formato → `src/render/layout.ts` (y correr `npm test`: valida solapes).
- Afinar el marco → `src/device/iphone16.ts` → [[iphone16-geometria]].
