// Gallery: the page is pre-rendered at build time; this script adds search,
// tag filters, the viewer dialog and the random button on top.
const $ = (sel) => document.querySelector(sel);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const ANIM = 'animated';
const TOP_TAGS = 14;
const state = { images: [], q: '', tags: new Set(), allTags: false, open: null };
const ui = {
  q: $('#q'), tags: $('#tags'), grid: $('#grid'), status: $('#status'),
  random: $('#random'), led: $('#led-toggle'), toast: $('#toast'), dialog: $('#viewer'),
};
const src = (img) => new URL(img.url).pathname;
const pagePath = (img) => new URL(img.page).pathname;
const tagSort = (a, b) => (a === ANIM ? -1 : b === ANIM ? 1 : a.localeCompare(b));

// ---------- filtering ----------
function matches(img) {
  for (const t of state.tags) if (!img.tags.includes(t)) return false;
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = `${img.title} ${img.id} ${img.tags.join(' ')} ${img.format}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}
const filtered = () => state.images.filter(matches);

// ---------- rendering ----------
function tagButton(tag, count) {
  return el('button', {
    className: tag === ANIM ? 'tag animated' : 'tag', type: 'button',
    ariaPressed: String(state.tags.has(tag)),
    onclick: () => toggleTag(tag),
  }, `#${tag}`, ...(count != null ? [' ', el('small', { textContent: count })] : []));
}

function renderTags() {
  const counts = new Map();
  for (const img of state.images) for (const t of img.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  // "animated" always first, then by frequency
  const sorted = [...counts].sort((a, b) =>
    a[0] === ANIM ? -1 : b[0] === ANIM ? 1 : b[1] - a[1] || a[0].localeCompare(b[0]));
  const visible = state.allTags ? sorted : sorted.filter(([tag], i) => i < TOP_TAGS || state.tags.has(tag));
  const hidden = sorted.length - visible.length;
  ui.tags.replaceChildren(
    ...visible.map(([tag, n]) => el('li', {}, tagButton(tag, n))),
    ...(sorted.length > TOP_TAGS ? [el('li', {}, el('button', {
      className: 'tag more', type: 'button',
      textContent: state.allTags ? 'Show less' : `+ ${hidden} more`,
      onclick: () => { state.allTags = !state.allTags; renderTags(); },
    }))] : []),
  );
}

function card(img) {
  const link = el('a', { className: 'card', href: pagePath(img) },
    el('div', { className: 'frame' }, el('img', {
      className: 'px', src: src(img), loading: 'lazy', width: 64, height: 64,
      alt: `${img.title}: 64×64 pixel art${img.animated ? ' (animated GIF)' : ''}`,
    })),
    ...(img.animated ? [el('span', { className: 'badge', textContent: 'GIF' })] : []),
    el('h3', { textContent: img.title }),
    el('p', { textContent: [...img.tags].sort(tagSort).map((t) => `#${t}`).join(' ') }));
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // allow "open in new tab"
    e.preventDefault();
    openViewer(img);
  });
  return el('li', {}, link);
}

function render() {
  const list = filtered();
  ui.grid.replaceChildren(...(list.length ? list.map(card) : [el('li', { className: 'empty', textContent: 'No images match your filter.' })]));
  const active = state.q || state.tags.size;
  ui.status.replaceChildren(
    `${list.length} of ${state.images.length} images`,
    ...(active ? [el('button', { type: 'button', textContent: 'Clear filters', onclick: clearFilters })] : []),
  );
  renderTags();
  syncUrl();
}

// ---------- actions ----------
function toggleTag(tag) {
  state.tags.has(tag) ? state.tags.delete(tag) : state.tags.add(tag);
  render();
}
function clearFilters() {
  state.q = ''; ui.q.value = ''; state.tags.clear();
  render();
}

function openViewer(img) {
  $('#v-img').src = src(img);
  $('#v-img').alt = img.title;
  $('#v-id').textContent = img.animated ? `Animated GIF · ${img.frames} frames` : 'Pixel art';
  $('#v-title').textContent = img.title;
  $('#v-size').textContent = `${img.width} × ${img.height} px`;
  $('#v-format').textContent = img.format.toUpperCase();
  $('#v-author').textContent = img.author;
  $('#v-added').textContent = img.added;
  $('#v-credit').textContent = `“${img.title}” by ${img.author} (${location.origin})`;
  $('#v-tags').replaceChildren(...[...img.tags].sort(tagSort).map((t) => {
    const b = tagButton(t);
    b.ariaPressed = 'false';
    b.onclick = () => { ui.dialog.close(); state.tags = new Set([t]); render(); scrollTo({ top: ui.q.offsetTop - 24, behavior: 'smooth' }); };
    return el('li', {}, b);
  }));
  const download = $('#v-download');
  download.href = src(img);
  download.download = `${img.id}.${img.format}`;
  download.textContent = `↓ Download ${img.format.toUpperCase()}`;
  $('#v-page').href = pagePath(img);
  $('#v-copy-img').onclick = () => copy(img.url, 'Image URL copied');
  $('#v-copy-api').onclick = () => copy(img.api, 'API URL copied');
  if (!ui.dialog.open) ui.dialog.showModal();
  state.open = img.id;
  syncUrl();
}

function randomImage() {
  const list = filtered().length ? filtered() : state.images;
  const others = list.length > 1 ? list.filter((i) => i.id !== state.open) : list;
  openViewer(others[Math.floor(Math.random() * others.length)]);
}

async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { prompt('Copy this URL:', text); }
}
let toastTimer;
function toast(msg) {
  ui.toast.textContent = msg;
  ui.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 1600);
}

// ---------- URL state (?q=…&tags=a,b&image=id) ----------
function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.tags.size) p.set('tags', [...state.tags].join(','));
  if (ui.dialog.open && state.open) p.set('image', state.open);
  const qs = p.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}
function readUrl() {
  const p = new URLSearchParams(location.search);
  state.q = p.get('q') ?? '';
  ui.q.value = state.q;
  state.tags = new Set((p.get('tags') ?? '').split(',').filter(Boolean));
  return p.get('image');
}

// ---------- LED toggle ----------
function setLed(on) {
  document.body.classList.toggle('led', on);
  ui.led.ariaPressed = String(on);
  localStorage.setItem('led', on ? '1' : '0');
}

// ---------- init ----------
ui.q.addEventListener('input', () => { state.q = ui.q.value.trim(); render(); });
ui.random.addEventListener('click', randomImage);
ui.led.addEventListener('click', () => setLed(!document.body.classList.contains('led')));
$('#v-close').addEventListener('click', () => ui.dialog.close());
ui.dialog.addEventListener('click', (e) => { if (e.target === ui.dialog) ui.dialog.close(); });
ui.dialog.addEventListener('close', () => { state.open = null; syncUrl(); });
setLed(localStorage.getItem('led') !== '0');

try {
  const res = await fetch('/api/v1/images.json');
  if (!res.ok) throw new Error(res.status);
  state.images = (await res.json()).images;
  const openId = readUrl();
  render();
  const img = state.images.find((i) => i.id === openId);
  if (img) openViewer(img);
} catch (err) {
  console.error(err); // pre-rendered gallery stays usable without the API
}
