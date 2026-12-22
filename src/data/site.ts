import { countryFromCity, formatUtcLabel } from '../lib/timezone';

export interface SocialLink {
  label: string;
  index: string;
  href: string;
  isInternal?: boolean;
  // Where the link shows. Unset = both (hero + footer).
  showIn?: 'both' | 'hero' | 'footer';
}

export interface HeaderLink {
  label: string;
  href: string;
}

export interface ExperienceHighlight {
  lead?: string;
  href?: string;
  text: string;
}

export interface ExperienceRole {
  id: string;
  company: string;
  role: string;
  location?: string;
  period: string;
  startYear: number;
  endYear: number;
  highlights: ExperienceHighlight[];
  tools?: string;
}

export interface ToolCategoryGroup {
  index: string;
  name: string;
  tools: {
    name: string;
    href?: string;
  }[];
}

export const siteConfig = {
  name: 'Mohit Panchal',
  showSiteName: true,
  siteUrl: 'https://mohitpanchal.vercel.app',
  email: 'mohitp846@gmail.com',
  mailtoCta: 'mailto:mohitp846@gmail.com?subject=Work%20Enquiry',
  locationLines: ['India'],
  coordinates: {
    lat: '25.2138° N',
    lon: '75.8648° E',
    city: 'India',
    timezone: 'Asia/Kolkata',
    utcLabel: 'UTC+5:30',
  },
  resumeHref: '/mohit-panchal-resume.pdf',
  gaTrackingId: 'G-GQXNW3SC4F',
  ogImage: 'https://mohitpanchal.vercel.app/images/og-image.webp',
  logos: {
    dark: '/images/brand/mohit-dark.svg',
  },
  contra: {
    label: 'Hire me on Contra',
    href: 'https://contra.com/mohitpanchal?utm_campaign=HireMeOnContra&utm_medium=fc8cd262-e37e-4703-83bf-ceed58c9f6dd',
  },
  socials: [
    { label: 'LinkedIn', index: '01', href: 'https://www.linkedin.com/in/mohitpanchal/' },
    { label: 'Dribbble', index: '02', href: 'https://dribbble.com/mohitpanchal' },
    { label: 'Behance', index: '03', href: 'https://www.behance.net/mohituix/' },
    { label: 'Instagram', index: '04', href: 'https://www.instagram.com/themohit369/' },
    { label: 'GitHub', index: '05', href: 'https://github.com/themohit369' },
  ] as SocialLink[],
  headerLinks: [
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Tech Stack', href: '/#tech-stack' },
    { label: 'Laws of UX', href: '/laws-of-ux' },
    { label: 'Atomic Design', href: '/atomic-design' },
    { label: 'Contact', href: '#contact' },
  ] as HeaderLink[],
  // Footer page links shown after the social links (numbered 06, 07, 08…).
  // Editable in the Vault (Tab 03 · Social Links). Internal links use the
  // router; external links open in a new tab.
  extraFooterLinks: [
    { label: 'Laws of UX', index: '06', href: '/laws-of-ux', isInternal: true },
    { label: 'Atomic Design', index: '07', href: '/atomic-design', isInternal: true },
  ] as SocialLink[],
  extraFooterRoute: {
    label: 'Laws of UX',
    index: '06',
    href: '/laws-of-ux',
    isInternal: true,
  } as SocialLink,
};

