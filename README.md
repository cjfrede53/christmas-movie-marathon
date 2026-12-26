# Movie Marathon

A Christmas movie checklist anyone can use. Enter your name, check off movies, rate them out of 10, and see movies watched, movies left, average rating and minutes watched.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## How it works

- **No backend.** Each person's name and list are saved in their own browser with localStorage.
- **Runtimes.** The 26 starting movies have runtimes built in. When you add another movie, `runtimes.js` looks it up on Wikidata, which needs no API key. You can edit any runtime by hand.

## Files

- `index.html`: page structure and forms
- `style.css`: candy cane theme and responsive layout
- `app.js`: starting list, checklist, stats, string lights, import and export
- `runtimes.js`: the Wikidata lookup
- `pillar.svg`, `garland.svg`: candy cane columns and evergreen garland
- `fonts/`: Mountains of Christmas (Apache License 2.0) and Inter Tight (SIL Open Font License)

## Deploy to GitHub Pages

Push to `main`, then choose Settings > Pages > Deploy from a branch > main, / (root).
