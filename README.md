<p align="center"><img src="public/icon.svg" width="96" alt="Mock icon"></p>

<h1 align="center">Mock</h1>

<p align="center">Instagram and TikTok carousels to recommend iPhone apps.</p>

<p align="center"><a href="https://sergionvte.github.io/mock/"><b>Open Mock</b></a> · English · <a href="README.es.md">Español</a></p>

<p align="center"><img src="docs/imagenes/plantillas.png" width="760" alt="A cover and an inner slide in each template: Campo, in color, and Ficha, like a data sheet"></p>

Mock is a web editor that places your screenshots on an iPhone 16 drawn to scale and turns them into images ready to post. It works on the computer and on the iPhone, where you can add it to the Home Screen. **The app is only in Spanish.**

## How to use it

1. **Find the app** in the App Store. Its icon, category, price and rating are filled in for you; you can also type them.
2. **Choose from 1 to 5 screenshots.** The first one is the cover.
3. **Write the texts** and add arrows, circles or notes by tapping the screenshot.
4. **Pick a template, a format and the iPhone’s color.**
5. **Export.** On the iPhone, the images go to Photos; on the computer, you get a .zip.

## What it does

| | |
|---|---|
| **Templates** | *Campo*, with large text on the color of the app’s icon, and *Ficha*, in the style of a data sheet with numbered notes |
| **Formats** | 9:16 for Stories, Reels and TikTok, and 4:5, 3:4 and 1:1 for posts. All 1080 px wide |
| **iPhone** | Black, white, pink, teal and ultramarine |
| **Your brand** | Username, series name, post number and App Store country |

- What you see is exactly what gets exported.
- If a text doesn’t fit, the editor tells you instead of cutting it.
- Everything saves on its own.

## Privacy

Carousels and screenshots stay in your browser; there are no accounts or server. It only connects to Apple, to search the App Store and download the icon.

## Known limitations

- What you make on the iPhone doesn’t appear on the computer, or the other way around.
- In *Ficha*, notes aren’t drawn on landscape screenshots.
- Without a connection, everything works except the App Store search.

## Development

TypeScript, Preact, Vite and Canvas. You need Node 22 or later.

```bash
npm install
npm run dev     # http://localhost:5173/mock/
npm test        # unit tests
npm run build
```

`npm run e2e` runs the browser tests; it also needs [Playwright](https://playwright.dev), which isn’t included in the project’s dependencies.

| Folder | What it does |
|---|---|
| `src/model/` | Data types and default values |
| `src/device/` | Measurements of the iPhone 16 |
| `src/render/` | Templates, formats, text and marks |
| `src/appstore/` | App Store search |
| `src/storage/` | Saving in the browser |
| `src/export/` | PNG, share sheet and .zip |
| `src/ui/` | Interface |

[`docs/kb/`](docs/kb/index.md) explains the architecture, the templates and the decisions (in Spanish). Every push to `main` runs the unit tests, builds and publishes with GitHub Pages.

## License

No license has been chosen yet. As long as there’s no `LICENSE` file, all rights are reserved. Mock isn’t affiliated with Apple, Instagram or TikTok.

---

One of [my tools](https://github.com/sergionvte/tools).