export const seoConfig = {
  home: {
    title: 'Mohit Panchal — UI/UX Designer & Product Designer | Remote Worldwide',
    description:
      'Mohit Panchal is a UI/UX designer in India working remotely worldwide — website templates, plugin and product UI, graphics, logos, and complete websites designed and built end to end.',
    ogTitle: 'Mohit Panchal — UI/UX Designer & Product Designer | Remote Worldwide',
    ogDescription:
      'UI/UX design, product design, website templates, graphics, web design, and selected work by Mohit Panchal.',
  },
  work: {
    title: 'UI/UX, Templates & Website Design Work — Mohit Panchal',
    description:
      'Selected work by Mohit Panchal: product and plugin UI case studies, website templates, complete websites, logos, and graphics.',
    ogTitle: 'UI/UX, Templates & Website Design Work — Mohit Panchal',
    ogDescription:
      'Selected work by Mohit Panchal: product and plugin UI case studies, website templates, complete websites, logos, and graphics.',
  },
  about: {
    title: 'About — Product & UI/UX Designer | Mohit Panchal',
    description:
      'Meet Mohit Panchal, a product and UI/UX designer working across SaaS products, website templates, brand identity, and graphics with teams worldwide.',
    ogTitle: 'About Mohit Panchal — Product & UI/UX Designer',
    ogDescription:
      'Product and UI/UX designer working across SaaS products, website templates, brand identity, and graphics.',
  },
  notFound: {
    title: '404 — This page failed the usability test | Mohit Panchal',
    description:
      '404 — This page failed the usability test. Drag or snap the misplaced UI components back into the grid to fix the layout or return to the homepage.',
    ogTitle: '404 — This page failed the usability test',
    ogDescription:
      'Interactive usability-test 404 layout recovery page on Mohit Panchal’s portfolio.',
  },
};

export const homeCopy = {
  eyebrow: '/00 — Mohit Panchal · 10+ years',
  availability: 'Available for remote roles & freelance worldwide',
  heroLines: ['UI/UX Designer +', 'Product Designer.'],
  heroLead:
    'I enjoy turning complex product ideas into digital experiences that feel simple and useful. I work across UI/UX, website templates, plugin interfaces and graphics, collaborating with startups and product teams worldwide.',
  heroPrimaryCta: "Let's work together",
  heroSecondaryCta: 'View case studies',
  workSectionFooterCopy:
    'A selection of websites, templates, visual systems and digital experiences created across the years.',
  workSectionCta: 'View All Projects',
  aboutTeaser: {
    kicker: '/03 — About',
    metaLeft: 'Product + UI/UX Designer',
    metaRight: 'India / Worldwide',
    heading:
      'I believe great products happen when clarity, systems, & human intuition work together.',
    body: "Over the past 10+ years, I've helped startups, SaaS companies, and product teams design digital experiences that feel effortless, intentional, and meaningful. My approach combines product thinking, UI/UX design, interface craft, and front-end awareness to create products that work clearly in the real world. I'm based in India and open to remote product design roles and select freelance collaborations worldwide.",
    cta: 'More about me',
    imageBg: '',
    image: {
      src: '/images/mohit-hero.webp',
      srcSm: '/images/mohit-hero-sm.webp',
      alt: 'Portrait of Mohit Panchal, UI/UX Designer and Product Designer in India',
      width: 780,
      height: 780,
    },
  },
  experienceSection: {
    kicker: '04 · Experience',
    metaRight: '2016 — Present · Selected Experience',
    heading: '10+ years of designing digital experiences.',
    body: 'Working across product design, UI/UX, templates and graphics to turn complex problems into simple, useful digital products.',
    cta: 'View resume',
  },
  testimonialsSection: {
    kicker: '06 · Testimonials',
    metaRight: '01 — 04 · Selected Feedback',
    heading: "What it's like working together.",
  },
  contactHeading: "Say Hello!",
  contactCta: "Let's Connect",
};

