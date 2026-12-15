// Site-wide settings used by the layout, header and footer.

export const site = {
  name: 'FSLGA',
  fullName: 'Federation of Sri Lankan Local Government Authorities',
  description:
    'Official site of the Federation of Sri Lankan Local Government Authorities (FSLGA) — a unified voice for local councils in Sri Lanka.',
  url: 'https://fslga.lk',
  logo: '/images/logo/fslga-logo.png',
  contact: {
    address: '296/2C, Shanthi Mawatha, Colombo 06, Sri Lanka',
    phones: ['+94 112 810 685', '+94 112 810 645', '+94 112 810 920'],
    email: 'info@fslga.lk',
  },
  social: [
    { name: 'Facebook', href: 'https://www.facebook.com/FSLGA.lk' },
    { name: 'Twitter', href: 'https://twitter.com/fslga' },
    {
      name: 'LinkedIn',
      href: 'https://www.linkedin.com/company/federation-of-sri-lankan-local-government-authorities-fslga/',
    },
    { name: 'YouTube', href: 'https://youtube.com/channel/UCJAX73oNqFQzg9qRAomuqoQ' },
  ],
} as const;

export type SocialName = (typeof site.social)[number]['name'];

export interface NavLink {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavLink[];
}

export const navigation: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    // `href` + `children`: the label stays a link and a separate button opens the menu.
    label: 'About Us',
    href: '/about-us/',
    children: [
      { label: 'Who We Are', href: '/about-us/#who-we-are' },
      { label: 'What We Do', href: '/about-us/#what-we-do' },
      { label: 'Our Team', href: '/about-us/#our-team' },
      { label: 'Our Partners', href: '/about-us/#our-partners' },
    ],
  },
  {
    label: 'Programs',
    children: [
      { label: 'Ongoing Programs', href: '/ongoing-programs/' },
      { label: 'Completed Programs', href: '/completed-programs/' },
    ],
  },
  {
    label: 'Resources',
    children: [{ label: 'Publications', href: '/publications/' }],
  },
  {
    label: 'Media',
    children: [
      { label: 'Events', href: '/events/' },
      { label: 'Press Releases', href: '/press-releases/' },
      { label: 'Photos', href: '/photos/' },
      { label: 'Videos', href: '/videos/' },
    ],
  },
  { label: 'Newsletter', href: '/newsletter/' },
  { label: 'Contact Us', href: '/contact-us/' },
];
