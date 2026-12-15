// Export content from the old WordPress site (fslga.lk) into static JSON + local files.
//
//   pnpm export:wp
//
// Writes:
//   src/data/posts.json       all published posts
//   src/data/categories.json  all categories
//   src/data/pages.json       all published pages
//   public/images/YYYY/MM/... every image under wp-content/uploads used in posts/pages
//   public/files/YYYY/MM/...  other uploads used in posts/pages (PDFs, docs, ...)
// and rewrites the wp-content/uploads URLs in the JSON to /images/... or /files/...
//
// Safe to re-run: files that already exist locally are not downloaded again.
// Override the source site with WP_SITE=https://example.com pnpm export:wp

import { mkdir, writeFile, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = (process.env.WP_SITE || 'https://fslga.lk').replace(/\/+$/, '');
const API = `${SITE}/wp-json/wp/v2`;
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CONCURRENCY = 6;
const RETRIES = 3;

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  Accept: 'application/json, */*',
};

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.avif', '.bmp', '.ico']);

// ---------------------------------------------------------------- helpers

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, asJson = true) {
  let lastErr;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) {
        // 4xx (other than 429) won't fix itself on retry
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          throw Object.assign(new Error(`HTTP ${res.status} for ${url}`), { fatal: true });
        }
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return asJson ? { res, data: await res.json() } : { res };
    } catch (err) {
      lastErr = err;
      if (err.fatal || attempt === RETRIES) break;
      await sleep(1000 * attempt);
    }
  }
  throw lastErr;
}

/** Fetch every page of a collection endpoint, using the X-WP-TotalPages header. */
async function fetchAll(endpoint, params = {}) {
  const items = [];
  let page = 1;
  let totalPages = 1;
  do {
    const qs = new URLSearchParams({ per_page: '100', page: String(page), ...params });
    const { res, data } = await fetchWithRetry(`${API}/${endpoint}?${qs}`);
    totalPages = Number(res.headers.get('x-wp-totalpages')) || 1;
    items.push(...data);
    console.log(`  ${endpoint}: page ${page}/${totalPages} (${items.length} items)`);
    page++;
  } while (page <= totalPages);
  return items;
}

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
  laquo: '«', raquo: '»', copy: '©', reg: '®', trade: '™', deg: '°', middot: '·', bull: '•',
};

function decodeEntities(str = '') {
  return str.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? m;
  });
}

function stripHtml(html = '') {
  return decodeEntities(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function pathFromLink(link = '') {
  try {
    return new URL(link).pathname;
  } catch {
    return link;
  }
}

// ------------------------------------------------------- upload rewriting

const host = new URL(SITE).host.replace(/^www\./, '').replace(/\./g, '\\.');
// absolute (http/https, with or without www), protocol-relative, or root-relative uploads URLs
const UPLOAD_RE = new RegExp(
  `(?:https?:)?(?://(?:www\\.)?${host})?/wp-content/uploads/([^\\s"'()<>?#,]+)`,
  'gi',
);

/** relative upload path (as in the URL, still %-encoded) -> local info */
const uploads = new Map();

function registerUpload(relPath) {
  if (!uploads.has(relPath)) {
    const ext = path.extname(relPath).toLowerCase();
    const folder = IMAGE_EXT.has(ext) ? 'images' : 'files';
    uploads.set(relPath, {
      remote: `${SITE}/wp-content/uploads/${relPath}`,
      publicUrl: `/${folder}/${relPath}`,
      folder,
    });
  }
  return uploads.get(relPath).publicUrl;
}

function rewriteString(str) {
  return str.replace(UPLOAD_RE, (_m, rel) => registerUpload(rel));
}

/** Deep-rewrite every string in a JSON-able value. */
function rewriteUploads(value) {
  if (typeof value === 'string') return rewriteString(value);
  if (Array.isArray(value)) return value.map(rewriteUploads);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewriteUploads(v)]));
  }
  return value;
}

// --------------------------------------------------------------- mapping

function featuredImage(item) {
  const media = item._embedded?.['wp:featuredmedia']?.[0];
  if (!media || !media.source_url) return null;
  return {
    url: media.source_url,
    alt: decodeEntities(media.alt_text || ''),
    width: media.media_details?.width ?? null,
    height: media.media_details?.height ?? null,
  };
}

