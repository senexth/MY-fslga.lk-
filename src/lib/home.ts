import rawPages from '@/data/pages.json';
import { decodeEntities } from '@/lib/posts';

/**
 * Content for the home page, read from the exported Elementor HTML of the
 * WordPress "home" page. Fallbacks match the current live text, so the page
 * still builds if the export's markup changes.
 */

const html: string = (rawPages as { slug: string; content: string }[]).find((p) => p.slug === 'home')?.content ?? '';

const text = (fragment: string) =>
  decodeEntities(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** The first text-editor widget after the heading with the given text. */
function sectionAfter(heading: string) {
  const at = html.search(new RegExp(`<h2[^>]*>\\s*${heading}\\s*</h2>`, 'i'));
  if (at < 0) return '';
  const rest = html.slice(at);
  return rest.match(/elementor-widget-text-editor[\s\S]*?<div class="elementor-widget-container">([\s\S]*?)<\/div>/)?.[1] ?? '';
}

const visionHtml = sectionAfter('our vision');
const missionHtml = sectionAfter('our mission');

export const vision =
  text(visionHtml) || 'We believe that all local councils to have a unified Voice, and strategy that no one or no place is left behind.';

const missionItems = [...missionHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1])).filter(Boolean);
export const mission = missionItems.length
  ? missionItems
  : ['Serve as a unifying body for Local Authorities', 'Raising Awareness', 'Providing a forum for collective intelligence'];

/** The emblem shown in the hero (the home page's main image). */
export const heroImage = {
  src: '/images/2022/07/FSLGA-LOGO2-768x777.png',
  srcset:
    '/images/2022/07/FSLGA-LOGO2-297x300.png 297w, /images/2022/07/FSLGA-LOGO2-768x777.png 768w, /images/2022/07/FSLGA-LOGO2.png 954w',
  width: 768,
  height: 777,
};

/**
 * Partner names and links. The old page set the links with a script, in the
 * same order as the carousel; the logo files come from the carousel itself.
 */
const PARTNERS = [
  { name: 'UNDP', href: 'https://www.undp.org/' },
  { name: 'ACTED', href: 'https://www.acted.org/en/' },
  { name: 'Search for Common Ground', href: 'https://www.sfcg.org/sri-lanka/' },
  { name: 'GIZ', href: 'https://www.giz.de/en/worldwide/353.html' },
  { name: 'Federation of Canadian Municipalities', href: 'https://fcm.ca/en' },
  { name: 'UCLG ASPAC', href: 'https://uclg-aspac.org/' },
  { name: 'Commonwealth Local Government Forum', href: 'https://www.clgf.org.uk/' },
  // The old site links this logo to IFES; kept as it was.
  { name: 'IDP', href: 'https://www.ifes.org/sri-lanka' },
];

const logos = [...html.matchAll(/<img[^>]*class="swiper-slide-image"[^>]*src="([^"]+)"/g)].map((m) => m[1]);

export const partners = PARTNERS.map((p, i) => ({ ...p, logo: logos[i] })).filter(
  (p): p is (typeof PARTNERS)[number] & { logo: string } => Boolean(p.logo),
);
