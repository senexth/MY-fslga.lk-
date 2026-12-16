import rawPages from '@/data/pages.json';
import { decodeEntities, posts, type Post } from '@/lib/posts';

/**
 * Lists that WordPress builds by hand on a page, rather than from a category:
 * the program pages (a heading per program + the posts chosen for it) and the
 * newsletter page (editions grouped by year). Read from the exported page HTML
 * so the order and grouping match the old site. Throws at build time if the
 * structure can't be found, so a changed export never silently drops content.
 */

const pages = rawPages as { slug: string; content: string; modified: string }[];

function pageHtml(slug: string) {
  const page = pages.find((p) => p.slug === slug);
  if (!page) throw new Error(`${slug}: page not found in pages.json`);
  return page.content.replace(/<(style|script)[\s\S]*?<\/\1>/gi, '');
}

const text = (fragment: string) =>
  decodeEntities(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

const postsBySlug = new Map(posts.map((p) => [p.slug, p]));

/**
 * Links on the WordPress pages that point at the wrong slug (404 on the old site too).
 * Keep in step with the matching redirects in vercel.json.
 */
const SLUG_FIXES: Record<string, string> = {
  'fslga-newsletter-october-2026': 'slga-newsletter-october-2026',
};

/** The post a WordPress link points at (`https://fslga.lk/<slug>/` or `/<slug>/`). */
function linkedPost(href: string, where: string): Post {
  const slug = decodeURIComponent(new URL(href, 'https://fslga.lk').pathname).replace(/^\/|\/$/g, '');
  const post = postsBySlug.get(SLUG_FIXES[slug] ?? slug);
  if (!post) throw new Error(`${where}: links to "${href}", which is not an exported post`);
  return post;
}

export interface ProgramGroup {
  title: string;
  posts: Post[];
}

/**
 * Programs on an Elementor programs page (`ongoing-programs`, `completed-programs`):
 * each section heading (`h2.elementor-heading-title`) followed by the posts in its
 * post timeline (`a.eael-timeline-post-link`), in page order.
 */
export function programGroups(slug: string): ProgramGroup[] {
  const html = pageHtml(slug);
  const token = /<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>|<a[^>]*class="[^"]*eael-timeline-post-link[^"]*"[^>]*href="([^"]+)"/g;
  const groups: ProgramGroup[] = [];
  for (const [, heading, href] of html.matchAll(token)) {
    if (heading !== undefined) {
      groups.push({ title: text(heading), posts: [] });
    } else if (groups.length) {
      const post = linkedPost(href, slug);
      const group = groups[groups.length - 1];
      if (!group.posts.includes(post)) group.posts.push(post);
    }
  }
  const result = groups.filter((g) => g.posts.length);
  if (!result.length) throw new Error(`${slug}: no program sections found in pages.json`);
  return result;
}

export interface NewsletterEdition {
  title: string;
  /** e.g. "Edition 11 · PDF · 9 pages" */
  details: string;
  post: Post;
}

export interface NewsletterYear {
  title: string;
  editions: NewsletterEdition[];
}

/** Newsletter editions from the `newsletter` page: `h3.newsletter-year` + `ul.newsletter-list`. */
export function newsletterYears(): NewsletterYear[] {
  const html = pageHtml('newsletter');
  const years: NewsletterYear[] = [];
  const token = /<h3[^>]*class="[^"]*newsletter-year[^"]*"[^>]*>([\s\S]*?)<\/h3>|<li>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  for (const [, year, href, inner] of html.matchAll(token)) {
    if (year !== undefined) {
      years.push({ title: text(year), editions: [] });
      continue;
    }
    if (!years.length) continue;
    const titleHtml = inner.match(/<span[^>]*class="[^"]*newsletter-title[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '';
    const details = text(titleHtml.match(/<small>([\s\S]*?)<\/small>/)?.[1] ?? '');
    const title = text(titleHtml.replace(/<small>[\s\S]*?<\/small>/, ''));
    if (!title) throw new Error(`newsletter: edition without a title (${href})`);
    years[years.length - 1].editions.push({ title, details, post: linkedPost(href, 'newsletter') });
  }
  const result = years.filter((y) => y.editions.length);
  if (!result.length) throw new Error('newsletter: no editions found in pages.json');
  return result;
}
