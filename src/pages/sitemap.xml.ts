import type { APIRoute } from 'astro';
import rawPages from '@/data/pages.json';
import { listings } from '@/data/listings';
import { newsletterYears, programGroups } from '@/lib/page-lists';
import { postHref, posts, postsIn } from '@/lib/posts';

/**
 * sitemap.xml, built from the same data as the pages: home, About Us,
 * Contact Us, every listing page (Publications with /2/…) and every post.
 * 404 and the contact thank-you page are left out on purpose (noindex).
 */

const pages = rawPages as { slug: string; modified: string }[];
const pageModified = (slug: string) => pages.find((p) => p.slug === slug)?.modified;

/** WordPress dates are local without a zone; the date part is enough for <lastmod>. */
const day = (date?: string) => date?.slice(0, 10);
const newest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('sitemap.xml needs `site` in astro.config');

  const entries: { path: string; lastmod?: string }[] = [
    { path: '/', lastmod: newest([pageModified('home'), posts[0]?.modified]) },
    { path: '/about-us/', lastmod: pageModified('about-us') },
    { path: '/contact-us/', lastmod: pageModified('contact-us') },
  ];

  for (const listing of listings) {
    if (listing.fromPage) {
      const items = listing.slug === 'newsletter'
        ? newsletterYears().flatMap((y) => y.editions.map((e) => e.post))
        : programGroups(listing.slug).flatMap((g) => g.posts);
      entries.push({ path: `/${listing.slug}/`, lastmod: newest([pageModified(listing.slug), ...items.map((p) => p.modified)]) });
      continue;
    }
    const items = postsIn(listing.categories);
    const size = listing.pageSize ?? Math.max(1, items.length);
    const lastPage = Math.max(1, Math.ceil(items.length / size));
    for (let n = 1; n <= lastPage; n++) {
      const pageItems = items.slice((n - 1) * size, n * size);
      entries.push({
        path: n === 1 ? `/${listing.slug}/` : `/${listing.slug}/${n}/`,
        lastmod: newest(pageItems.map((p) => p.modified)) ?? pageModified(listing.slug),
      });
    }
  }

  for (const post of posts) entries.push({ path: postHref(post), lastmod: post.modified });

  const urls = entries
    .map(({ path, lastmod }) => {
      const loc = escapeXml(new URL(path, site).href);
      return `  <url>\n    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${day(lastmod)}</lastmod>` : ''}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
