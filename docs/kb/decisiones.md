---
tipo: decisiones
proyecto: mock
tags: [mock, adr]
---
# Decisiones

## Canvas en vez de HTML→imagen
- **Contexto:** la exportación tiene que salir idéntica en el iPhone (Safari) y en la compu.
- **Decisión:** dibujar todo en Canvas 2D. Se descartaron las librerías DOM→imagen (fallan en iOS) y SVG→PNG (fuentes web poco fiables en Safari).
- **Costo:** el acomodo de texto se programa a mano (`src/render/text.ts`).

## Esquinas medidas en vez de squircle
- Ninguna combinación radio/suavizado de figma-squircle cumplía ±3 px; se usa el perfil medido. Ver [[iphone16-geometria]].

## Datos en el navegador (IndexedDB)
- Sin servidor ni cuentas. Las capturas pesan varios MB, así que localStorage no sirve.
- **Costo:** lo hecho en el iPhone no aparece en la compu, y viceversa.

## App Store vía iTunes Search API
- `fetch` y, si falla por CORS, JSONP. El ícono se descarga con CORS; si Apple lo bloquea, se pide subirlo a mano.

## Elegidas por el usuario
- Carrusel (portada + interiores), plantillas Campo y Ficha intercambiables, C · Stickers descartada.
- Formatos para Instagram y TikTok (se agregaron 3:4 y 1:1).
- Color automático; marco vectorial; uso en iPhone y en la compu.

## Elegidas por Claude (revisables)
- Preact + Vite + TypeScript, PWA, fuentes dentro del repo.
- En la portada, la "frase" es el campo título de la slide 0; el nombre de la app va en grande.
- Ficha: la portada muestra valoración y precio dentro de la ficha (no como pastillas).
- Móvil: panel debajo de una vista previa fija (no hoja inferior).
- Exportar en iPhone en **dos pasos** (generar → "Guardar en Fotos"): Safari solo permite compartir justo después de un toque, y generar 5 PNG tarda más que eso. En escritorio, .zip directo.
- Inicio carga solo la portada de cada carrusel, reducida a 360 px, para no agotar la memoria de Safari.
- Guardado automático con 350 ms de retraso, más guardado inmediato al ocultar la app.

- Reordenar: arrastrar miniaturas; en táctil, pulsación larga (350 ms) para no romper el scroll de la tira.
- Nº editable por carrusel; el contador de la marca solo avanza (`applyNumber`), nunca retrocede.

## Pendientes conocidos
- Las anotaciones no se dibujan si la captura es horizontal (Ficha), y la UI no avisa.
- La caché de imágenes del editor no se vacía hasta recargar.
