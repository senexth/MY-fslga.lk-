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
 * The "Upcoming Events" background slideshow on the live home page (Elementor
 * column slideshow, 5 s per slide), in its order. Set in Elementor's settings,
 * not in the page HTML, so it isn't part of the export: update this list (and
 * the files in public/images) if the slides change on WordPress.
 */
export const eventSlides = [
  '/images/2022/07/slider3.jpg',
  '/images/2026/04/homepage-image.png',
  '/images/2026/12/add-to-display-scaled.jpeg',
  '/images/2026/12/add_to_display.jpg',
  '/images/2026/12/add_to_display-1-scaled.jpg',
  '/images/2026/12/add_to_display-2.jpg',
];
