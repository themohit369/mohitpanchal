export interface AtomicStageExample {
  title: string;
  tag: string;
  text: string;
}

export interface AtomicStage {
  id: string;
  index: string;
  name: string;
  kicker: string;
  definition: string;
  chemistry: string;
  uiDefinition: string;
  lens: string;
  principle: string;
  examples: AtomicStageExample[];
  code: { lang: 'css' | 'tsx'; code: string };
}

export interface AtomicChapter {
  number: string;
  title: string;
  summary: string;
  concepts: string[];
  commentary: string;
}

export interface AtomicPrinciple {
  index: string;
  title: string;
  text: string;
}

export interface AtomicMappingRow {
  level: string;
  figma: string;
  react: string;
  example: string;
}

export const atomicIntro =
  'Atomic design is a methodology created by Brad Frost for building design systems. Instead of designing finished, static web pages in isolation, we construct user interfaces hierarchically: combining basic HTML tags and design tokens (Atoms) into functional units (Molecules), grouping those into distinctive interface sections (Organisms), placing them into skeleton layouts (Templates), and finally injecting production content to stress-test real-world instances (Pages).';

export const atomicQuote = {
  text: 'In chemistry, atoms bond together to form molecules, which in turn combine to form complex organisms. In atomic design, we apply this same modular logic to construct durable user interfaces from atomic tokens up to complete production screens.',
  credit: 'Brad Frost',
};

