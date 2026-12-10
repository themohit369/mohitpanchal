export interface AtomicStage {
  id: 'atoms' | 'molecules' | 'organisms' | 'templates' | 'pages';
  index: string;
  name: string;
  kicker: string;
  tagline: string;
  chemistryMetaphor: string;
  uiDefinition: string;
  mohitPerspective: string;
  examples: {
    title: string;
    description: string;
    badge: string;
  }[];
  tokensOrCode: {
    language: string;
    code: string;
    caption: string;
  };
  keyTakeaway: string;
}

export interface BookChapter {
  number: number;
  slug: string;
  title: string;
  summary: string;
  coreConcepts: string[];
  mohitNotes: string;
}

export interface AtomicDesignMeta {
  bookTitle: string;
  originalUrl: string;
  author: string;
  authorUrl: string;
  publishedYear: string;
  license: string;
  attributionNote: string;
  heroTagline: string;
  introSummary: string;
}

export const atomicDesignMeta: AtomicDesignMeta = {
  bookTitle: 'Atomic Design',
  originalUrl: 'https://atomicdesign.bradfrost.com/',
  author: 'Brad Frost',
  authorUrl: 'https://bradfrost.com/',
  publishedYear: '2016',
  license: 'Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)',
  attributionNote:
    'All core methodology, chemical terminology, and structural principles originate from Brad Frost’s book "Atomic Design". This guide is an editorial study guide and interactive systems translation curated by Mohit Panchal for product designers, front-end engineers, and design system practitioners.',
  heroTagline:
    'Crafting modular, living design systems from the atomic level up — not as isolated canvas pages, but as hierarchical user interface ecosystems.',
  introSummary:
    'Atomic design is a methodology created by Brad Frost for building design systems. Instead of designing finished, static web pages in isolation, we construct user interfaces hierarchically: combining basic HTML tags and design tokens (Atoms) into functional units (Molecules), grouping those into distinctive interface sections (Organisms), placing them into skeleton layouts (Templates), and finally injecting production content to stress-test real-world instances (Pages).',
};

