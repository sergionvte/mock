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
- Portada: serie · Nº · regla · ícono + nombre · frase · datos (Categoría, Precio, Valoración, Requiere iOS, o Desarrollador si falta algo) · teléfono.
- Interior: `Nº · APP` · título · texto · pastillas recuadradas · teléfono a la izquierda y hasta 3 anotaciones con punto, guía y número.
- Los datos vacíos se ocultan.

## Elementos
Valoración y precio (solo si hay dato), flecha y círculo (se colocan tocando la captura). Apagados por defecto.

## Textos que no caben
`fitText` reduce el tamaño hasta un mínimo. Si aun así no cabe, el editor muestra un aviso; nunca se recorta en silencio.
