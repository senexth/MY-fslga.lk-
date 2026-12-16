// Listing pages and the WordPress categories each one shows.
// `section` is the menu group the page sits under (used for breadcrumbs).

export interface Listing {
  slug: string;
  title: string;
  section?: string;
  description: string;
  categories: string[];
  /** Posts per page, for the one paginated listing (Publications). Others show every post on one page. */
  pageSize?: number;
  emptyMessage?: string;
  /**
   * The list is built by hand on the WordPress page of the same slug (see
   * src/lib/page-lists.ts): one page, in that order, no pagination.
   */
  fromPage?: boolean;
}

export const listings: Listing[] = [
  {
    slug: 'ongoing-programs',
    title: 'Ongoing Programs',
    section: 'Programs',
    description: 'Programs FSLGA is currently running with local authorities and partners across Sri Lanka.',
    categories: ['ongoing-programs'],
    fromPage: true,
  },
  {
    slug: 'completed-programs',
    title: 'Completed Programs',
    section: 'Programs',
    description: 'Programs FSLGA has completed with local authorities and partners.',
    categories: ['completed-programs'],
    fromPage: true,
  },
  {
    slug: 'publications',
    title: 'Publications',
    section: 'Resources',
    description: 'Reports, plans, guidelines and other publications from FSLGA.',
    categories: ['publications'],
    pageSize: 4,
  },
  {
    slug: 'events',
    title: 'Events',
    section: 'Media',
    description: 'Events organised by FSLGA and its partners.',
    categories: ['events', 'past-events'],
  },
  {
    slug: 'press-releases',
    title: 'Press Releases',
    section: 'Media',
    description: 'Official press releases from FSLGA.',
    categories: ['press-releases'],
    emptyMessage: 'No press releases have been published yet.',
  },
  {
    slug: 'photos',
    title: 'Photos',
    section: 'Media',
    description: 'Photo galleries from FSLGA programs and events.',
    categories: ['photos'],
    emptyMessage: 'No photo galleries have been published yet.',
  },
  {
    slug: 'videos',
    title: 'Videos',
    section: 'Media',
    description: 'Videos from FSLGA.',
    categories: ['videos'],
  },
  {
    slug: 'newsletter',
    title: 'Newsletter',
    description: 'Stay informed about FSLGA’s latest programmes, initiatives and activities.',
    categories: ['newsletters'],
    fromPage: true,
  },
];

export const getListing = (slug: string) => {
  const listing = listings.find((l) => l.slug === slug);
  if (!listing) throw new Error(`Unknown listing: ${slug}`);
  return listing;
};
