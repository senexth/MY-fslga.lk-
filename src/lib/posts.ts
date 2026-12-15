import rawPosts from '@/data/posts.json';
import rawCategories from '@/data/categories.json';
import { listings, type Listing } from '@/data/listings';
import { site } from '@/data/site';
import { responsiveImage } from '@/lib/images';

export interface Post {
  id: number;
  slug: string;
  path: string;
  title: string;
  date: string;
  modified: string;
  excerpt: string;
  content: string;
  categories: string[];
  featuredImage: { url: string; alt: string; width: number | null; height: number | null } | null;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  parent: number;
  count: number;
}

export const PAGE_SIZE = 12;

/** Top-level URLs that are real pages, so no post may use them as a slug. */
export const RESERVED_SLUGS = ['about-us', 'contact-us', ...listings.map((l) => l.slug)];

/** Categories that say nothing about a post's topic (hidden in tags, ignored for "related"). */
const GENERIC_CATEGORIES = new Set(['featured', 'programs', 'media', 'news']);

/** WordPress's sample post text: posts that still contain only this are placeholders, not content. */
const isPlaceholder = (p: Post) => /Welcome to WordPress\. This is your first post/i.test(p.content);

export const posts: Post[] = (rawPosts as Post[])
  .filter((p) => !isPlaceholder(p))
  .sort((a, b) => b.date.localeCompare(a.date));
export const categories = rawCategories as Category[];

const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

export const categoryName = (slug: string) => categoryBySlug.get(slug)?.name ?? slug;

/** Posts in any of the given categories, newest first. */
export const postsIn = (cats: string[]) => posts.filter((p) => p.categories.some((c) => cats.includes(c)));

/** URL-safe href for a post (WordPress slugs can already be %-encoded). */
export const postHref = (post: Post) => post.path || `/${post.slug}/`;

/** Route param for [slug].astro: Astro wants the decoded slug. */
export const postParam = (post: Post) => {
  try {
    return decodeURIComponent(post.slug);
  } catch {
    return post.slug;
  }
};