export const aboutCopy = {
  // Default location note, derived from the coordinates above (country +
  // UTC label) instead of a hardcoded string — changing the location or
  // timezone in the Vault updates this wherever the default is used.
  resumeLocationNote: `${countryFromCity(siteConfig.coordinates.city)} · ${formatUtcLabel(siteConfig.coordinates.timezone, siteConfig.coordinates.utcLabel)} · Open to Remote Opportunities`,
  heading: 'Designer, builder & curious human.',
  intro:
    "I'm Mohit Panchal, a product and UI/UX designer based in India, working with startups and SaaS teams worldwide. I focus on turning complex product problems into clear interfaces, practical templates, and useful digital experiences.",
  resumeSummary:
    'Design websites, product interfaces, theme templates, and visual assets for digital products. Work across interface design, responsive layouts, prototyping, and reusable UI patterns for startups and SaaS teams worldwide.',
  portraitBg: '',
  portrait: {
    src: '/images/about-portrait.webp',
    srcSm: '/images/about-portrait-sm.webp',
    alt: 'Portrait of Mohit Panchal, UI/UX Designer and Product Designer in India',
    width: 960,
    height: 1200,
  },
  story: {
    kicker: 'My story',
    metaLeft: 'Product Design + UI/UX',
    metaRight: '10+ years',
    heading: 'I care about the space between how something looks and how it actually works.',
    paragraphs: [
      "Over the last decade, I've worked across startups, SaaS products, and digital platforms, helping teams turn complex ideas into clear flows, thoughtful interfaces, and scalable systems. My work sits between product thinking, UI/UX design, and front-end prototyping, with a strong focus on clarity and usability.",
      "I'm especially interested in how people understand a product, where they hesitate, and what makes an interface feel intuitive. That curiosity shapes how I approach information hierarchy, interaction design, and visual craft. I'm based in India and open to remote product design roles and select collaborations with teams worldwide.",
    ],
  },
  experienceSection: {
    kicker: '04 · Experience',
    metaRight: '2016 — Present · Career timeline',
    heading: 'A decade of learning by designing and building.',
    body: 'My experience spans product design, UI/UX, templates, graphics and web experiences, with every role shaping how I think about clarity, structure and useful digital products.',
    cta: 'View resume',
  },
  skills: [
    'Website Templates',
    'Web Accessibility (WCAG)',
    'UX Design',
    'User Research',
    'User-Centered design',
    'Decision Making',
    'Wireframing',
    'Prototyping',
    'Visual Design',
    'Graphic Design',
    'Prototypes',
  ],
  education: {
    degree: 'Computer Science Engineering',
    period: '2012 — 2016',
  },
  book: {
    kicker: 'Writing project',
    metaLeft: 'Book in progress',
    metaRight: '2026',
    title: 'The Identity Code',
    tagline: "You don't manifest what you want. You manifest who you are.",
    description:
      'An exploration of identity, belief, memory, attention and the hidden systems that quietly shape our behaviour, decisions and repeated reality.',
    status: 'Currently writing · Coming soon',
    cta: 'Read preview edition',
    previewHref: '/the-identity-code-preview-edition.pdf',
    cover: {
      src: '/images/the-identity-code-cover.webp',
      srcSm: '/images/the-identity-code-cover-sm.webp',
      alt: 'The Identity Code book cover by Mohit Panchal',
      width: 800,
      height: 1067,
    },
  },
};

