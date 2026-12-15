// FSLGA partners, shown on the Home and About Us pages.
// Logos come from the old site's partner carousel (wp-content/uploads).

export interface Partner {
  name: string;
  logo: string;
  /** Not every partner had a link on the old site. */
  website?: string;
}

/** The partner logo carousel from the old Home page, in its order. */
export const partners: Partner[] = [
  { name: 'UNDP', logo: '/images/2022/07/UNDP-150x150.jpg', website: 'https://www.undp.org/' },
  { name: 'ACTED', logo: '/images/2022/07/acted-150x150.png', website: 'https://www.acted.org/en/' },
  { name: 'Search for Common Ground', logo: '/images/2022/07/SFCG-150x150.jpg', website: 'https://www.sfcg.org/sri-lanka/' },
  { name: 'GIZ', logo: '/images/2022/07/giz-150x150.jpg', website: 'https://www.giz.de/en/worldwide/353.html' },
  { name: 'Federation of Canadian Municipalities', logo: '/images/2022/07/fcm-150x150.jpg', website: 'https://fcm.ca/en' },
  { name: 'UCLG ASPAC', logo: '/images/2022/07/uclg-150x150.png', website: 'https://uclg-aspac.org/' },
  { name: 'Commonwealth Local Government Forum', logo: '/images/2022/07/clgf-150x150.png', website: 'https://www.clgf.org.uk/' },
  // The old site links this logo to IFES; kept as it was.
  { name: 'IDP', logo: '/images/2023/02/idp-1-150x150.jpeg', website: 'https://www.ifes.org/sri-lanka' },
];

/** Extra logos shown only on the About Us page (no links on the old site). */
export const morePartners: Partner[] = [
  { name: 'Australian Aid', logo: '/images/elementor/thumbs/australian-aid1-1-r2lg7a5yvxmpgm8tplj9otulm0bcvc8k8vm1lm78cg.webp' },
  { name: 'Expertise France', logo: '/images/elementor/thumbs/EF-LOGO-rxjbbhehx3o518w2be81ix6sqqea74xjg39ce38mps.png' },
];

/** The About Us page shows the full partner lists as two collage images. */
export const partnerCollages = {
  partners: {
    src: '/images/2022/05/Our-Partners-1024x619.jpg',
    srcset:
      '/images/2022/05/Our-Partners-768x464.jpg 768w, /images/2022/05/Our-Partners-1024x619.jpg 1024w, /images/2022/05/Our-Partners-1536x928.jpg 1536w',
    width: 1024,
    height: 619,
    alt: 'Partner logos: Commonwealth Foundation, UNDP, European Union, USAID, International Republican Institute, Search for Common Ground, GIZ, ACTED, Transparency International Sri Lanka, The Asia Foundation, ICMA, IGES, Chrysalis, Federation of Canadian Municipalities, Oxfam, Canada, Urban Management Centre, UCLG ASPAC, Guangzhou Award, World Vision, CLGF, ARD, Sri Lanka Institute of Marketing, Ministry of Public Administration, Home Affairs, Provincial Councils and Local Government, and the Disaster Management Centre.',
  },
  universities: {
    src: '/images/2022/05/Our-Partners-Copy-1024x370.jpg',
    srcset:
      '/images/2022/05/Our-Partners-Copy-768x277.jpg 768w, /images/2022/05/Our-Partners-Copy-1024x370.jpg 1024w, /images/2022/05/Our-Partners-Copy-1536x555.jpg 1536w',
    width: 1024,
    height: 370,
    alt: 'University partner crests and logos: University of Colombo, University of Moratuwa, University of Sri Jayewardenepura, RMIT University, University of Salford Manchester and University of Huddersfield.',
  },
};
