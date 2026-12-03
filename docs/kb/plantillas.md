---
tipo: referencia
proyecto: mock
tags: [mock, diseño, plantillas]
---
# Plantillas y formatos

## Formatos
| Formato | Lienzo | Uso |
|---|---|---|
| 9:16 | 1080 × 1920 | Stories, Reels, TikTok |
| 4:5 | 1080 × 1350 | Post de Instagram |
| 3:4 | 1080 × 1440 | Grid de Instagram (2025+) |
| 1:1 | 1080 × 1080 | Cuadrado |

En 4:5 y 1:1 la portada pasa a dos columnas. Las cajas están en `src/render/layout.ts`; `tests/layout.test.ts` comprueba que nada se salga ni se solape y que, en interiores, el teléfono mida ≥ 55% del alto.

## A · Campo
- Fondo: color del ícono (auto, aclarado con contraste ≥ 4.5) o color manual.
- Bricolage Grotesque 800 para lo grande y 500 para lo chico.
- Portada: serie · @usuario · ícono · nombre gigante · frase · pastillas · teléfono que sale por abajo.
- Interior: `n / total` · título · texto · pastillas · teléfono.

## B · Ficha
- Fondo neutro #ECEEF1 con tinta #111418; Instrument Sans + IBM Plex Mono.
- Portada: serie · Nº · regla · ícono + nombre · frase · datos · teléfono.
- Datos: el usuario elige cuáles mostrar en Estilo → Datos en la ficha (`Carousel.fichaFields`; por defecto Categoría, Precio, Valoración y Requiere iOS; Desarrollador apagado). Un dato elegido pero vacío no se dibuja.
  - Columna ancha (9:16, 3:4): 1–3 datos en una fila, 4 en 2×2 y 5 en 3+2.
  - Columna angosta (4:5, 1:1): uno por fila; si no caben, dos columnas.
  - Todos los valores usan el mismo tamaño de letra.
  - En 9:16 y 3:4, con menos datos la regla sube y el teléfono crece para llenar el espacio.
  - Lógica en `src/render/fichaData.ts` (tests en `tests/ficha.test.ts`).
- Interior: `Nº · APP` · título · texto · pastillas recuadradas · teléfono a la izquierda y hasta 3 anotaciones con punto, guía y número.
- Por slide se puede **centrar el teléfono** (`Slide.centerPhone`), solo si la slide no tiene anotaciones. Centrado crece hasta el margen inferior para aprovechar el espacio. Si después se agregan, vuelve a la izquierda. Lógica: `fichaDetailPhone` en `src/render/fichaData.ts`.
- Los datos vacíos se ocultan.

## Elementos
- Valoración y precio: solo si hay dato. Apagados por defecto.
- Flecha y círculo: se colocan tocando la captura, se **arrastran** para moverlos y cada uno puede llevar **texto** (`Mark.label`).
  - Si hay columna libre junto al teléfono (≥220 px, p. ej. Ficha), el texto va ahí, a la altura libre más cercana al punto, sin pisar títulos ni notas.
  - Si hay espacio a ambos lados, va del lado más cercano al punto.
  - Si no, va como etiqueta (pastilla) junto al punto, hacia el lado con más espacio y sin taparlo.
  - La flecha sale del texto y apunta al punto; sin texto, llega desde el lado con más espacio. El círculo lleva una guía al texto.
  - Lógica en `src/render/marks.ts` (probada en `tests/marks.test.ts`).
- Las anotaciones de Ficha también se arrastran.

## Textos que no caben
`fitText` reduce el tamaño hasta un mínimo. Si aun así no cabe, el editor muestra un aviso; nunca se recorta en silencio.