export const atomicStages: AtomicStage[] = [
  {
    id: 'atoms',
    index: '01',
    name: 'Atoms',
    kicker: 'The Primitives',
    definition:
      'Basic building blocks of matter that cannot be broken down further without losing their meaning.',
    chemistry:
      'In the physical world, atoms like Hydrogen and Carbon are the foundational elements of matter. In digital interfaces, atoms are HTML tags, color tokens, typography styles, and basic inputs.',
    uiDefinition:
      'Atoms include foundational design tokens (colors, font sizes, spacing units, border radii, shadows) and raw HTML tags (buttons, text inputs, labels, icons, avatar circles, dividers).',
    lens: 'Atoms in modern production are your Figma Design Tokens and React primitives. Do not design atoms in isolation thinking they represent a full feature; their job is to enforce brand consistency, accessibility (WCAG contrast), and tactile cohesion across every subsequent stage.',
    principle:
      'Atoms provide the global design vocabulary. If an atom changes (e.g. brand color or border radius), the whole system inherits the update seamlessly.',
    examples: [
      {
        title: 'Color Palette & Tokens',
        tag: 'Design Token',
        text: 'Semantic hex tokens like var(--accent), var(--ink-primary), and surface elevations.',
      },
      {
        title: 'Interactive Buttons',
        tag: 'Primitive Tag',
        text: 'Raw <button> with hover, focus, disabled, and loading states.',
      },
      {
        title: 'Typography Styles',
        tag: 'Text Primitive',
        text: 'Display headings, tabular monospace numbers, and body scales.',
      },
      {
        title: 'Form Inputs',
        tag: 'Form Element',
        text: 'Plain <input type="text">, checkboxes, radio toggles, and select dropdowns.',
      },
    ],
    code: {
      lang: 'css',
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
    },
  },
  {
    id: 'molecules',
    index: '02',
    name: 'Molecules',
    kicker: 'Functional Compounds',
    definition:
      'Simple groups of UI atoms bonded together to form a purposeful, single-responsibility component.',
    chemistry:
      'Combining two Hydrogen atoms with one Oxygen atom yields water (H₂O). In UI, combining a text input atom, a button atom, and a label atom yields a functional search form.',
    uiDefinition:
      'Molecules are relatively simple groups of UI elements functioning together as a unit. They have a single purpose and adhere to the Single Responsibility Principle: do one job, do it well, and be endlessly reusable.',
    lens: 'Molecules are the backbone of your UI library. Think of search bars, form field groups (label + helper text + input + validation error), author date-chips, or pagination selectors. They are tangible enough to be functional, yet abstract enough to fit anywhere.',
    principle:
      'Molecules foster reusability and encourage testing UI behavior (validation, keyboard events) in compact isolation.',
    examples: [
      {
        title: 'Search Form Molecule',
        tag: 'Molecule',
        text: 'Combines an icon atom, a text input atom, and a submit button atom into an interactive search unit.',
      },
      {
        title: 'Labeled Form Field',
        tag: 'Molecule',
        text: 'Label atom + text input atom + helper hint atom + error message atom.',
      },
      {
        title: 'Product Metric Badge',
        tag: 'Molecule',
        text: 'Numeric stat tabular mono atom + descriptive sublabel atom.',
      },
      {
        title: 'User Avatar Chip',
        tag: 'Molecule',
        text: 'Image circle atom + username text atom + active online indicator atom.',
      },
    ],
    code: {
      lang: 'tsx',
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
    },
  },
  {
    id: 'organisms',
    index: '03',
    name: 'Organisms',
    kicker: 'Discrete UI Sections',
    definition:
      'Complex components composed of groups of molecules and/or atoms that form a standalone section of an interface.',
    chemistry:
      'Molecules combine to form complex organic structures like cells, tissue, and organs. In UI, a navigation bar, a product card grid, or an interactive dashboard header is an organism.',
    uiDefinition:
      'Organisms form distinct sections of an interface. They can consist of similar molecules repeated (e.g. a list of product cards) or diverse molecules grouped together (e.g. a global header with logo atom, nav molecule, search molecule, and profile avatar molecule).',
    lens: 'Organisms start feeling like actual product screens. This is where client stakeholders begin seeing the real interface come to life. In React, organisms are your feature components: <GlobalHeader />, <PricingTable />, <TestimonialsCarousel />, or <CaseStudyCard />.',
    principle:
      'Organisms demonstrate how discrete functional components join together into full UI patterns.',
    examples: [
      {
        title: 'Global Navigation Header',
        tag: 'Organism',
        text: 'Logo mark atom + navigation links list + theme switcher molecule + CTA button atom.',
      },
      {
        title: 'Interactive Case Study Card',
        tag: 'Organism',
        text: 'Chamfered thumbnail atom + category badge + title atom + summary paragraph + interactive link arrow.',
      },
      {
        title: 'Filterable Tech Stack Grid',
        tag: 'Organism',
        text: 'Category filter pills + discipline tool cards + external links + animated hover previews.',
      },
      {
        title: 'Site Footer Matrix',
        tag: 'Organism',
        text: 'Contact marquee + IST live clock + copyright notice + accessibility drawer trigger + secret vault link.',
      },
    ],
    code: {
      lang: 'tsx',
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
    },
  },
  {
    id: 'templates',
    index: '04',
    name: 'Templates',
    kicker: 'The Structural Skeletons',
    definition:
      'Page-level wireframes that arrange organisms, molecules, and atoms into layout architecture.',
    chemistry:
      'In biology, anatomy provides the skeleton and organ arrangement before individual variation occurs. In web design, templates define the layout grid, responsive breakpoints, and content slots.',
    uiDefinition:
      'Templates represent the underlying content structure without final production assets. They show how components look together in context and establish the dynamic scaffolding of a page layout.',
    lens: 'Templates are where UX layout decisions and responsive design prove their strength. Instead of designing 50 separate Figma artboards for every single blog post or project, you design ONE resilient Template with slots for hero, metadata, story copy, and gallery.',
    principle:
      'Templates focus on content structure, layout hierarchy, and responsive fluid behavior rather than static content.',
    examples: [
      {
        title: 'Editorial Case Study Template',
        tag: 'Template',
        text: 'Back breadcrumb slot → large display title slot → metadata 5-column grid → hero visual slot → story steps layout → outcome metrics.',
      },
      {
        title: 'Two-Column Dashboard Template',
        tag: 'Template',
        text: 'Fixed width sidebar slot (w-72 shrink-0) alongside a flexible scrollable content pane (min-w-0 flex-1).',
      },
      {
        title: 'Portfolio Home Page Template',
        tag: 'Template',
        text: 'Hero headline slot → selected work collection → teaser split layout → tech stack grid → client testimonials → footer.',
      },
    ],
    code: {
      lang: 'tsx',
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
    },
  },
  {
    id: 'pages',
    index: '05',
    name: 'Pages',
    kicker: 'Living Real-World Instances',
    definition:
      'Specific instances of templates populated with real production content, live imagery, and real-world edge cases.',
    chemistry:
      'A generic human template becomes a specific living individual with unique features, voice, and traits. In digital design, a template becomes a live page with real data.',
    uiDefinition:
      'Pages are the highest fidelity stage. They take templates and inject real text, real high-resolution images, real data edge cases (short names, 8-line titles, broken images, error banners, missing bios).',
    lens: 'Pages are where your design system meets the harsh reality of real user data. Lorem Ipsum lies; real client headlines break layouts. Pages test whether your underlying atoms, molecules, organisms, and templates can withstand extreme real-world variations.',
    principle:
      'Pages test the resilience of the system against edge cases: character counts, internationalization, and missing assets.',
    examples: [
      {
        title: 'PowerPack Elements Case Study Page',
        tag: 'Live Page',
        text: 'The Case Study Template injected with genuine metrics ("2.6M+ downloads"), Figma screenshots, client review quotes, and live CTAs.',
      },
      {
        title: 'Owner CMS Vault Page (/vault-369)',
        tag: 'Live Page',
        text: 'Two-column template injected with live Firebase auth tokens, Firestore audit changelogs, color pickers, and owner email management.',
      },
      {
        title: 'Laws of UX Interactive Explorer Page',
        tag: 'Live Page',
        text: 'Interactive catalog template injected with 21 cognitive psychology principles, search filters, interactive quiz, and visual demos.',
      },
    ],
    code: {
      lang: 'tsx',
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
    },
  },
];

