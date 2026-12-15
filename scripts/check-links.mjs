#!/usr/bin/env node
// Scan every HTML file in dist/ for internal links (href/src/srcset/poster
// values starting with "/") that don't point to a built file or page.
// Usage: pnpm build && pnpm check:links  (exit code 1 if anything is broken)

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

if (!existsSync(dist)) {
  console.error('dist/ not found – run `pnpm build` first.');
  process.exit(2);
}

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const decodeEntities = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));

/** Every internal URL in a page: href, src, poster, and each srcset candidate. */
function internalUrls(html) {
  const urls = [];
  // Skip inline scripts/styles and JSON-LD so code isn't read as links.
  const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  for (const [, attr, , value] of markup.matchAll(/\s(href|src|poster|srcset)\s*=\s*(["'])(.*?)\2/gi)) {
    const candidates = attr.toLowerCase() === 'srcset' ? value.split(',').map((c) => c.trim().split(/\s+/)[0]) : [value];
    for (const raw of candidates) {
      const url = decodeEntities(raw.trim());
      if (url.startsWith('/') && !url.startsWith('//')) urls.push(url);
    }
  }
  return urls;
}

const cache = new Map();

/** Does a URL path resolve to a file in dist/ (directly or as dir/index.html)? */
function exists(url) {
  let path = url.split(/[?#]/)[0];
  if (!path) return true; // pure "#anchor" or "?query" on the same page
  if (cache.has(path)) return cache.get(path);
  let decoded;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    decoded = path;
  }
  const target = join(dist, ...decoded.split('/').filter(Boolean));
  let ok = false;
  try {
    const stat = statSync(target);
    ok = stat.isFile() || (stat.isDirectory() && existsSync(join(target, 'index.html')));
  } catch {
    ok = existsSync(`${target}.html`);
  }
  cache.set(path, ok);
  return ok;
}

const broken = new Map(); // url -> Set(pages)
let pages = 0;
let checked = 0;

for (const file of htmlFiles(dist)) {
  pages++;
  const page = '/' + relative(dist, file).split(sep).join('/').replace(/index\.html$/, '');
  for (const url of internalUrls(readFileSync(file, 'utf8'))) {
    checked++;
    if (!exists(url)) {
      if (!broken.has(url)) broken.set(url, new Set());
      broken.get(url).add(page);
    }
  }
}

console.log(`Checked ${checked} internal links in ${pages} HTML files.`);

if (broken.size === 0) {
  console.log('No broken internal links.');
} else {
  console.log(`\n${broken.size} broken link target(s):\n`);
  for (const [url, from] of [...broken].sort()) {
    const list = [...from];
    console.log(`  ${url}\n    on ${list.slice(0, 5).join(', ')}${list.length > 5 ? ` and ${list.length - 5} more` : ''}`);
  }
  process.exitCode = 1;
}
