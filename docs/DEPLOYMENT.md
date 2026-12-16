# Deployment: GitHub Pages + Cloudflare

```
                    ┌──────────────── Cloudflare (DNS + proxy, zone foofoo.foo) ───────────────┐
browser / device ──▶│ pixelart.foofoo.foo/api/v1/random*  ──▶  Worker "pixelart-random"        │
                    │ pixelart.foofoo.foo/*  (everything else) ──────────────┐                 │
                    └────────────────────────────────────────────────────────┼─────────────────┘
                                                                             ▼
                                                     GitHub Pages (keschyfoo/pixel-frames)
                                                     static site + /api/v1/*.json
```

* **GitHub Pages** hosts everything static: website, images, JSON API, sitemap and llms.txt. It rebuilds on every push and once a day.
* **Cloudflare** handles DNS and HTTPS for `pixelart.foofoo.foo`. The **Worker** only answers the two dynamic endpoints `/api/v1/random` and `/api/v1/random-animated`. It reads `images.json` from the site, so new images show up automatically. The Free plan includes 100,000 requests per day.

---

## 1. GitHub Pages

1. Push the repo to GitHub (`keschyfoo/pixel-frames`, branch `main`).
2. In the repository, open **Settings → Pages**:
   * Under **Build and deployment**, set **Source** to **GitHub Actions**.
   * Set **Custom domain** to `pixelart.foofoo.foo` and save.
3. Recommended: in your **GitHub account settings → Pages → Verified domains**, verify `foofoo.foo` (GitHub shows a TXT record for Cloudflare DNS). This prevents domain takeover.
4. The workflow `.github/workflows/deploy.yml` builds with `url` from `site.config.json` (`https://pixelart.foofoo.foo`).

## 2. Cloudflare DNS

In the Cloudflare dashboard, open the zone **foofoo.foo → DNS → Records** and add:

| Type  | Name       | Target                | Proxy |
|-------|------------|-----------------------|-------|
| CNAME | `pixelart` | `keschyfoo.github.io` | first **DNS only** (grey), later **Proxied** (orange) |

Order matters for the HTTPS certificate:

1. Create the record as **DNS only**. Wait until GitHub shows "DNS check successful" under Settings → Pages and has issued the certificate. Then enable **Enforce HTTPS**.
2. Switch the record to **Proxied**. The Worker only runs for proxied records.
3. Under **SSL/TLS → Overview**, set the mode to **Full (strict)**. GitHub's certificate is valid, so strict works.

> To renew the certificate GitHub has to reach the domain directly. If renewal ever fails, switch to DNS only for a short time.

## 3. Cloudflare Worker (random endpoints)

`worker/wrangler.toml` already contains the route `pixelart.foofoo.foo/api/v1/random*` for the zone `foofoo.foo`.

**Manually (once, or after changes):**

```bash
cd worker
npx wrangler login      # opens browser, sign in to Cloudflare
npx wrangler deploy
```

**Automatically through GitHub Actions** (`.github/workflows/worker.yml`, runs on changes in `worker/`):

1. In Cloudflare, go to **My Profile → API Tokens → Create Token** and use the template **"Edit Cloudflare Workers"**. Limit it to your account and the zone `foofoo.foo`.
2. In GitHub, go to **Settings → Secrets and variables → Actions**:
   * Secret `CLOUDFLARE_API_TOKEN`: the token
   * Secret `CLOUDFLARE_ACCOUNT_ID`: shown in the Cloudflare dashboard sidebar
   * Variable `CLOUDFLARE_WORKER_ENABLED` = `true`

**Test:**

```bash
curl https://pixelart.foofoo.foo/api/v1/random
curl https://pixelart.foofoo.foo/api/v1/random-animated?tag=cat
curl -sIL "https://pixelart.foofoo.foo/api/v1/random?redirect=1" | grep -i location
```

## 4. Cloudflare settings that matter for SEO / AI

* **Security → Bots / AI Crawl Control**: Cloudflare can block AI crawlers (GPTBot, ClaudeBot, PerplexityBot …) by default. If the site should show up in AI answers, **allow** them. Also leave "Managed robots.txt" **off**, since the repo ships its own `robots.txt`.
* **Caching**: Keep the defaults. GitHub Pages sends `Cache-Control: max-age=600`. The random endpoints send `no-store`.
* **Speed → Optimization**: Enabling Brotli and HTTP/3 helps with Core Web Vitals.

## 5. After going live

* Submit `https://pixelart.foofoo.foo/sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools**. Bing also feeds ChatGPT search and Copilot.
* Use the URL inspection tool on one image page (`/art/cat/`) to check that structured data (ImageObject with license) is recognized.
