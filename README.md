# Mock

Editor web para crear carruseles de Instagram y TikTok que recomiendan apps de iPhone. Las capturas se montan en un **iPhone 16 dibujado a escala real**, con dos plantillas (Campo y Ficha) y cuatro formatos (9:16, 4:5, 3:4 y 1:1).

- Funciona en el iPhone (Safari, instalable) y en la compu.
- Busca la app en la App Store y llena ícono, categoría, precio y valoración.
- Exporta PNG de 1080 px: en el iPhone a Fotos, en la compu en .zip.
- Todo se guarda en tu navegador; no hay servidor ni cuentas.

## Publicar en GitHub Pages
1. Haz merge a `main`.
2. En el repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada push a `main` corre pruebas, compila y publica en `https://<usuario>.github.io/mock/`.

## Desarrollo
```bash
npm install
npm run dev     # http://localhost:5173/mock/
npm test        # pruebas unitarias
npm run e2e     # pruebas en navegador (Chromium)
npm run build
```

Documentación del proyecto (formato Obsidian): [`docs/kb/index.md`](docs/kb/index.md).
