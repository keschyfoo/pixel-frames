// Cloudflare Worker: adds dynamic random endpoints in front of the static
// GitHub Pages site. Only /api/v1/random* is routed here (see wrangler.toml);
// everything else is served by GitHub Pages directly.
import { CORS, isRandomPath, randomResponse } from './random.js';

const TTL = 5 * 60 * 1000; // re-read the image list at most every 5 minutes per isolate
let cache = { at: 0, images: null };

async function loadImages(env, origin) {
  if (cache.images && Date.now() - cache.at < TTL) return cache.images;
  const source = env.IMAGES_URL || `${origin}/api/v1/images.json`;
  const res = await fetch(source, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!res.ok) throw new Error(`images.json responded ${res.status}`);
  cache = { at: Date.now(), images: (await res.json()).images };
  return cache.images;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!isRandomPath(url.pathname)) return fetch(request); // not ours → pass through to GitHub Pages
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: CORS });

    try {
      return randomResponse(url, await loadImages(env, url.origin));
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Image list unavailable', detail: String(err.message ?? err) }), {
        status: 502, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
  },
};