function mapPost(post, catSlugById) {
  return {
    id: post.id,
    slug: post.slug,
    path: pathFromLink(post.link),
    title: decodeEntities(post.title?.rendered),
    date: post.date,
    modified: post.modified,
    excerpt: stripHtml(post.excerpt?.rendered),
    content: post.content?.rendered ?? '',
    categories: (post.categories || []).map((id) => catSlugById.get(id)).filter(Boolean),
    featuredImage: featuredImage(post),
  };
}

function mapPage(page) {
  return {
    id: page.id,
    slug: page.slug,
    path: pathFromLink(page.link),
    parent: page.parent,
    title: decodeEntities(page.title?.rendered),
    date: page.date,
    modified: page.modified,
    content: page.content?.rendered ?? '',
    featuredImage: featuredImage(page),
  };
}

function mapCategory(cat) {
  return {
    id: cat.id,
    slug: cat.slug,
    name: decodeEntities(cat.name),
    description: decodeEntities(cat.description || ''),
    parent: cat.parent,
    count: cat.count,
  };
}

// -------------------------------------------------------------- download

async function exists(file) {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
}

function localPathFor(relPath, folder) {
  const segments = relPath.split('/').map((s) => {
    let d;
    try {
      d = decodeURIComponent(s);
    } catch {
      d = s;
    }
    if (!d || d === '.' || d === '..' || /[\\:*?"<>|]/.test(d)) throw new Error(`unsafe path: ${relPath}`);
    return d;
  });
  return path.join(PUBLIC_DIR, folder, ...segments);
}

async function downloadOne(relPath, info) {
  const dest = localPathFor(relPath, info.folder);
  if (await exists(dest)) return 'skipped';
  const { res } = await fetchWithRetry(info.remote, false);
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.part`;
  await writeFile(tmp, buf);
  await rename(tmp, dest);
  return 'downloaded';
}

async function downloadAll() {
  const entries = [...uploads.entries()];
  const stats = { downloaded: 0, skipped: 0, failed: [] };
  let i = 0;
  let done = 0;
  async function worker() {
    while (i < entries.length) {
      const [rel, info] = entries[i++];
      try {
        stats[await downloadOne(rel, info)]++;
      } catch (err) {
        stats.failed.push({ url: info.remote, error: err.message });
      }
      done++;
      if (done % 25 === 0 || done === entries.length) console.log(`  files: ${done}/${entries.length}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return stats;
}

// ------------------------------------------------------------------ main

async function writeJson(name, data) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(path.join(DATA_DIR, name), JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`  wrote src/data/${name}`);
}

async function main() {
  console.log(`Exporting from ${API}\n`);

  console.log('Fetching categories...');
  const categories = (await fetchAll('categories', { hide_empty: 'false' })).map(mapCategory);
  const catSlugById = new Map(categories.map((c) => [c.id, c.slug]));

  console.log('Fetching posts...');
  const rawPosts = await fetchAll('posts', { _embed: 'wp:featuredmedia', status: 'publish' });
  console.log('Fetching pages...');
  const rawPages = await fetchAll('pages', { _embed: 'wp:featuredmedia', status: 'publish' });

  const posts = rewriteUploads(
    rawPosts.map((p) => mapPost(p, catSlugById)).sort((a, b) => b.date.localeCompare(a.date)),
  );
  const pages = rewriteUploads(rawPages.map(mapPage));

  console.log('\nWriting JSON...');
  await writeJson('categories.json', categories);
  await writeJson('posts.json', posts);
  await writeJson('pages.json', pages);

  console.log(`\nDownloading ${uploads.size} upload files...`);
  const stats = await downloadAll();

  console.log('\nDone.');
  console.log(`  categories: ${categories.length}`);
  console.log(`  posts:      ${posts.length}`);
  console.log(`  pages:      ${pages.length}`);
  console.log(`  files:      ${stats.downloaded} downloaded, ${stats.skipped} already present, ${stats.failed.length} failed`);
  if (stats.failed.length) {
    const report = path.join(ROOT, 'scripts', 'export-wp-failed.json');
    await writeFile(report, JSON.stringify(stats.failed, null, 2) + '\n', 'utf8');
    console.log(`  failed downloads listed in scripts/export-wp-failed.json (re-run to retry)`);
  }
}

main().catch((err) => {
  console.error('\nExport failed:', err.message);
  if (/HTTP 40[13]/.test(err.message)) {
    console.error('The REST API looks blocked. Ask for WP admin access and use Tools > Export instead.');
  }
  process.exit(1);
});