export const experienceData: ExperienceRole[] = [
  {
    id: 'independent',
    company: 'Independent',
    role: 'Independent UI/UX Designer',
    location: 'Remote',
    period: 'Nov 2023 – Present',
    startYear: 2023,
    endYear: 2026,
    highlights: [
      {
        text: 'Design and visual-production work for international freelance clients across e-commerce, wellness, and fashion.',
      },
      {
        lead: 'Hope Roza',
        href: 'https://hoperoza.com/',
        text: "(hoperoza.com — Singapore luxury women's footwear & handbags): product image design and editing, product video creation, and AI model selection and generation for product visuals (1-month engagement, Oct 2026).",
      },
      {
        lead: 'Patchies Studio',
        href: 'https://patchiesstudio.com/',
        text: '(patchiesstudio.com — US wellness & sensory-products brand): logo and brand visual design work on a short-term project engagement (~2–3 weeks).',
      },
      {
        lead: 'PowerPack Addons for Elementor',
        href: 'https://powerpackelements.com/',
        text: '(powerpackelements.com — WordPress addons product, 2.6M+ downloads): website redesign.',
      },
      {
        lead: 'WPBricks Addons',
        href: 'https://wpbricksaddons.com/',
        text: '(wpbricksaddons.com — WordPress addons product): website redesign.',
      },
      {
        lead: 'Personal portfolio',
        href: 'https://mohitpanchal.vercel.app/',
        text: '(mohitpanchal.vercel.app): designed and built end-to-end using AI-assisted ("vibe") coding workflows.',
      },
      {
        text: 'End-to-end delivery: interface design, responsive layouts, prototyping, and reusable UI patterns using Figma and AI-assisted design workflows.',
      },
    ],
    tools:
      'Figma, Adobe Photoshop, React, Adobe Illustrator, AI-assisted design & development workflow.',
  },
  {
    id: 'wordcamp-rajasthan',
    company: 'WordCamp Rajasthan',
    role: 'Contributor — Graphic Design',
    location: 'Community Contribution',
    period: 'Jul 2026 – Aug 2026',
    startYear: 2026,
    endYear: 2026,
    highlights: [
      {
        text: 'Designed the event logo and visual identity direction inspired by Rajasthani culture, folk traditions, architecture, and textiles.',
      },
      {
        text: 'Created OG images and social post graphics for the event.',
      },
      {
        text: 'Worked on website design explorations for the event; the direction was not selected in the end.',
      },
    ],
    tools: 'Figma, Adobe Photoshop, Adobe Illustrator, AI-assisted visual exploration.',
  },
  {
    id: 'awesome-motive',
    company: 'Awesome Motive Inc. / WPBeginner',
    role: 'UI/UX Designer',
    location: 'Remote',
    period: 'May 2021 – Nov 2023',
    startYear: 2021,
    endYear: 2023,
    highlights: [
      {
        lead: 'Designed for WPBeginner',
        href: 'https://www.wpbeginner.com/',
        text: "(Awesome Motive's sister brand and the largest WordPress resource site for beginners): visual assets, theme templates, images, and UI for beginner-focused WordPress products and content.",
      },
      {
        text: 'Designs and visual content contributed to a noticeable increase in user engagement; work was appreciated by the team for its impact on engagement.',
      },
      {
        lead: 'Worked with SeedProd',
        href: 'https://www.seedprod.com/',
        text: "(Awesome Motive's WordPress website builder) and created templates for the sales team using SeedProd.",
      },
      {
        text: 'Worked across UI design and visual systems to create consistent, reusable interface patterns.',
      },
    ],
    tools:
      'Figma, Adobe XD, Adobe Photoshop, Adobe Illustrator, SeedProd, AI-assisted design workflows.',
  },
  {
    id: 'ideabox-creations',
    company: 'IdeaBox Creations',
    role: 'UI/UX Designer',
    location: 'Remote',
    period: 'Nov 2018 — Apr 2021',
    startYear: 2018,
    endYear: 2021,
    highlights: [
      {
        text: 'Designed websites, UI layouts, theme templates, and visual assets. Also worked on front-end implementation.',
      },
      {
        text: 'Worked across interface design and responsive layouts, from initial design concepts through implementation.',
      },
    ],
    tools:
      'Figma, Adobe XD, Adobe Creative Suite, Elementor Page Builder, Beaver Builder, Oxygen Builder, User Interface Design, User Experience Design.',
  },
  {
    id: 'webyot-technologies',
    company: 'Webyot Technologies',
    role: 'Graphic Web Designer',
    period: 'Jun 2016 — Oct 2018',
    startYear: 2016,
    endYear: 2018,
    highlights: [
      {
        text: 'Designed websites, logos, brand visuals, and digital assets for client projects.',
      },
      {
        text: 'Worked on front-end website implementation using HTML/CSS alongside visual and web design.',
      },
    ],
  },
];

