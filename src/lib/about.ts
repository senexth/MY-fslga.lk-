import rawPages from '@/data/pages.json';
import { decodeEntities } from '@/lib/posts';

/**
 * Text for the About Us page, read from the exported Elementor HTML of the
 * WordPress "about-us" page. Throws at build time if a section can't be
 * found, so a changed export never silently drops content.
 */

const html: string = ((rawPages as { slug: string; content: string }[]).find((p) => p.slug === 'about-us')?.content ?? '').replace(
  /<(style|script)[\s\S]*?<\/\1>/gi,
  '',
);

const text = (fragment: string) =>
  decodeEntities(fragment.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,])/g, '$1')
    .trim();

/** The HTML between two section headings (by their visible text). */
function between(start: string, end: string) {
  const heading = (t: string) => new RegExp(`<h2[^>]*>\\s*${t}\\s*</h2>`, 'i');
  const from = html.search(heading(start));
  const to = html.search(heading(end));
  if (from < 0 || to < 0) throw new Error(`about-us: section "${start}" not found in pages.json`);
  return html.slice(from, to);
}

function required<T>(value: T | undefined | null, what: string): T {
  if (value === undefined || value === null || (Array.isArray(value) && !value.length) || value === '') {
    throw new Error(`about-us: ${what} not found in pages.json`);
  }
  return value;
}

export interface TitledText {
  title: string;
  text: string;
}

// Vision
export const vision = required(text(between('our vision', 'our mission').match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''), 'vision');

// Mission: bold title + description, repeated inside one paragraph.
const missionHtml = between('our mission', 'who we are');
export const mission: TitledText[] = required(
  [...missionHtml.matchAll(/<b>([\s\S]*?)<\/b>([\s\S]*?)(?=<b>|<\/p>)/g)].map((m) => ({ title: text(m[1]), text: text(m[2]) })),
  'mission',
);

// Who we are: the FSLGA paragraph, then the FSLGA Academy heading + paragraph.
const whoHtml = between('who we are', 'what we do');
const whoParagraphs = [...whoHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
const fslgaParagraph = required(
  whoParagraphs.find((p) => /National Association/i.test(p)),
  'who we are text',
);
export const whoWeAre = {
  title: text(fslgaParagraph.match(/<strong>([\s\S]*?)<\/strong>/)?.[1] ?? ''),
  text: text(fslgaParagraph.replace(/<strong>[\s\S]*?<\/strong>/, '')),
};

const academyIndex = whoParagraphs.findIndex((p) => /^\s*<strong>\s*FSLGA ACADEMY\s*<\/strong>\s*$/i.test(p));
export const academy = {
  title: text(required(whoParagraphs[academyIndex], 'FSLGA Academy heading')),
  text: text(required(whoParagraphs[academyIndex + 1], 'FSLGA Academy text')),
};

// What we do: <h5><b>Title</b></h5>Description
export const whatWeDo: TitledText[] = required(
  [...between('what we do', 'our team').matchAll(/<h5>\s*<b>([\s\S]*?)<\/b>\s*<\/h5>([\s\S]*?)<\/p>/g)].map((m) => ({
    title: text(m[1]).replace(/\.$/, ''),
    text: text(m[2]),
  })),
  'what we do',
);

// Team departments: <h5><b>Title</b></h5><p>Description</p>
export const departments: TitledText[] = required(
  [...between('our team', 'board of directors').matchAll(/<h5>\s*<b>([\s\S]*?)<\/b>\s*<\/h5>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => ({
    title: text(m[1]),
    text: text(m[2]),
  })),
  'team departments',
);
