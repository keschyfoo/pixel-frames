// Local preview of /dist, including the random endpoints of the Cloudflare Worker.
// Run: npm run dev   (builds with local URLs, then serves on http://localhost:4173)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORS, randomResponse } from '../worker/src/random.js';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.env.PORT) || 4173;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml', '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // Same logic as the Worker in production
  const images = JSON.parse(await readFile(join(DIST, 'api/v1/images.json'), 'utf8')).images;
  const random = randomResponse(url, images);
  if (random) {
    res.writeHead(random.status, Object.fromEntries(random.headers));
    return res.end(await random.text());
  }

  const path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(DIST, path);
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', ...CORS });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(join(DIST, '404.html')).catch(() => '404 Not Found'));
  }
}).listen(PORT, () => console.log(`Serving dist/ on http://localhost:${PORT}`));
