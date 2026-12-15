// FSLGA staff and Board of Directors, taken from the old About Us page
// (the "about-us" entry in pages.json). Keep the old site's order.

export interface TeamMember {
  name: string;
  position: string;
  photo: string;
  /** Board members: the local council they represent. */
  council?: string;
}

export const staff: TeamMember[] = [
  { name: 'Hemanthi Goonasekera', position: 'Chief Executive Officer', photo: '/images/2022/05/Hemanthi.png' },
  { name: 'Kalana Weerasinghe', position: 'Chief Operating Officer', photo: '/images/2022/05/Kalana.png' },
  { name: 'Perumal Pradeep', position: 'Senior Program Manager', photo: '/images/2022/06/Pradeep.png' },
  { name: 'Chadini Ramanayake', position: 'National Project Coordinator (PMI WILL)', photo: '/images/2022/05/Chadini.png' },
  {
    name: 'Shehan Chamika de Silva',
    position: 'Program Manager – Legal',
    photo: '/images/elementor/thumbs/3-Shehan-Chamika-e1718286540220-qploriq21qtxezer8xnwdwkybwjpeggvhj9pxx6zlk.jpg',
  },
  { name: 'R. Iresh Maduranga', position: 'Program Manager', photo: '/images/2023/09/1._R.Iresh_Maduranga-scaled.jpg' },
  { name: 'Udana Weerasinghe', position: 'Consultant – Local Governance', photo: '/images/2024/06/Udana-Weerasinghe.jpg' },
  { name: 'Sanuri Trikawalagoda', position: 'Gender Program Officer', photo: '/images/2025/08/sanuri-scaled-e1754983476160.jpg' },
  { name: 'Pahani Fernando', position: 'Project Officer', photo: '/images/2025/08/pahani-scaled-e1754983504712.jpg' },
  { name: 'Govindaraj Dilshan', position: 'Monitoring and Evaluation Officer', photo: '/images/2022/10/6-Govindaraj-Dilshan-scaled.jpg' },
  { name: 'Navodya De Silva', position: 'Manager Finance and Administration', photo: '/images/2022/05/Navodya.png' },
  { name: 'Chathuri Bhagya', position: 'Assistant Manager Finance and Administration', photo: '/images/2022/06/Chathuri-Bhagya.png' },
  {
    name: 'Chathuni Bandara',
    position: 'Procurement and Administration Officer',
    photo: '/images/elementor/thumbs/Chathuri-pojzrvav92x44dn4gkh7drw2kvwe2yb9q9v22u3qb4.png',
  },
  // The old site uses this file for V. Anushini; the file name looks like a leftover.
  { name: 'V. Anushini', position: 'Member Service Officer', photo: '/images/2022/06/Fahimah.png' },
  { name: 'Dharshani Abraham', position: 'Project Assistant', photo: '/images/2022/05/Darshy.png' },
  { name: 'Sarojini Wijenadhan', position: 'Office Assistant', photo: '/images/2022/07/Saroja-scaled.jpg' },
];

export const board: TeamMember[] = [
  {
    name: 'Mr. Inuka Mihiran Weeraratne',
    position: 'FSLGA Chairman',
    council: 'Gampola Urban Council',
    photo: '/images/2026/04/Mr.-Iruka-Mihiran-Weeraratne.jpeg',
  },
  {
    name: 'Mr. Ibra Lebbe Mohammed Mahir',
    position: 'FSLGA Honorary General Secretary',
    council: 'Samanthurai Pradeshiya Sabha',
    photo: '/images/2026/04/Mr.-Ibra-lebbe-Mohammed-Mahir.jpeg',
  },
  {
    name: 'Ms. Kirusnaveny Thirunavukkarasa',
    position: 'FSLGA Honorary Treasurer',
    council: 'Vavuniya North Pradeshiya Sabha',
    photo: '/images/2026/04/Ms.-Kirusnaveny-Thirunavukkarasa.png',
  },
  {
    name: 'Mr. Kapila Nakandala',
    position: 'FSLGA Vice Chairman (1)',
    council: 'Ambagamuwa Pradeshiya Sabha',
    photo: '/images/2026/04/Mr.-Kapila-Nakandala.jpeg',
  },
  {
    name: 'Mr. Somasuntharam Sukirthan',
    position: 'FSLGA Vice Chairman (2)',
    council: 'Valikamam North Pradeshiya Sabha',
    photo: '/images/2026/04/Mr.-Somasuntharam-Sukirthan.jpeg',
  },
  {
    name: 'Mr. Shanmuganathan Jeyanthan',
    position: 'FSLGA Honorary Vice Secretary',
    council: 'Valikamam West Pradeshiya Sabha',
    photo: '/images/2026/04/Mr.-Shanmuganathan-Jeyanthan.jpeg',
  },
  {
    name: 'Ms. W M Nadeesha Iroshani',
    position: 'FSLGA Committee Member',
    council: 'Ratnapura Municipal Council',
    photo: '/images/2026/04/Ms.-W-M-Nadeesha-Iroshani.jpeg',
  },
];