export const atomicStages: AtomicStage[] = [
  {
    id: 'atoms',
    index: '01',
    name: 'Atoms',
    kicker: 'The Primitives',
    tagline: 'Basic building blocks of matter that cannot be broken down further without losing their meaning.',
    chemistryMetaphor:
      'In the physical world, atoms like Hydrogen and Carbon are the foundational elements of matter. In digital interfaces, atoms are HTML tags, color tokens, typography styles, and basic inputs.',
    uiDefinition:
      'Atoms include foundational design tokens (colors, font sizes, spacing units, border radii, shadows) and raw HTML tags (buttons, text inputs, labels, icons, avatar circles, dividers).',
    mohitPerspective:
      'Atoms in modern production are your Figma Design Tokens and React primitives. Do not design atoms in isolation thinking they represent a full feature; their job is to enforce brand consistency, accessibility (WCAG contrast), and tactile cohesion across every subsequent stage.',
    examples: [
      {
        title: 'Color Palette & Tokens',
        description: 'Semantic hex tokens like var(--accent), var(--ink-primary), and surface elevations.',
        badge: 'Design Token',
      },
      {
        title: 'Interactive Buttons',
        description: 'Raw <button> with hover, focus, disabled, and loading states.',
        badge: 'Primitive Tag',
      },
      {
        title: 'Typography Styles',
        description: 'Display headings, tabular monospace numbers, and body scales.',
        badge: 'Text Primitive',
      },
      {
        title: 'Form Inputs',
        description: 'Plain <input type="text">, checkboxes, radio toggles, and select dropdowns.',
        badge: 'Form Element',
      },
    ],
    tokensOrCode: {
      language: 'css',
      code: `:root {
  --accent: #b2ffe1;
  --accent-fg: #212224;
  --font-mono: "SF Mono", monospace;
  --radius-chamfer: 0px; /* Zero-pill architectural geometry */
}

.btn-primitive {
  display: inline-flex;
  padding: 0.5rem 1rem;
  background: var(--accent);
  color: var(--accent-fg);
  font-family: var(--font-mono);
}`,
      caption: 'CSS Tokens and primitive button atom',
    },
    keyTakeaway: 'Atoms provide the global design vocabulary. If an atom changes (e.g. brand color or border radius), the whole system inherits the update seamlessly.',
  },
  {
    id: 'molecules',
    index: '02',
    name: 'Molecules',
    kicker: 'Functional Compounds',
    tagline: 'Simple groups of UI atoms bonded together to form a purposeful, single-responsibility component.',
    chemistryMetaphor:
      'Combining two Hydrogen atoms with one Oxygen atom yields water (H₂O). In UI, combining a text input atom, a button atom, and a label atom yields a functional search form.',
    uiDefinition:
      'Molecules are relatively simple groups of UI elements functioning together as a unit. They have a single purpose and adhere to the Single Responsibility Principle: do one job, do it well, and be endlessly reusable.',
    mohitPerspective:
      'Molecules are the backbone of your UI library. Think of search bars, form field groups (label + helper text + input + validation error), author date-chips, or pagination selectors. They are tangible enough to be functional, yet abstract enough to fit anywhere.',
    examples: [
      {
        title: 'Search Form Molecule',
        description: 'Combines an icon atom, a text input atom, and a submit button atom into an interactive search unit.',
        badge: 'Molecule',
      },
      {
        title: 'Labeled Form Field',
        description: 'Label atom + text input atom + helper hint atom + error message atom.',
        badge: 'Molecule',
      },
      {
        title: 'Product Metric Badge',
        description: 'Numeric stat tabular mono atom + descriptive sublabel atom.',
        badge: 'Molecule',
      },
      {
        title: 'User Avatar Chip',
        description: 'Image circle atom + username text atom + active online indicator atom.',
        badge: 'Molecule',
      },
    ],
    tokensOrCode: {
      language: 'tsx',
      code: `// SearchForm Molecule composed of Label, Input, and Button Atoms
export function SearchFormMolecule({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <form className="flex items-center gap-2 border border-[var(--border-strong)] p-1">
      <SearchIcon className="h-4 w-4 text-[var(--ink-secondary)] ml-2" />
      <input type="text" placeholder="Search systems..." className="w-full bg-transparent px-2 py-1" />
      <button type="submit" className="bg-[var(--accent)] text-[var(--accent-fg)] px-3 py-1 font-mono text-xs">
        Search
      </button>
    </form>
  );
}`,
      caption: 'SearchForm component built from icon, input, and button atoms',
    },
    keyTakeaway: 'Molecules foster reusability and encourage testing UI behavior (validation, keyboard events) in compact isolation.',
  },
  {
    id: 'organisms',
    index: '03',
    name: 'Organisms',
    kicker: 'Discrete UI Sections',
    tagline: 'Complex components composed of groups of molecules and/or atoms that form a standalone section of an interface.',
    chemistryMetaphor:
      'Molecules combine to form complex organic structures like cells, tissue, and organs. In UI, a navigation bar, a product card grid, or an interactive dashboard header is an organism.',
    uiDefinition:
      'Organisms form distinct sections of an interface. They can consist of similar molecules repeated (e.g. a list of product cards) or diverse molecules grouped together (e.g. a global header with logo atom, nav molecule, search molecule, and profile avatar molecule).',
    mohitPerspective:
      'Organisms start feeling like actual product screens. This is where client stakeholders begin seeing the real interface come to life. In React, organisms are your feature components: <GlobalHeader />, <PricingTable />, <TestimonialsCarousel />, or <CaseStudyCard />.',
    examples: [
      {
        title: 'Global Navigation Header',
        description: 'Logo mark atom + navigation links list + theme switcher molecule + CTA button atom.',
        badge: 'Organism',
      },
      {
        title: 'Interactive Case Study Card',
        description: 'Chamfered thumbnail atom + category badge + title atom + summary paragraph + interactive link arrow.',
        badge: 'Organism',
      },
      {
        title: 'Filterable Tech Stack Grid',
        description: 'Category filter pills + discipline tool cards + external links + animated hover previews.',
        badge: 'Organism',
      },
      {
        title: 'Site Footer Matrix',
        description: 'Contact marquee + IST live clock + copyright notice + accessibility drawer trigger + secret vault link.',
        badge: 'Organism',
      },
    ],
    tokensOrCode: {
      language: 'tsx',
      code: `// GlobalHeader Organism composed of Brand Logo, Navigation Molecule, and Action Button
export function GlobalHeaderOrganism() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--glass-bg)] backdrop-blur">
      <div className="site-shell flex h-14 items-center justify-between">
        <BrandLogoAtom />
        <NavLinksMolecule items={desktopNav} />
        <div className="flex items-center gap-3">
          <ThemeToggleMolecule />
          <ChamferButtonAtom href="#contact">Get In Touch</ChamferButtonAtom>
        </div>
      </div>
    </header>
  );
}`,
      caption: 'GlobalHeader organism assembling multiple atoms and molecules',
    },
    keyTakeaway: 'Organisms demonstrate how discrete functional components join together into full UI patterns.',
  },
  {
    id: 'templates',
    index: '04',
    name: 'Templates',
    kicker: 'The Structural Skeletons',
    tagline: 'Page-level wireframes that arrange organisms, molecules, and atoms into layout architecture.',
    chemistryMetaphor:
      'In biology, anatomy provides the skeleton and organ arrangement before individual variation occurs. In web design, templates define the layout grid, responsive breakpoints, and content slots.',
    uiDefinition:
      'Templates represent the underlying content structure without final production assets. They show how components look together in context and establish the dynamic scaffolding of a page layout.',
    mohitPerspective:
      'Templates are where UX layout decisions and responsive design prove their strength. Instead of designing 50 separate Figma artboards for every single blog post or project, you design ONE resilient Template with slots for hero, metadata, story copy, and gallery.',
    examples: [
      {
        title: 'Editorial Case Study Template',
        description: 'Back breadcrumb slot → large display title slot → metadata 5-column grid → hero visual slot → story steps layout → outcome metrics.',
        badge: 'Template',
      },
      {
        title: 'Two-Column Dashboard Template',
        description: 'Fixed width sidebar slot (w-72 shrink-0) alongside a flexible scrollable content pane (min-w-0 flex-1).',
        badge: 'Template',
      },
      {
        title: 'Portfolio Home Page Template',
        description: 'Hero headline slot → selected work collection → teaser split layout → tech stack grid → client testimonials → footer.',
        badge: 'Template',
      },
    ],
    tokensOrCode: {
      language: 'tsx',
      code: `// CaseStudyTemplate: Layout structure with typed slots
export function CaseStudyTemplate({
  headerSlot,
  metadataSlot,
  heroImageSlot,
  storySlot,
  outcomeSlot,
}: CaseStudyTemplateProps) {
  return (
    <article className="py-12 site-shell">
      {headerSlot}
      <div className="mt-8 border-y border-[var(--border-hairline)] py-6">{metadataSlot}</div>
      <div className="mt-10">{heroImageSlot}</div>
      <section className="mt-16">{storySlot}</section>
      <section className="mt-20">{outcomeSlot}</section>
    </article>
  );
}`,
      caption: 'Template demonstrating layout architecture and slot composition',
    },
    keyTakeaway: 'Templates focus on content structure, layout hierarchy, and responsive fluid behavior rather than static content.',
  },
  {
    id: 'pages',
    index: '05',
    name: 'Pages',
    kicker: 'Living Real-World Instances',
    tagline: 'Specific instances of templates populated with real production content, live imagery, and real-world edge cases.',
    chemistryMetaphor:
      'A generic human template becomes a specific living individual with unique features, voice, and traits. In digital design, a template becomes a live page with real data.',
    uiDefinition:
      'Pages are the highest fidelity stage. They take templates and inject real text, real high-resolution images, real data edge cases (short names, 8-line titles, broken images, error banners, missing bios).',
    mohitPerspective:
      'Pages are where your design system meets the harsh reality of real user data. Lorem Ipsum lies; real client headlines break layouts. Pages test whether your underlying atoms, molecules, organisms, and templates can withstand extreme real-world variations.',
    examples: [
      {
        title: 'PowerPack Elements Case Study Page',
        description: 'The Case Study Template injected with genuine metrics ("2.6M+ downloads"), Figma screenshots, client review quotes, and live CTAs.',
        badge: 'Live Page',
      },
      {
        title: 'Owner CMS Vault Page (/vault-369)',
        description: 'Two-column template injected with live Firebase auth tokens, Firestore audit changelogs, color pickers, and owner email management.',
        badge: 'Live Page',
      },
      {
        title: 'Laws of UX Interactive Explorer Page',
        description: 'Interactive catalog template injected with 21 cognitive psychology principles, search filters, interactive quiz, and visual demos.',
        badge: 'Live Page',
      },
    ],
    tokensOrCode: {
      language: 'tsx',
      code: `// Live Page: Injects actual production data into the Template
export function PowerPackCaseStudyPage() {
  const data = caseStudiesData['powerpack-elements'];
  return (
    <CaseStudyTemplate
      headerSlot={<h1>{data.title}</h1>}
      metadataSlot={<MetaList items={data.meta} />}
      heroImageSlot={<ResponsiveImage src={data.heroImage.src} alt={data.heroImage.alt} />}
      storySlot={<StorySteps steps={data.storySteps} />}
      outcomeSlot={<OutcomeSummary heading={data.outcomeHeading} tags={data.outcomeTags} />}
    />
  );
}`,
      caption: 'Production page instantiating a template with live project content',
    },
    keyTakeaway: 'Pages test the resilience of the system against edge cases: character counts, internationalization, and missing assets.',
  },
];