/* Only tools explicitly listed by Mohit across his About & Experience data */
export const toolsStackData: ToolCategoryGroup[] = [
  {
    index: '01',
    name: 'UI & Visual Design',
    tools: [
      { name: 'Figma', href: 'https://www.figma.com' },
      { name: 'Adobe Photoshop', href: 'https://www.adobe.com/products/photoshop.html' },
      { name: 'Adobe Illustrator', href: 'https://www.adobe.com/products/illustrator.html' },
      { name: 'Adobe XD', href: 'https://helpx.adobe.com/xd/get-started.html' },
      { name: 'Adobe Creative Suite', href: 'https://www.adobe.com/creativecloud.html' },
      { name: 'Canva', href: 'https://www.canva.com' },
      { name: 'Sketch', href: 'https://www.sketch.com' },
    ],
  },
  {
    index: '02',
    name: 'Front-End & Builders',
    tools: [
      { name: 'React', href: 'https://react.dev' },
      { name: 'HTML / CSS' },
      { name: 'Elementor', href: 'https://elementor.com' },
      { name: 'Bricks Builder', href: 'https://bricksbuilder.io' },
      { name: 'Oxygen Builder', href: 'https://oxygenbuilder.com' },
      { name: 'SeedProd', href: 'https://www.seedprod.com' },
      { name: 'VS Code', href: 'https://code.visualstudio.com' },
      { name: 'Antigravity', href: 'https://antigravity.google' },
    ],
  },
  {
    index: '03',
    name: 'Workflow',
    tools: [
      { name: 'Templates & Graphics' },
      { name: 'WCAG Accessibility' },
      { name: 'Slack', href: 'https://slack.com' },
      { name: 'Asana', href: 'https://asana.com' },
    ],
  },
  {
    index: '04',
    name: 'AI Tools',
    tools: [
      { name: 'Claude', href: 'https://claude.ai' },
      { name: 'Gemini', href: 'https://gemini.google.com' },
      { name: 'ChatGPT', href: 'https://chatgpt.com' },
      { name: 'Muse', href: 'https://muse.ai' },
      { name: 'Google AI Studio', href: 'https://aistudio.google.com' },
    ],
  },
];

export const notFoundModules = [
  {
    id: 'nav',
    index: '01',
    title: 'Navigation Bar',
    hint: 'Top full-width slot',
    slot: { leftPct: 4, topPct: 8, widthPct: 92, heightPct: 16 },
    initialOffset: { x: 26, y: 88, rot: -5.5 },
  },
  {
    id: 'headline',
    index: '02',
    title: 'Hero Typography',
    hint: 'Middle-left slot',
    slot: { leftPct: 4, topPct: 30, widthPct: 54, heightPct: 28 },
    initialOffset: { x: 110, y: -38, rot: 4.5 },
  },
  {
    id: 'cta',
    index: '03',
    title: 'Primary Action',
    hint: 'Middle-right slot',
    slot: { leftPct: 62, topPct: 30, widthPct: 34, heightPct: 28 },
    initialOffset: { x: -135, y: 66, rot: -7 },
  },
  {
    id: 'grid',
    index: '04',
    title: 'Content Grid',
    hint: 'Bottom full-width slot',
    slot: { leftPct: 4, topPct: 64, widthPct: 92, heightPct: 28 },
    initialOffset: { x: -24, y: -96, rot: 3.5 },
  },
];

export const popularPagesData = [
  { index: '01', label: 'Home', description: 'Overview, selected work & testimonials', to: '/' },
  {
    index: '02',
    label: 'Selected Work',
    description: '28 case studies, websites & brand systems',
    to: '/work',
  },
  {
    index: '03',
    label: 'About Mohit',
    description: '10+ years of product design, experience & book',
    to: '/about',
  },
  {
    index: '04',
    label: 'PowerPack Elements',
    description: 'Case study · WordPress product redesign',
    to: '/work/powerpack-elements',
  },
  {
    index: '05',
    label: 'Max Addons',
    description: 'Case study · Brand identity & product UI',
    to: '/work/max-addons',
  },
];

/* Services shown on the home page. */
export const servicesData = [
  {
    title: 'UI/UX & Product Design',
    description:
      'Websites and product interfaces designed end to end, from first wireframe to polished, responsive screens.',
  },
  {
    title: 'Website Templates',
    description:
      'Ready-to-use templates for Elementor, Bricks and Oxygen, built from years of page-builder template work.',
  },
  {
    title: 'Plugin & Product UI',
    description:
      'Interface design for WordPress products and addons, including work for WPBeginner, SeedProd, PowerPack Addons, Max Addons and WPBricks.',
  },
  {
    title: 'Website Design & Build',
    description:
      'Complete websites designed and built by me, vibe-coded end to end and deployed live, like this portfolio and DesignIndex.',
  },
  {
    title: 'Brand & Logo Design',
    description: 'Logos and visual identity for products and businesses, clean and built to last.',
  },
  {
    title: 'Graphics & Visual Assets',
    description:
      'OG images, LinkedIn PDFs and everyday graphics that get clicked and shared.',
  },
];
