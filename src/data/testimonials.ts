export interface TestimonialItem {
  id: string;
  index: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  alt: string;
}

export const testimonialsData: TestimonialItem[] = [
  {
    id: 'mohit-aneja',
    index: '01',
    quote:
      'I had the pleasure of working with Mohit on SaaS product design. He has a great eye for turning messy, complex features into something that makes sense for the user, and his Figma systems made design-to-dev handoffs much smoother. Any product team would be lucky to have him.',
    name: 'Mohit Aneja',
    role: 'Director of Engineering (Data & AI)',
    company: 'Datanitiv',
    avatar: '/images/testimonial-mohit-aneja.webp',
    alt: 'Mohit Aneja',
  },
  {
    id: 'allison-hott',
    index: '02',
    quote:
      'Mohit is a talented designer. He’s also friendly, reliable, and was always great to work with during our time together at Awesome Motive. Highly recommend him.',
    name: 'Allison Hott',
    role: 'Laboratory Transcriptionist',
    company: 'Muskoka Algonquin Healthcare',
    avatar: '/images/testimonial-allison-hott.webp',
    alt: 'Allison Hott',
  },
  {
    id: 'keri-lynn-engel',
    index: '03',
    quote: 'Mohit has a great work ethic - always reliable and never missed a deadline!',
    name: 'Keri Lynn Engel',
    role: 'Program Manager',
    company: 'Exploding Topics',
    avatar: '/images/testimonial-keri-lynn-engel.webp',
    alt: 'Keri Lynn Engel',
  },
  {
    id: 'adrian-try',
    index: '04',
    quote:
      'I enjoyed working with Mohit on the WPBeginner team. He consistently delivered clear, well-designed graphics that complemented the articles I and the team were writing. He stayed on schedule, was easy to work with, and always came across as approachable and responsive.',
    name: 'Adrian Try',
    role: 'WordPress Content Writer',
    company: 'Awesome Motive, Inc.',
    avatar: '/images/testimonial-adrian-try.webp',
    alt: 'Adrian Try',
  },
  {
    id: 'mohammad-shohag',
    index: '05',
    quote:
      "Working with Mohit was always a great experience. He has a strong eye for design, communicates clearly, and brings a thoughtful, user-focused approach to his work. He's collaborative, reliable, and genuinely easy to work with.",
    name: 'Mohammad Shohag',
    role: 'UI/UX Designer',
    company: 'SeedProd · Awesome Motive Inc.',
    avatar: '/images/testimonial-mohammad-shohag.webp',
    alt: 'Mohammad Shohag',
  },
  {
    id: 'kishan-jasani',
    index: '06',
    quote:
      "I had a fantastic experience working with Mohit on our design projects. He consistently delivers creative, user-focused UI/UX solutions and always communicates clearly and professionally. Mohit's collaborative approach and attention to detail make him a pleasure to work with.",
    name: 'Kishan Jasani',
    role: 'Senior Web Engineer',
    company: 'WordPress VIP Projects',
    avatar: '/images/testimonial-kishan-jasani.webp',
    alt: 'Kishan Jasani',
  },
];