export const bookChapters: BookChapter[] = [
  {
    number: 1,
    slug: 'designing-systems',
    title: 'Designing Systems',
    summary:
      'Explores the fundamental shift from static, desktop-only canvas page mockups to responsive, component-driven design systems. Brad details why traditional web design workflows broke under modern multi-device realities.',
    coreConcepts: [
      'The death of the static, pixel-perfect Photoshop/Figma page mockup.',
      'Embracing the fluid, multi-screen web as a continuum of responsive viewports.',
      'Design systems as a common shared language between design and engineering.',
      'Shifting the mindset from "building pages" to "building modular systems".',
    ],
    mohitNotes:
      'When designing for enterprise SaaS products like WordPress plugins or cloud suites, designing "screens" leads to massive duplication and inconsistency. Building systems is the only way to deliver 10+ years of maintainable software craft.',
  },
  {
    number: 2,
    slug: 'atomic-design-methodology',
    title: 'Atomic Design Methodology',
    summary:
      'Introduces the five distinct levels of atomic design: Atoms, Molecules, Organisms, Templates, and Pages. Explains how the hierarchy creates a mental model for constructing user interfaces deliberately.',
    coreConcepts: [
      'The chemistry analogy: elements combining into molecules, cells, and organs.',
      'Moving fluidly between abstract primitives and concrete page deliverables.',
      'Simultaneous top-down and bottom-up design thinking.',
      'How the taxonomy provides clear terminology across design, dev, and product management.',
    ],
    mohitNotes:
      'Atomic Design is not a linear sequential process where you only design all atoms first. You prototype organisms and pages to discover what atoms are truly needed, then refactor them into clean, reusable primitives.',
  },
  {
    number: 3,
    slug: 'tools-of-the-trade',
    title: 'Tools of the Trade',
    summary:
      'Covers how to create living pattern libraries, design system documentation tools (like Pattern Lab, Storybook, and Figma component libraries), and token pipelines.',
    coreConcepts: [
      'Static style guides are dead on arrival; design systems must be living and versioned.',
      'Separation of structure, style, and content in component libraries.',
      'Using dynamic tokens (color, spacing, elevation) to drive multi-platform consistency.',
      'Making the pattern library the single source of truth for both designers and developers.',
    ],
    mohitNotes:
      'In our portfolio, the design tokens (--accent: #b2ffe1, --bg-canvas, typography scales) directly drive Tailwind, CSS variables, and the Owner CMS without manual synchronization.',
  },
  {
    number: 4,
    slug: 'the-atomic-workflow',
    title: 'The Atomic Workflow',
    summary:
      'Rethinks the product delivery process. Instead of linear waterfall handoffs (wireframe → visual mock → frontend slice → backend code), atomic design demands continuous cross-disciplinary collaboration.',
    coreConcepts: [
      'Killing the "Big Reveal" presentation where stakeholders see un-tested designs too late.',
      'Designing in parallel: designers and engineers collaborating in browser and Figma concurrently.',
      'Content-driven design: testing real copy early rather than relying on Lorem Ipsum.',
      'Fast feedback loops using component-level prototypes.',
    ],
    mohitNotes:
      'The best digital products are built by designers who understand front-end ergonomics and developers who care about visual typography. Atomic design creates the bridge between them.',
  },
  {
    number: 5,
    slug: 'maintaining-design-systems',
    title: 'Maintaining Design Systems',
    summary:
      'Addresses governance, versioning, communication, and long-term evolutionary strategies for keeping design systems alive and adopted across organizations.',
    coreConcepts: [
      'A design system is a living product serving other products, not a one-and-done project.',
      'Establishing clear contribution guidelines for new atoms and organisms.',
      'Semantic versioning and deprecation strategies for UI components.',
      'Measuring adoption and demonstrating tangible ROI across velocity and accessibility.',
    ],
    mohitNotes:
      'Design systems die from neglect or over-engineering. Keeping your taxonomy simple, maintaining audit logs (like our dashboard changelog), and automating tests preserves system health for years.',
  },
];

