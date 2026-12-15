import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * WordPress saved smaller copies of every upload next to the original
 * (photo-300x200.jpg, photo-768x512.jpg …), and they were exported to
 * public/images with it. Originals are often multi-MB PNGs, so cards and
 * featured images should use these copies through srcset.
 */

const publicDir = join(process.cwd(), 'public');
const dirCache = new Map<string, string[]>();

function filesIn(dir: string) {
  if (!dirCache.has(dir)) {
    try {
      dirCache.set(dir, readdirSync(join(publicDir, dir)));
    } catch {
      dirCache.set(dir, []);
    }
  }
  return dirCache.get(dir)!;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export interface ResponsiveImage {
  src: string;
  srcset?: string;
}

/**
 * The resized copies of a local upload, as `src` (the smallest copy at
 * least `minWidth` wide, else the largest) + `srcset`. Returns the URL
 * unchanged for anything that isn't a /images/ upload or has no copies.
 */
export function responsiveImage(url: string, minWidth = 768): ResponsiveImage {
  if (!url.startsWith('/images/')) return { src: url };
  const slash = url.lastIndexOf('/');
  const dir = url.slice(0, slash);
  let name: string;
  try {
    name = decodeURIComponent(url.slice(slash + 1));
  } catch {
    name = url.slice(slash + 1);
  }
  // photo-scaled.jpg's copies are named photo-768x512.jpg
  const base = name.replace(/\.[a-z0-9]+$/i, '').replace(/-scaled$/, '');
  const pattern = new RegExp(`^${escapeRegExp(base)}-(\\d+)x(\\d+)\\.(?:jpe?g|png|webp)$`, 'i');

  const copies = filesIn(dir)
    .map((file) => ({ file, width: Number(pattern.exec(file)?.[1]) }))
    // Skip the 150x150 square thumbnails; cards and posts need wider images.
    .filter((c) => c.width > 150)
    .sort((a, b) => a.width - b.width);
  // Keep one copy per width.
  const byWidth = [...new Map(copies.map((c) => [c.width, c])).values()];
  if (!byWidth.length) return { src: url };

  const href = (file: string) => `${dir}/${encodeURIComponent(file)}`;
  const pick = byWidth.find((c) => c.width >= minWidth) ?? byWidth.at(-1)!;
  return {
    src: href(pick.file),
    srcset: byWidth.map((c) => `${href(c.file)} ${c.width}w`).join(', '),
  };
}
