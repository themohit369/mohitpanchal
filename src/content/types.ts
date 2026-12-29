export interface NamedLink { name: string; href: string }
export interface Picture {
  img: string;
  alt: string;
}
export interface TitledText { title: string; text: string }

export interface Project {
  id: string;
  title: string;
  category: string;
  group: string;
  summary: string;
  img: string;
  alt: string;
  /** Slug of its case study. Without one, the picture opens in a preview. */
  case?: string;
  /** Live site, shown as a button in the preview. */
  link?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  intro: string;
  meta: { label: string; value: string }[];
  heroImage: Picture;
  storyTitle: string;
  storySteps: { label: string; heading: string; body: string }[];
  storyImage: Picture;
  outcomeTitle: string;
  outcomeHeading: string;
  outcomeBody: string;
  closingLine?: string;
  /** What someone else wrote about the work, with a link to the page. */
  mention?: { quote: string; source: string; href: string };
  outcomeTags: string[];
  outcomeImage: Picture;
  nextSlug: string;
}

export interface Quote { id: string; quote: string; name: string; role: string; company: string; avatar: string }
export interface ToolGroup { name: string; tools: string[] }

export interface Role {
  id: string;
  company: string;
  role: string;
  period: string;
  highlights: { lead?: string; href?: string; text: string }[];
  tools?: string;
}

export type TextStyleId = "name" | "heading" | "title" | "intro" | "text" | "label";

export interface Look {
  paper: string;
  ink: string;
  accent: string;
  heading: string;
  body: string;
  mono: string;
  /** Uploaded font files. When set, they are used instead of the named font. */
  headingFile: string;
  bodyFile: string;
  /** Size in px on a 1440 px laptop screen, and weight, for each text style. */
  styles: Record<TextStyleId, { size: number; weight: number }>;
  /** Rounded corners of pictures and cards, in px. With 0 everything is square, buttons too. */
  radius: number;
  /** Strength of the grain on the background, 1 to 100. */
  grain: number;
  /** Testimonial cards. */
  card: string;
  cardInk: string;
}

export interface Sections {
  work: boolean;
  about: boolean;
  experience: boolean;
  tools: boolean;
  quotes: boolean;
  gridLines: boolean;
  grain: boolean;
  sound: boolean;
  inspect: boolean;
  loader: boolean;
  glass: boolean;
}

export interface SiteContent {
  site: {
    name: string;
    nameLines: string[];
    heroImage: string;
    heroImageAlt: string;
    workHeading: string;
    /** Text at the top of the Work page. */
    workIntro: string;
    toolsHeading: string;
    quotesHeading: string;
    footerHeading: string;
  };
  hero: {
    /** Place and coordinates above the hero picture. */
    place: string;
    availability: string;
    heroLines: string[];
    heroLead: string;
    workSectionCta: string;
    aboutTeaser: { heading: string; body: string; cta: string };
  };
  links: { email: string; resume: string; contra: string; guide: string; social: NamedLink[]; footer: NamedLink[] };
  look: Look;
  sections: Sections;
  groups: { id: string; title: string }[];
  projects: Project[];
  /** Project ids shown on the home page, in order. */
  homeWork: string[];
  cases: Record<string, CaseStudy>;
  tools: ToolGroup[];
  quotes: Quote[];
  about: {
    headline: string;
    portrait: string;
    portraitAlt: string;
    statement: string;
    intro: string[];
    story: string[];
    experience: string;
    skills: string[];
    education: { title: string; period: string }[];
  };
  roles: Role[];
  services: TitledText[];
  legal: { title: string; text: string[] }[];
  privacy: { title: string; text: string[] }[];
  /** Search titles, descriptions and share images changed by the owner, by page path. Empty means the built-in one. */
  seo: Record<string, { title: string; description: string; image?: string }>;
  analytics: { googleId: string };
}

export interface Law {
  id: string;
  name: string;
  category: string;
  plain: string;
  example: string;
  live: { label: string; url: string }[];
  designer: string;
  watchOut: string;
  definition: string;
  credit?: string;
  demo: string;
  visual?: string;
}

export interface Stage {
  id: string;
  index: string;
  name: string;
  kicker: string;
  tagline: string;
  chemistryMetaphor: string;
  mohitPerspective: string;
  keyTakeaway: string;
  tokensOrCode: { caption: string; language: string; code: string };
}

export interface Guides {
  laws: Law[];
  lawCategories: { id: string; label: string; blurb: string }[];
  versus: Record<string, { leftLabel: string; leftText: string; rightLabel: string; rightText: string }>;
  stages: Stage[];
  chapters: { number: number; slug: string; title: string; summary: string; coreConcepts: string[]; mohitNotes: string }[];
  principles: { index: string; title: string; body: string }[];
  book: { originalUrl: string; authorUrl: string; license: string; attributionNote: string; heroTagline: string };
}