export function formatDate(date: string) {
  // WordPress dates are site-local without a zone; format them as-is.
  return new Date(`${date.slice(0, 19)}Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
};

export const decodeEntities = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? m;
  });

const stripTags = (html: string) =>
  decodeEntities(
    html
      .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Post HTML ready to render. The old site often put each photo in its own
 * one-image gallery, one after another — merge those into a single grid.
 */
export const postContent = (post: Post) =>
  post.content
    .replace(/<\/figure>\s*<\/figure>\s*<figure class="wp-block-gallery[^"]*">/g, '</figure>')
    // Empty tables and paragraphs left by the old editor render as stray boxes and gaps.
    .replace(/<figure class="wp-block-table[^"]*">\s*<table[\s\S]*?<\/table>\s*<\/figure>/gi, (m) => (stripTags(m) ? m : ''))
    .replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '')
    // Empty anchors left behind by the old editor (no text, no link target).
    .replace(/<a(?:\s+(?:id|name)="[^"]*")?\s*>\s*<\/a>/gi, '')
    // Links pasted back to back (e.g. #Hashtag#Hashtag from Facebook) need a space to wrap.
    .replace(/<\/a><a\s/gi, '</a> <a ')
    // The page title is the only h1; headings inside the post start at h2.
    .replace(/<(\/?)h1(\s|>)/gi, '<$1h2$2')
    // Everything in a post sits below the page hero: lazy-load images and embeds.
    .replace(/\sfetchpriority="high"/gi, '')
    .replace(/<img\b(?![^>]*\sloading=)/gi, '<img loading="lazy"')
    .replace(/<img\b(?![^>]*\sdecoding=)/gi, '<img decoding="async"')
    .replace(/<iframe\b(?![^>]*\sloading=)/gi, '<iframe loading="lazy"')
    // Images WordPress inserted without a srcset: offer its resized copies.
    .replace(/<img\b(?![^>]*\ssrcset=)([^>]*?)\ssrc="(\/images\/[^"]+)"/gi, (tag, before: string, src: string) => {
      const sized = responsiveImage(src, 1024);
      return sized.srcset
        ? `<img${before} src="${sized.src}" srcset="${sized.srcset}" sizes="(min-width: 960px) 832px, 100vw"`
        : tag;
    });

export function postExcerpt(post: Post, max = 160) {
  let text = post.excerpt && !/[{}]/.test(post.excerpt) ? decodeEntities(post.excerpt) : stripTags(post.content);
  text = text.replace(/\s*(\[…\]|\[\.\.\.\]|…)\s*$/, '').replace(/\bDownload\b/g, '').trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text;
}

/** Featured image, else the first image in the content, else null. */
export function postImage(post: Post): { url: string; alt: string } | null {
  if (post.featuredImage?.url) return { url: post.featuredImage.url, alt: post.featuredImage.alt || post.title };
  const match = post.content.match(/<img[^>]+src="([^"]+)"/i);
  return match ? { url: match[1], alt: post.title } : null;
}

/** If a post is just a file (a PDF with a line of text), return the file URL. */
export function postFile(post: Post): string | null {
  const file = post.content.match(/href="([^"]+\.pdf)"/i)?.[1];
  if (!file) return null;
  return stripTags(post.content).replace(/\bDownload\b/g, '').length < 250 ? file : null;
}

/** Category tags worth showing, with a link when a listing page covers them. */
export function postTags(post: Post) {
  return post.categories
    .filter((c) => !GENERIC_CATEGORIES.has(c))
    .map((c) => ({
      slug: c,
      name: categoryName(c),
      href: listings.find((l) => l.categories.includes(c)) ? `/${listings.find((l) => l.categories.includes(c))!.slug}/` : undefined,
    }));
}

/** The listing page a post mainly belongs to (for breadcrumbs). */
export const primaryListing = (post: Post): Listing | undefined =>
  listings.find((l) => l.categories.some((c) => post.categories.includes(c)));

export function relatedPosts(post: Post, count = 3) {
  const topics = post.categories.filter((c) => !GENERIC_CATEGORIES.has(c));
  return posts.filter((p) => p.id !== post.id && p.categories.some((c) => topics.includes(c))).slice(0, count);
}

/** Fail the build if a post slug would collide with a real page. */
export function assertNoSlugClashes() {
  const clashes = posts.filter((p) => RESERVED_SLUGS.includes(postParam(p)));
  if (clashes.length) {
    throw new Error(`Post slugs clash with pages: ${clashes.map((p) => p.slug).join(', ')}`);
  }
}

export const fallbackImage = site.logo;

const countBy = (values: string[]) => values.reduce((m, v) => m.set(v, (m.get(v) ?? 0) + 1), new Map<string, number>());
const titleCounts = countBy(posts.map((p) => p.title.trim().toLowerCase()));
const excerptCounts = countBy(posts.map((p) => postExcerpt(p, 155)));

/**
 * <title> and meta description for a post page, unique across the site:
 * posts sharing a title get their program (or date) added, posts with no text (just a
 * video or gallery) or a shared excerpt get a description built from the title.
 */
export function postMeta(post: Post) {
  let title = post.title;
  if ((titleCounts.get(post.title.trim().toLowerCase()) ?? 0) > 1) {
    // Prefer the program/sub-category (e.g. "PMI WILL"), else the date.
    const listingCats = listings.flatMap((l) => l.categories);
    const specific = post.categories.find((c) => !GENERIC_CATEGORIES.has(c) && !listingCats.includes(c));
    title = specific ? `${post.title} – ${categoryName(specific)}` : `${post.title} (${formatDate(post.date)})`;
  }
  const excerpt = postExcerpt(post, 155);
  const listing = primaryListing(post);
  let description = excerpt;
  if (!excerpt) {
    description = `${title} – ${listing ? `${listing.title} from` : 'from'} ${site.fullName} (${site.name}).`;
  } else if ((excerptCounts.get(excerpt) ?? 0) > 1) {
    description = postExcerpt(post, Math.max(60, 150 - title.length));
    description = `${title}: ${description}`;
  }
  return { title, description };
}
