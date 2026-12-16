// Random endpoints, shared by the Cloudflare Worker and the local dev server.
//   GET /api/v1/random            ?tag=a,b  &animated=true|false  &redirect=1
//   GET /api/v1/random-animated   ?tag=a,b                        &redirect=1

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
};

const ROUTE = /^\/api\/v1\/(random|random-animated)\/?$/;

export const isRandomPath = (pathname) => ROUTE.test(pathname);

export function pickRandom(images, params, animatedOnly = false) {
  const tags = (params.get('tag') ?? params.get('tags') ?? '')
    .split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  const animated = animatedOnly ? 'true' : params.get('animated');
  const pool = images.filter((img) =>
    tags.every((t) => img.tags.includes(t)) &&
    (animated === 'true' ? img.animated : animated === 'false' ? !img.animated : true));
  return { pool, tags, image: pool.length ? pool[Math.floor(Math.random() * pool.length)] : null };
}

/** Returns a Response for a random path, or null if the path is not a random endpoint. */
export function randomResponse(url, images) {
  const m = url.pathname.match(ROUTE);
  if (!m) return null;
  const animatedOnly = m[1] === 'random-animated';
  const { image, tags, pool } = pickRandom(images, url.searchParams, animatedOnly);
  const headers = { ...CORS, 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };

  if (!image) {
    return new Response(JSON.stringify({ error: 'No image matches these filters.', tags, animatedOnly }, null, 2), { status: 404, headers });
  }
  const redirect = url.searchParams.get('redirect');
  if (redirect && redirect !== '0' && redirect !== 'false') {
    return new Response(null, { status: 302, headers: { ...CORS, 'Cache-Control': 'no-store', Location: image.url } });
  }
  return new Response(JSON.stringify({ ...image, matches: pool.length }, null, 2), { headers });
}
