# Pixel Frames

Free 64×64 pixel art and animated GIFs for iDotMatrix and other LED pixel displays, live at **https://pixelart.foofoo.foo**.

* Gallery with search, tag filters (the `animated` tag is highlighted and shown first), a random button and a page per image
* Static JSON API on GitHub Pages, plus a Cloudflare Worker for `/api/v1/random` and `/api/v1/random-animated`
* SEO and AI-friendly: pre-rendered HTML, sitemap with images, JSON-LD (ImageObject with license), Open Graph, `llms.txt`
* No npm dependencies: build, PNG/GIF encoder and dev server are plain Node.js

## Quick start

```bash
npm run dev        # build with local URLs + serve on http://localhost:4173 (incl. random endpoints)
```

| Command | What it does |
|---|---|
| `npm run build` | Validates all images, builds site + API into `dist/` with production URLs |
| `npm run build:local` | Same, with `http://localhost:4173` URLs |
| `npm run serve` | Serves `dist/` locally and emulates the Worker's random endpoints |
| `npm run dev` | `build:local` + `serve` |
| `npm run samples` | Regenerates the procedural images in `images/` (`scripts/generate-samples.mjs` + `scripts/samples/`) |
| `npm run worker:deploy` | Deploys the Cloudflare Worker (needs `wrangler login`) |

## Adding an image

1. Put a **64×64** PNG or GIF into `images/`, e.g. `images/my-robot.gif`.
2. Add an entry to `data/images.json`:
   ```json
   { "id": "my-robot", "file": "my-robot.gif", "title": "My Robot",
     "tags": ["animated", "robots", "retro"], "author": "Your Name", "added": "2026-12-17" }
   ```
3. Run `npm run build`. It fails with a clear message for wrong sizes, missing metadata, duplicate IDs or images without an entry. The `animated` tag is added automatically to animated GIFs, and the build rejects it on still images.

## Project layout

```
images/              source images (exactly 64×64, PNG or GIF)
data/images.json     metadata: id, title, tags, author, date (hand-made images)
data/generated.json  metadata written by scripts/samples/ (every data/*.json is merged)
site/pages/          page content (rendered into the layout at build time)
site/public/         CSS + JS, copied as-is
scripts/build.mjs    validation, pages, API, previews, sitemap, llms.txt → dist/
scripts/lib/         PNG/GIF encoder+decoder, HTML templates
worker/              Cloudflare Worker for the random endpoints
docs/DEPLOYMENT.md   GitHub Pages + Cloudflare setup
```

## API

| Endpoint | |
|---|---|
| `/api/v1/random` | random image (`?tag=a,b`, `?animated=true\|false`, `?redirect=1`) |
| `/api/v1/random-animated` | random animated GIF (`?tag=`, `?redirect=1`) |
| `/api/v1/images.json` | all images |
| `/api/v1/images/{id}.json` | one image |
| `/api/v1/tags.json`, `/api/v1/tags/{tag}.json` | tags / images per tag |
| `/api/v1/daily.json` | image of the day |

## Deployment

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

## License

Images: [LICENSE.md](LICENSE.md). They are free for personal use, and commercial use requires attribution.
