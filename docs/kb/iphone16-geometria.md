---
tipo: referencia
proyecto: mock
tags: [mock, iphone, geometria]
---
# Geometría del iPhone 16

Unidades: px de pantalla a 460 ppi. Código: `src/device/iphone16.ts`.

| Elemento | Valor | Fuente |
|---|---|---|
| Pantalla | 1179 × 2556 | Apple / blueprint |
| Esquina de pantalla | curva continua (~55 pt); perfil medido fila por fila | blueprint ShareShot |
| Dynamic Island | x 403–776, y 34–144 (373 × 110) | blueprint |
| Bisel (pantalla → borde) | 58.5 px | 71.6 × 147.6 mm a 460 ppi |
| Cuerpo | 1296 × 2673 | idem |
| Banda de aluminio visible | 14 px | estimado |
| Botones | Action, Vol+, Vol− (izq.); lateral y Camera Control (der.) | aprox. ±1 mm |

## Cómo se obtuvo la esquina
- Los blueprints de ShareShot marcan con rayado lo que queda oculto. Se midió, para cada fila 0–165, dónde empieza la zona visible (escaneando desde dentro para no confundirse con el rayado) y se limpió el ruido.
- Un *squircle* genérico (figma-squircle) daba hasta 5 px de error, así que se usa la tabla medida tal cual. Ver [[decisiones#Esquinas medidas en vez de squircle]].
- El cuerpo y el cristal son desplazamientos (offset) de esa misma curva: esquinas concéntricas, como el teléfono real.
- Prueba: `e2e/corner-profile.spec.mjs` rasteriza el recorte y exige ±3 px en las filas 0, 1, 2, 5 y 10.

> Los blueprints **no** se versionan (repo público). Solo se guardan los números.