export const practitionerPrinciples = [
  {
    index: '01',
    title: 'Do Not Fall into the "Over-Atomization" Trap',
    body: 'Not every <div> or text span needs to be an official design system atom. Create atoms only for truly reusable primitives (buttons, inputs, tokens, badges). Keep one-off micro-elements local to their organism.',
  },
  {
    index: '02',
    title: 'Design Bi-Directionally (Micro & Macro)',
    body: 'Great designers bounce between designing a single button atom and an entire template page. Zoom in to polish optical alignment and focus rings; zoom out to evaluate overall information density.',
  },
  {
    index: '03',
    title: 'Stress-Test with Worst-Case Data Early',
    body: 'Pages are your validation laboratory. Always populate your templates with 3-line German headlines, broken user avatars, 0-value states, and 9999+ notification badges before publishing components.',
  },
  {
    index: '04',
    title: 'Establish a Shared Token Pipeline',
    body: 'Align your Figma styles with your CSS custom properties and code constants. If a color is called "--accent: #b2ffe1", use the exact same name across design files, code repositories, and documentation.',
  },
  {
    index: '05',
    title: 'Prioritize Accessibility at the Atomic Level',
    body: 'Fixing accessibility at the Atom stage (keyboard focus outlines, semantic aria tags, 4.5:1 WCAG contrast) automatically cascades accessibility compliance to hundreds of downstream organisms and pages.',
  },
];
