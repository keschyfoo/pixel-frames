// HTML templates shared by all pages. Pages are rendered at build time,
// so search engines and AI crawlers see the full content without JavaScript.

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const PINK = '#ff5fa8';
const LOGO = `<svg viewBox="0 0 3 3" aria-hidden="true"><rect x="0" y="0" width="1" height="1" fill="${PINK}"/><rect x="2" y="0" width="1" height="1" fill="#ececf1"/><rect x="1" y="1" width="1" height="1" fill="${PINK}"/><rect x="0" y="2" width="1" height="1" fill="#ececf1"/><rect x="2" y="2" width="1" height="1" fill="${PINK}"/></svg>`;
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 3" shape-rendering="crispEdges"><rect width="3" height="3" fill="#0d0d10"/>` +
  LOGO.replace(/<\/?svg[^>]*>/g, '') + '</svg>');

const NAV = [
  ['/', 'Gallery', 'gallery'],
  ['/api.html', 'API', 'api'],
  ['/license.html', 'License', 'license'],
];

/** Full HTML page. */
export function layout({ site, path, title, description, active, body, jsonLd = [], image, scripts = '', bodyClass = '' }) {
  const url = site.url + path;
  const fullTitle = path === '/' ? `${site.name} — ${site.tagline}` : `${title} — ${site.name}`;
  const og = image ?? { url: `${site.url}/og.png`, width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0d0d10">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(og.url)}">
  <meta property="og:image:width" content="${og.width}">
  <meta property="og:image:height" content="${og.height}">
  <meta property="og:image:alt" content="${esc(og.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${FAVICON}">
  <link rel="sitemap" type="application/xml" href="/sitemap.xml">
  <link rel="alternate" type="application/json" title="${esc(site.name)} API" href="/api/v1/images.json">
  <link rel="stylesheet" href="/style.css">
${jsonLd.map((d) => `  <script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
  <header class="top">
    <div class="wrap">
      <a class="logo" href="/">${LOGO}${esc(site.name)}</a>
      <nav>
${NAV.map(([href, label, key]) => `        <a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`).join('\n')}
      </nav>
    </div>
  </header>

${body}

  <footer>
    <div class="wrap">
      <p class="license"><strong>All images are free for personal use.</strong> Commercial use is allowed with attribution. <a href="/license.html">Read the license →</a></p>
      <p class="meta"><a href="/api.html">JSON API</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://github.com/keschyfoo/pixel-frames">GitHub</a></p>
    </div>
  </footer>
${scripts}
</body>
</html>
`;
}

const tagOrder = (animatedTag) => (a, b) => (a === animatedTag ? -1 : b === animatedTag ? 1 : a.localeCompare(b));

/** One gallery card. Same markup is produced client-side in app.js. */
export function card(img, animatedTag) {
  const tags = [...img.tags].sort(tagOrder(animatedTag)).map((t) => `#${t}`).join(' ');
  return `<li><a class="card" href="${img.path}" data-id="${esc(img.id)}">` +
    `<div class="frame"><img class="px" src="${img.src}" alt="${esc(img.title)}: 64×64 pixel art${img.animated ? ' (animated GIF)' : ''}" width="64" height="64" loading="lazy"></div>` +
    (img.animated ? '<span class="badge">GIF</span>' : '') +
    `<h3>${esc(img.title)}</h3><p>${esc(tags)}</p></a></li>`;
}

export function tagChip(tag, count, animatedTag) {
  const cls = tag === animatedTag ? 'tag animated' : 'tag';
  return `<li><a class="${cls}" href="/?tags=${encodeURIComponent(tag)}">#${esc(tag)} <small>${count}</small></a></li>`;
}

/** Detail page for a single image (/art/{id}/). */
export function artPage({ site, img, related, animatedTag, licenseUrl }) {
  const credit = `“${img.title}” by ${img.author} (${site.url})`;
  const tags = [...img.tags].sort(tagOrder(animatedTag));
  const kind = img.animated ? 'animated GIF' : 'PNG';
  const description = `${img.title}: free 64×64 pixel art ${kind} for iDotMatrix and LED pixel displays. Tags: ${tags.join(', ')}. Free for personal use.`;
  const body = `  <main class="wrap">
    <article class="art">
      <p class="crumbs"><a href="/">Gallery</a> / <span>${esc(img.title)}</span></p>
      <div class="art-grid">
        <div class="frame big"><img class="px" src="${img.src}" alt="${esc(img.title)}: 64×64 pixel art ${kind}" width="64" height="64"></div>
        <div>
          <p class="eyebrow">${img.animated ? 'Animated GIF' : 'Pixel art'} · 64 × 64</p>
          <h1>${esc(img.title)}</h1>
          <ul class="tags">${tags.map((t) => `<li><a class="tag${t === animatedTag ? ' animated' : ''}" href="/?tags=${encodeURIComponent(t)}">#${esc(t)}</a></li>`).join('')}</ul>
          <dl>
            <dt>Size</dt><dd>${img.width} × ${img.height} px</dd>
            <dt>Format</dt><dd>${img.format.toUpperCase()}${img.animated ? ` · ${img.frames} frames` : ''}</dd>
            <dt>Author</dt><dd>${esc(img.author)}</dd>
            <dt>Added</dt><dd><time datetime="${img.added}">${img.added}</time></dd>
            <dt>API</dt><dd><a href="${img.api}">${esc(img.api.replace(site.url, ''))}</a></dd>
          </dl>
          <div class="actions">
            <a class="btn primary" href="${img.src}" download="${esc(img.id)}.${img.format}">↓ Download ${img.format.toUpperCase()}</a>
            <a class="btn" href="${img.preview}" download="${esc(img.id)}-512.png">↓ 512 px preview</a>
          </div>
          <p class="note">Free for personal use. Commercial use requires attribution, e.g.: <code>${esc(credit)}</code> · <a href="/license.html">License</a></p>
        </div>
      </div>
${related.length ? `      <h2 class="section">More like this</h2>
      <ul class="grid">${related.map((r) => card(r, animatedTag)).join('')}</ul>` : ''}
    </article>
  </main>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      name: img.title,
      description,
      contentUrl: img.url,
      thumbnailUrl: img.preview,
      url: img.page,
      encodingFormat: `image/${img.format}`,
      width: img.width,
      height: img.height,
      keywords: tags.join(', '),
      datePublished: img.added,
      creator: { '@type': 'Person', name: img.author },
      creditText: credit,
      copyrightNotice: `© ${img.author}`,
      license: licenseUrl,
      acquireLicensePage: licenseUrl,
      isAccessibleForFree: true,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Gallery', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: img.title, item: img.page },
      ],
    },
  ];

  return layout({
    site, path: `/art/${img.id}/`, title: `${img.title}: 64×64 pixel art ${kind}`, description, active: 'gallery', body, jsonLd,
    image: { url: img.preview, width: 512, height: 512, alt: `${img.title}: 64×64 pixel art` },
    bodyClass: 'led',
  });
}