export const atomicChapters: AtomicChapter[] = [
  {
    number: '01',
    title: 'Designing Systems',
    summary:
      'Explores the fundamental shift from static, desktop-only canvas page mockups to responsive, component-driven design systems. Brad details why traditional web design workflows broke under modern multi-device realities.',
    concepts: [
      'The death of the static, pixel-perfect Photoshop/Figma page mockup.',
      'Embracing the fluid, multi-screen web as a continuum of responsive viewports.',
      'Design systems as a common shared language between design and engineering.',
      'Shifting the mindset from "building pages" to "building modular systems".',
    ],
    commentary:
      'When designing for enterprise SaaS products like WordPress plugins or cloud suites, designing "screens" leads to massive duplication and inconsistency. Building systems is the only way to deliver 10+ years of maintainable software craft.',
  },
  {
    number: '02',
    title: 'Atomic Design Methodology',
    summary:
      'Introduces the five distinct levels of atomic design: Atoms, Molecules, Organisms, Templates, and Pages. Explains how the hierarchy creates a mental model for constructing user interfaces deliberately.',
    concepts: [
      'The chemistry analogy: elements combining into molecules, cells, and organs.',
      'Moving fluidly between abstract primitives and concrete page deliverables.',
      'Simultaneous top-down and bottom-up design thinking.',
      'How the taxonomy provides clear terminology across design, dev, and product management.',
    ],
    commentary:
      'Atomic Design is not a linear sequential process where you only design all atoms first. You prototype organisms and pages to discover what atoms are truly needed, then refactor them into clean, reusable primitives.',
  },
  {
    number: '03',
    title: 'Tools of the Trade',
    summary:
      'Covers how to create living pattern libraries, design system documentation tools (like Pattern Lab, Storybook, and Figma component libraries), and token pipelines.',
    concepts: [
      'Static style guides are dead on arrival; design systems must be living and versioned.',
      'Separation of structure, style, and content in component libraries.',
      'Using dynamic tokens (color, spacing, elevation) to drive multi-platform consistency.',
      'Making the pattern library the single source of truth for both designers and developers.',
    ],
    commentary:
      'In our portfolio, the design tokens (--accent: #b2ffe1, --bg-canvas, typography scales) directly drive Tailwind, CSS variables, and the Owner CMS without manual synchronization.',
  },
  {
    number: '04',
    title: 'The Atomic Workflow',
    summary:
      'Rethinks the product delivery process. Instead of linear waterfall handoffs (wireframe → visual mock → frontend slice → backend code), atomic design demands continuous cross-disciplinary collaboration.',
    concepts: [
      'Killing the "Big Reveal" presentation where stakeholders see un-tested designs too late.',
      'Designing in parallel: designers and engineers collaborating in browser and Figma concurrently.',
      'Content-driven design: testing real copy early rather than relying on Lorem Ipsum.',
      'Fast feedback loops using component-level prototypes.',
    ],
    commentary:
      'The best digital products are built by designers who understand front-end ergonomics and developers who care about visual typography. Atomic design creates the bridge between them.',
  },
  {
    number: '05',
    title: 'Maintaining Design Systems',
    summary:
      'Addresses governance, versioning, communication, and long-term evolutionary strategies for keeping design systems alive and adopted across organizations.',
    concepts: [
      'A design system is a living product serving other products, not a one-and-done project.',
      'Establishing clear contribution guidelines for new atoms and organisms.',
      'Semantic versioning and deprecation strategies for UI components.',
      'Measuring adoption and demonstrating tangible ROI across velocity and accessibility.',
    ],
    commentary:
      'Design systems die from neglect or over-engineering. Keeping your taxonomy simple, maintaining audit logs (like our dashboard changelog), and automating tests preserves system health for years.',
  },
];

