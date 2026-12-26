# Merry Movie Marathon

A dependency-free HTML, CSS, and JavaScript starter for a Christmas movie tracker.

## Run locally

Unzip the folder, then open index.html in your browser, or run a local development server from the folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Files

- index.html: page structure and forms
- style.css: candy cane theme and responsive layout
- posters.js: original poster drawings, poster colors, and which movie gets which drawing
- app.js: movie data, string lights, ratings, search, filters, editing, import/export
- pillar.svg, garland.svg: the candy cane columns and evergreen garland
- fonts/: League Gothic and Inter Tight (both SIL Open Font License)

The starting list is seedNames and seed in app.js. Changes are saved in localStorage, so each browser keeps its own list. There is no backend or build step.

## Deploy to GitHub Pages

1. Push these files to the main branch of a public repo, with index.html at the top level.
2. Open Settings > Pages, choose Deploy from a branch, then main and / (root).
