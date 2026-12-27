<p align="center"><img src="public/icon.svg" width="96" alt="Icono de Mock"></p>

<h1 align="center">Mock</h1>

<p align="center">Carruseles de Instagram y TikTok para recomendar apps de iPhone.</p>

<p align="center"><a href="https://sergionvte.github.io/mock/"><b>Abrir Mock</b></a> · <a href="README.md">English</a> · Español</p>

<p align="center"><img src="docs/imagenes/plantillas.png" width="760" alt="Portada e interior de cada plantilla: Campo, a color, y Ficha, con los datos de la app"></p>

Mock es un editor web que monta tus capturas en un iPhone 16 dibujado a escala y las convierte en imágenes listas para publicar. Funciona en el ordenador y en el iPhone, donde puedes añadirlo a la pantalla de inicio. Solo está en español.

## Cómo se usa

1. **Busca la app** en la App Store. El icono, la categoría, el precio y la valoración se rellenan solos; también puedes escribirlos.
2. **Elige de 1 a 5 capturas.** La primera es la portada.
3. **Escribe los textos** y añade flechas, círculos o anotaciones tocando la captura.
4. **Elige plantilla, formato y color del iPhone.**
5. **Exporta.** En el iPhone, las imágenes van a Fotos; en el ordenador, a un .zip.

## Qué hace

| | |
|---|---|
| **Plantillas** | *Campo*, con texto grande sobre el color del icono, y *Ficha*, con los datos de la app y anotaciones numeradas |
| **Formatos** | 9:16 para Stories, Reels y TikTok, y 4:5, 3:4 y 1:1 para publicaciones. Todos de 1080 px de ancho |
| **iPhone** | Negro, blanco, rosa, verde azulado y ultramar |
| **Tu marca** | Usuario, nombre de la serie, número de publicación y país de la App Store |

- Lo que ves es exactamente lo que se exporta.
- Si un texto no cabe, el editor avisa en lugar de cortarlo.
- Todo se guarda solo.

## Privacidad

Los carruseles y las capturas se quedan en tu navegador; no hay cuentas ni servidor. Solo se conecta a Apple, para buscar en la App Store y descargar el icono.

## Límites conocidos

- Lo que haces en el iPhone no aparece en el ordenador, y al revés.
- En *Ficha*, las anotaciones no se dibujan en capturas horizontales.
- Sin conexión funciona todo menos la búsqueda en la App Store.

## Desarrollo

TypeScript, Preact, Vite y Canvas. Necesitas Node 22 o posterior.

```bash
npm install
npm run dev     # http://localhost:5173/mock/
npm test        # pruebas unitarias
npm run build
```

`npm run e2e` pasa las pruebas en navegador; necesita además [Playwright](https://playwright.dev), que no está entre las dependencias del proyecto.

| Carpeta | Qué hace |
|---|---|
| `src/model/` | Tipos de datos y valores por defecto |
| `src/device/` | Medidas del iPhone 16 |
| `src/render/` | Plantillas, formatos, texto y marcas |
| `src/appstore/` | Búsqueda en la App Store |
| `src/storage/` | Guardado en el navegador |
| `src/export/` | PNG, menú de compartir y .zip |
| `src/ui/` | Interfaz |

[`docs/kb/`](docs/kb/index.md) explica la arquitectura, las plantillas y las decisiones. Cada subida a `main` pasa las pruebas unitarias, compila y publica con GitHub Pages.

## Licencia

Todavía no se ha elegido una. Mientras no haya un archivo `LICENSE`, se reservan todos los derechos. Mock no está afiliado a Apple, Instagram ni TikTok.

---

Una de [mis herramientas](https://github.com/sergionvte/tools/blob/main/README.es.md).