export const atomicPrinciples: AtomicPrinciple[] = [
  {
    index: '/01',
    title: 'Do Not Fall into the "Over-Atomization" Trap',
    text: 'Not every <div> or text span needs to be an official design system atom. Create atoms only for truly reusable primitives (buttons, inputs, tokens, badges). Keep one-off micro-elements local to their organism.',
  },
  {
    index: '/02',
    title: 'Design Bi-Directionally (Micro & Macro)',
    text: 'Great designers bounce between designing a single button atom and an entire template page. Zoom in to polish optical alignment and focus rings; zoom out to evaluate overall information density.',
  },
  {
    index: '/03',
    title: 'Stress-Test with Worst-Case Data Early',
    text: 'Pages are your validation laboratory. Always populate your templates with 3-line German headlines, broken user avatars, 0-value states, and 9999+ notification badges before publishing components.',
  },
  {
    index: '/04',
    title: 'Establish a Shared Token Pipeline',
    text: 'Align your Figma styles with your CSS custom properties and code constants. If a color is called "--accent: #b2ffe1", use the exact same name across design files, code repositories, and documentation.',
  },
  {
    index: '/05',
    title: 'Prioritize Accessibility at the Atomic Level',
    text: 'Fixing accessibility at the Atom stage (keyboard focus outlines, semantic aria tags, 4.5:1 WCAG contrast) automatically cascades accessibility compliance to hundreds of downstream organisms and pages.',
  },
];

export const atomicMapping: AtomicMappingRow[] = [
  {
    level: '01 Atoms',
    figma: 'Variables & Style Presets (Colors, Typography, Radii)',
    react: 'Tailwind tokens (var(--accent)), <button>',
    example: 'Chamfer Button Primitive, SF Mono font scale',
  },
  {
    level: '02 Molecules',
    figma: 'Micro Components with Variants (Input field + helper text)',
    react: 'Compound components (<FieldInput />, <Badge />)',
    example: 'Search Form, Availability status indicator',
  },
  {
    level: '03 Organisms',
    figma: 'Large Feature Sections (Global header, card grids)',
    react: '<Header />, <ProjectCard />, <TestimonialsCarousel />',
    example: 'TechStackSection, Owner CMS Sidebar',
  },
  {
    level: '04 Templates',
    figma: 'Wireframe Layout Grids with slot frames',
    react: 'Layout shells with props (<AppShell />, <SiteGrid />)',
    example: 'CaseStudyPage layout, Two-column Vault Template',
  },
  {
    level: '05 Pages',
    figma: 'High-Fidelity Review Mockups with production copy',
    react: 'Next.js / Vite Route Components (<HomePage />)',
    example: 'Live PowerPack Case Study, Live Portfolio Homepage',
  },
];
