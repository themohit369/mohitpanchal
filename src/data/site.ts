export interface SocialLink {
  label: string;
  index: string;
  href: string;
}

export interface ExperienceHighlight {
  lead?: string;
  href?: string;
  text: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location?: string;
  period: string;
  highlights: ExperienceHighlight[];
  tools?: string;
  conflictNote?: string;
}

export type ProjectGroupId = "case-studies" | "brand-identity" | "websites" | "templates";

export interface ProjectGroupMeta {
  id: ProjectGroupId;
  homeTitle: string;
  homeRange: string;
  homeSubtitle: string;
  workTitle: string;
  workRange: string;
  workSubtitle: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year?: string;
  group: ProjectGroupId;
  image: string;
  imageSm?: string;
  alt: string;
  width: number;
  height: number;
  href?: string;
  showOnHome: boolean;
}

export interface TestimonialItem {
  id: string;
  index: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  avatar: string;
  alt: string;
}

export interface CaseStudyStep {
  label: string;
  heading: string;
  body: string;
}

export interface CaseStudyData {
  slug: "powerpack-elements" | "max-addons";
  title: string;
  category: string;
  conflictNote?: string;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
  };
  meta: Array<{ label: string; value: string }>;
  heroImage: { src: string; srcSm?: string; alt: string; width: number; height: number };
  intro: string;
  storyHeader: { kicker: string; subtitle: string; index: string };
  storySteps: CaseStudyStep[];
  storyImage: { src: string; srcSm?: string; alt: string; width: number; height: number };
  outcomeHeader: { kicker: string; subtitle: string; index: string };
  outcomeImage: { src: string; srcSm?: string; alt: string; width: number; height: number };
  outcomeHeading: string;
  outcomeBody: string;
  outcomeTags: string[];
}

export const SITE_CONFIG = {
  "name": "Mohit Panchal",
  "siteUrl": "https://mohitpanchal.vercel.app",
  "email": "mohitp846@gmail.com",
  "mailtoCta": "mailto:mohitp846@gmail.com?subject=Work%20Enquiry",
  "phoneDisplay": "+91 97991 60923",
  "phoneHref": "tel:+919799160923",
  "locationLines": [
    "Udaipur, Rajasthan",
    "India · 313001"
  ],
  "resumeHref": "/mohit-panchal-resume.pdf",
  "ogImage": "/images/og-image.webp",
  "logos": {
    "dark": "/images/brand/mohit-dark.svg",
    "light": "/images/brand/mohit-light.svg"
  },
  "contra": {
    "label": "Hire me on Contra",
    "href": "https://contra.com/mohitpanchal?utm_campaign=HireMeOnContra&utm_medium=fc8cd262-e37e-4703-83bf-ceed58c9f6dd"
  },
  "socials": [
    {
      "label": "LinkedIn",
      "index": "01",
      "href": "https://www.linkedin.com/in/mohitpanchal/"
    },
    {
      "label": "Dribbble",
      "index": "02",
      "href": "https://dribbble.com/mohitpanchal"
    },
    {
      "label": "Behance",
      "index": "03",
      "href": "https://www.behance.net/mohituix/"
    },
    {
      "label": "Instagram",
      "index": "04",
      "href": "https://www.instagram.com/themohit369/"
    },
    {
      "label": "GitHub",
      "index": "05",
      "href": "https://github.com/themohit369"
    }
  ],
  "footerTagline": [
    "India",
    "Working worldwide"
  ],
  "copyrightLines": [
    "© 2026 Mohit Panchal.",
    "Designed with Love ♥"
  ]
} as const;

export const AMBIENT_AUDIO_URL = "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3";

export const SEO_META = {
  "home": {
    "title": "Mohit Panchal — UI/UX Designer & Product Designer | Remote Worldwide",
    "description": "Explore the portfolio of Mohit Panchal, a UI/UX Designer and Product Designer serving Kota, Udaipur, Rajasthan and remote product teams across India and worldwide.",
    "ogTitle": "Mohit Panchal — UI/UX Designer & Product Designer | Remote Worldwide",
    "ogDescription": "UI/UX design, product design, design systems, web design, SaaS interfaces, and selected work by Mohit Panchal."
  },
  "work": {
    "title": "Product Design & UI/UX Portfolio — Mohit Panchal",
    "description": "Explore selected product design, UI/UX, brand identity, graphic design, and web design work by Mohit Panchal, including SaaS case studies and digital product experiences.",
    "ogTitle": "Product Design & UI/UX Portfolio — Mohit Panchal",
    "ogDescription": "Explore selected product design, UI/UX, brand identity, graphic design, and web design work by Mohit Panchal, including SaaS case studies and digital product experiences."
  },
  "about": {
    "title": "About — Product & UI/UX Designer | Mohit Panchal",
    "description": "Meet Mohit Panchal, a product and UI/UX designer working across SaaS products, design systems, brand identity, and front-end prototyping with teams worldwide.",
    "ogTitle": "About Mohit Panchal — Product & UI/UX Designer",
    "ogDescription": "Product and UI/UX designer working across SaaS products, design systems, brand identity, and front-end prototyping."
  },
  "notFound": {
    "title": "404 — This page failed the usability test | Mohit Panchal",
    "description": "404 — This page failed the usability test. Drag or snap the misplaced UI components back into the grid to fix the layout or return to the homepage.",
    "ogTitle": "404 — This page failed the usability test",
    "ogDescription": "Interactive usability-test 404 layout recovery page on Mohit Panchal’s portfolio."
  }
} as const;

export const HOME_COPY = {
  "heroLines": [
    "UI/UX Designer +",
    "Product Designer."
  ],
  "heroLead": "I enjoy turning complex product ideas into digital experiences that feel simple and useful. I work across UI/UX, design systems, and front-end prototyping, collaborating with startups and product teams worldwide.",
  "heroPrimaryCta": "Let's work together",
  "heroSecondaryCta": "View case studies",
  "workMarquee": "Selected Work",
  "workSectionFooterCopy": "A selection of websites, templates, visual systems and digital experiences created across the years.",
  "workSectionCta": "View All Projects",
  "aboutTeaser": {
    "kicker": "About",
    "metaLeft": "Product + UI/UX Designer",
    "metaRight": "India / Worldwide",
    "heading": "I believe great products happen when clarity, systems, & human intuition work together.",
    "body": "Over the past 10+ years, I've helped startups, SaaS companies, and product teams design digital experiences that feel effortless, intentional, and meaningful. My approach combines product thinking, UI/UX design, interface craft, and front-end awareness to create products that work clearly in the real world. I'm based in India and open to remote product design roles and select freelance collaborations worldwide.",
    "cta": "More about me",
    "image": {
      "src": "/images/about-portrait.webp",
      "srcSm": "/images/about-portrait-sm.webp",
      "alt": "Portrait of Mohit Panchal, UI/UX Designer and Product Designer in Rajasthan, India",
      "width": 960,
      "height": 1200
    }
  },
  "experienceSection": {
    "kicker": "02 · Experience",
    "metaRight": "2016 — Present · Selected Experience",
    "heading": "10+ years of designing digital experiences.",
    "body": "Working across product design, UI/UX, design systems and front-end thinking to turn complex problems into simple, useful digital products.",
    "cta": "View resume"
  },
  "testimonialsSection": {
    "kicker": "03 · Testimonials",
    "metaRight": "01 — 04 · Selected Feedback",
    "heading": "What it's like working together."
  },
  "contactMarquee": "Have a project in mind? Let's talk",
  "contactHeading": "Let's work together.",
  "contactCta": "Drop me a line"
} as const;

export const ABOUT_COPY = {
  "resumeLocationNote": "India · GMT +5:30 · Open to Remote Opportunities",
  "heading": "Designer, builder & curious human.",
  "intro": "I'm Mohit Panchal, a product and UI/UX designer based in India, working with startups and SaaS teams worldwide. I focus on turning complex product problems into clear interfaces, scalable design systems, and useful digital experiences.",
  "resumeSummary": "Design websites, product interfaces, theme templates, and visual assets for digital products. Work across interface design, responsive layouts, prototyping, and reusable UI patterns for startups and SaaS teams worldwide.",
  "portrait": {
    "src": "/images/about-portrait.webp",
    "srcSm": "/images/about-portrait-sm.webp",
    "alt": "Portrait of Mohit Panchal, UI/UX Designer and Product Designer in Rajasthan, India",
    "width": 960,
    "height": 1200
  },
  "story": {
    "kicker": "My story",
    "metaLeft": "Product Design + UI/UX",
    "metaRight": "10+ years",
    "heading": "I care about the space between how something looks and how it actually works.",
    "paragraphs": [
      "Over the last decade, I've worked across startups, SaaS products, and digital platforms, helping teams turn complex ideas into clear flows, thoughtful interfaces, and scalable systems. My work sits between product thinking, UI/UX design, and front-end prototyping, with a strong focus on clarity and usability.",
      "I'm especially interested in how people understand a product, where they hesitate, and what makes an interface feel intuitive. That curiosity shapes how I approach information hierarchy, interaction design, and visual craft. I'm based in India and open to remote product design roles and select collaborations with teams worldwide."
    ]
  },
  "experienceSection": {
    "kicker": "02 · Experience",
    "metaRight": "2016 — Present · Career timeline",
    "heading": "A decade of learning by designing and building.",
    "body": "My experience spans product design, UI/UX, web experiences and design systems, with every role shaping how I think about clarity, structure and useful digital products.",
    "cta": "View resume"
  },
  "skills": [
    "Design Systems",
    "Web Accessibility (WCAG)",
    "UX Design",
    "User Research",
    "User-Centered design",
    "Decision Making",
    "Wireframing",
    "Prototyping",
    "Visual Design",
    "Graphic Design",
    "Prototypes"
  ],
  "tools": [
    "Figma",
    "Adobe Illustrator",
    "Canva",
    "AI-Assisted Design",
    "HTML/CSS",
    "React (Vibe Coding)"
  ],
  "education": {
    "degree": "Computer Science Engineering",
    "period": "2012 — 2016"
  },
  "book": {
    "kicker": "Writing project",
    "metaLeft": "Book in progress",
    "metaRight": "2026",
    "title": "The Identity Code",
    "tagline": "You don't manifest what you want. You manifest who you are.",
    "description": "An exploration of identity, belief, memory, attention and the hidden systems that quietly shape our behaviour, decisions and repeated reality.",
    "status": "Currently writing · Coming soon",
    "cta": "Read preview edition",
    "previewHref": "/the-identity-code-preview-edition.pdf",
    "cover": {
      "src": "/images/the-identity-code-cover.webp",
      "srcSm": "/images/the-identity-code-cover-sm.webp",
      "alt": "The Identity Code book cover by Mohit Panchal",
      "width": 800,
      "height": 1067
    }
  }
} as const;

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    "id": "independent",
    "company": "Independent",
    "role": "Independent UI/UX Designer",
    "location": "Remote",
    "period": "Nov 2023 – Present",
    "highlights": [
      {
        "text": "Design and visual-production work for international freelance clients across e-commerce, wellness, and fashion."
      },
      {
        "lead": "Hope Roza",
        "href": "https://hoperoza.com/",
        "text": "(hoperoza.com — Singapore luxury women's footwear & handbags): product image design and editing, product video creation, and AI model selection and generation for product visuals (1-month engagement, Oct 2026)."
      },
      {
        "lead": "Patchies Studio",
        "href": "https://patchiesstudio.com/",
        "text": "(patchiesstudio.com — US wellness & sensory-products brand): logo and brand visual design work on a short-term project engagement (~2–3 weeks)."
      },
      {
        "lead": "PowerPack Addons for Elementor",
        "href": "https://powerpackelements.com/",
        "text": "(powerpackelements.com — WordPress addons product, 2.6M+ downloads): website redesign."
      },
      {
        "lead": "WPBricks Addons",
        "href": "https://wpbricksaddons.com/",
        "text": "(wpbricksaddons.com — WordPress addons product): website redesign."
      },
      {
        "lead": "Personal portfolio",
        "href": "https://mohitpanchal.vercel.app/",
        "text": "(mohitpanchal.vercel.app): designed and built end-to-end using AI-assisted (\"vibe\") coding workflows."
      },
      {
        "text": "End-to-end delivery: interface design, responsive layouts, prototyping, and reusable UI patterns using Figma and AI-assisted design workflows."
      }
    ],
    "tools": "Figma, Adobe Photoshop, React, Adobe Illustrator, AI-assisted design & development workflow."
  },
  {
    "id": "awesome-motive",
    "company": "Awesome Motive Inc. / WPBeginner",
    "role": "UI/UX Designer",
    "location": "Remote",
    "period": "May 2021 – Nov 2023",
    "highlights": [
      {
        "lead": "Designed for WPBeginner",
        "href": "https://www.wpbeginner.com/",
        "text": "(Awesome Motive's sister brand and the largest WordPress resource site for beginners): visual assets, theme templates, thumbnails, images, and UI for beginner-focused WordPress products and content."
      },
      {
        "text": "Designs and visual content contributed to a noticeable increase in user engagement; work was appreciated by the team for its impact on engagement."
      },
      {
        "lead": "Worked with SeedProd",
        "href": "https://www.seedprod.com/",
        "text": "(Awesome Motive's WordPress website builder) and created templates for the sales team using SeedProd."
      },
      {
        "text": "Worked across UI design and visual systems to create consistent, reusable interface patterns."
      }
    ],
    "tools": "Figma, Adobe XD, Adobe Photoshop, Adobe Illustrator, SeedProd, AI-assisted design workflows."
  },
  {
    "id": "ideabox-creations",
    "company": "IdeaBox Creations",
    "role": "UI/UX Designer",
    "location": "Remote",
    "period": "Nov 2018 — Apr 2021",
    "highlights": [
      {
        "text": "Designed websites, UI layouts, theme templates, and visual assets. Also worked on front-end implementation."
      },
      {
        "text": "Worked across interface design and responsive layouts, from initial design concepts through implementation."
      }
    ],
    "tools": "Figma, Adobe XD, Adobe Creative Suite, Elementor Page Builder, Beaver Builder, Oxygen Builder, User Interface Design, User Experience Design."
  },
  {
    "id": "webyot-technologies",
    "company": "Webyot Technologies",
    "role": "Graphic Web Designer",
    "period": "Jun 2016 — Oct 2018",
    "highlights": [
      {
        "text": "Designed websites, logos, brand visuals, and digital assets for client projects."
      },
      {
        "text": "Worked on front-end website implementation using HTML/CSS alongside visual and web design."
      }
    ]
  }
];

export const PROJECT_GROUPS: ProjectGroupMeta[] = [
  {
    "id": "case-studies",
    "homeTitle": "Featured Case Studies",
    "homeRange": "(01 — 02)",
    "homeSubtitle": "Product Design · UX/UI",
    "workTitle": "Product Design & UI/UX",
    "workRange": "(01 — 02)",
    "workSubtitle": "Product Design Case Studies"
  },
  {
    "id": "brand-identity",
    "homeTitle": "Brand Identity & Graphic Design",
    "homeRange": "(03 — 10)",
    "homeSubtitle": "Logo Design · Visual Identity · Icon Systems",
    "workTitle": "Brand Identity & Graphic Design",
    "workRange": "(03 — 10)",
    "workSubtitle": "Logo Design + Visual Identity"
  },
  {
    "id": "websites",
    "homeTitle": "Selected Product & Website Work",
    "homeRange": "(11 — 14)",
    "homeSubtitle": "Product Websites · UI · Web Design",
    "workTitle": "Selected Product & Website Work",
    "workRange": "(11 — 14)",
    "workSubtitle": "Product Websites · UI · Web Design"
  },
  {
    "id": "templates",
    "homeTitle": "Website Templates",
    "homeRange": "(15 — 19)",
    "homeSubtitle": "Website Design · E-commerce · Campaign UI",
    "workTitle": "Website Templates",
    "workRange": "(15 — 28)",
    "workSubtitle": "Website Design · E-commerce · Campaign UI"
  }
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    "id": "powerpack-elements-case",
    "index": "01",
    "title": "PowerPack Elements",
    "category": "Product Design · UX/UI",
    "year": "2025",
    "group": "case-studies",
    "image": "/images/case-study-powerpack-hero.webp",
    "imageSm": "/images/case-study-powerpack-hero-sm.webp",
    "alt": "PowerPack Elements product design and UX/UI case study",
    "width": 1600,
    "height": 1100,
    "href": "/work/powerpack-elements",
    "showOnHome": true
  },
  {
    "id": "max-addons-case",
    "index": "02",
    "title": "Max Addons for Bricks",
    "category": "Product Design · UX/UI",
    "year": "2025",
    "group": "case-studies",
    "image": "/images/case-study-max-addons-hero.webp",
    "imageSm": "/images/case-study-max-addons-hero-sm.webp",
    "alt": "Max Addons for Bricks product design and UX/UI case study",
    "width": 1600,
    "height": 1100,
    "href": "/work/max-addons",
    "showOnHome": true
  },
  {
    "id": "beaver-builder-icons",
    "index": "03",
    "title": "Beaver Builder Icon System",
    "category": "Icon Design · Visual System",
    "group": "brand-identity",
    "image": "/images/brand-beaver-builder-icons.webp",
    "imageSm": "/images/brand-beaver-builder-icons-sm.webp",
    "alt": "Beaver Builder icon system designed by Mohit Panchal",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "oxyextended-icons",
    "index": "04",
    "title": "OxyExtended Icon System",
    "category": "Icon Design · Visual System",
    "group": "brand-identity",
    "image": "/images/brand-oxyextended-icons.webp",
    "imageSm": "/images/brand-oxyextended-icons-sm.webp",
    "alt": "OxyExtended icon system designed by Mohit Panchal",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "powerpack-logo",
    "index": "05",
    "title": "PowerPack Elements",
    "category": "Logo Design · Visual Identity",
    "group": "brand-identity",
    "image": "/images/brand-powerpack-logo.webp",
    "imageSm": "/images/brand-powerpack-logo-sm.webp",
    "alt": "PowerPack Elements logo design",
    "width": 1200,
    "height": 900,
    "href": "/work/powerpack-elements",
    "showOnHome": true
  },
  {
    "id": "max-addons-logo",
    "index": "06",
    "title": "Max Addons",
    "category": "Logo Design · Brand Identity",
    "group": "brand-identity",
    "image": "/images/brand-max-addons-logo.webp",
    "imageSm": "/images/brand-max-addons-logo-sm.webp",
    "alt": "Max Addons brand identity and logo design",
    "width": 1200,
    "height": 900,
    "href": "/work/max-addons",
    "showOnHome": true
  },
  {
    "id": "the-drip-line-logo",
    "index": "07",
    "title": "The Drip Line",
    "category": "Logo Design · Brand Identity",
    "group": "brand-identity",
    "image": "/images/brand-the-drip-line-logo.webp",
    "imageSm": "/images/brand-the-drip-line-logo-sm.webp",
    "alt": "The Drip Line logo and brand identity",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "wpfomify-logo",
    "index": "08",
    "title": "WPFomify",
    "category": "Logo Design · Visual Identity",
    "group": "brand-identity",
    "image": "/images/brand-wpfomify-logo.webp",
    "imageSm": "/images/brand-wpfomify-logo-sm.webp",
    "alt": "WPFomify logo and visual identity",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "smart-docs-logo",
    "index": "09",
    "title": "SmartDocs",
    "category": "Logo Design · Visual Identity",
    "group": "brand-identity",
    "image": "/images/brand-smart-docs-logo.webp",
    "imageSm": "/images/brand-smart-docs-logo-sm.webp",
    "alt": "SmartDocs logo and visual identity",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "oxyextended-logo",
    "index": "10",
    "title": "OxyExtended",
    "category": "Logo Design · Visual Identity",
    "group": "brand-identity",
    "image": "/images/brand-oxyextended-logo.webp",
    "imageSm": "/images/brand-oxyextended-logo-sm.webp",
    "alt": "OxyExtended logo and visual identity",
    "width": 1200,
    "height": 900,
    "showOnHome": true
  },
  {
    "id": "ideabox-website",
    "index": "11",
    "title": "IdeaBox",
    "category": "Product & Website Design",
    "group": "websites",
    "image": "/images/website-ideabox-creations.webp",
    "imageSm": "/images/website-ideabox-creations-sm.webp",
    "alt": "IdeaBox website design",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "oxyextended-website",
    "index": "12",
    "title": "OxyExtended",
    "category": "Product & Website Design",
    "group": "websites",
    "image": "/images/website-oxyextended.webp",
    "imageSm": "/images/website-oxyextended-sm.webp",
    "alt": "OxyExtended website design",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "smartdocs-website",
    "index": "13",
    "title": "SmartDocs",
    "category": "Product & Website Design",
    "group": "websites",
    "image": "/images/website-smart-docs.webp",
    "imageSm": "/images/website-smart-docs-sm.webp",
    "alt": "SmartDocs website design",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "wpfomify-website",
    "index": "14",
    "title": "WPFomify",
    "category": "Product & Website Design",
    "group": "websites",
    "image": "/images/website-wpfomify.webp",
    "imageSm": "/images/website-wpfomify-sm.webp",
    "alt": "WPFomify website design",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "home-space-template",
    "index": "15",
    "title": "Home Space",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-home-space.webp",
    "imageSm": "/images/template-home-space-sm.webp",
    "alt": "Home Space website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "furniture-template",
    "index": "16",
    "title": "Furniture",
    "category": "E-commerce Website",
    "group": "templates",
    "image": "/images/template-furniture-store.webp",
    "imageSm": "/images/template-furniture-store-sm.webp",
    "alt": "Furniture e-commerce website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "design-agency-template",
    "index": "17",
    "title": "Design Agency",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-design-agency.webp",
    "imageSm": "/images/template-design-agency-sm.webp",
    "alt": "Design agency website template",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "digital-marketing-template",
    "index": "18",
    "title": "Digital Marketing",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-digital-marketing.webp",
    "imageSm": "/images/template-digital-marketing-sm.webp",
    "alt": "Digital marketing website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "builder-real-estate-template",
    "index": "19",
    "title": "Builder / Real Estate",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-builder-real-estate.webp",
    "imageSm": "/images/template-builder-real-estate-sm.webp",
    "alt": "Builder and real estate website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": true
  },
  {
    "id": "powerpack-anniversary-template",
    "index": "20",
    "title": "PowerPack Anniversary",
    "category": "Campaign Website",
    "group": "templates",
    "image": "/images/template-powerpack-anniversary.webp",
    "imageSm": "/images/template-powerpack-anniversary-sm.webp",
    "alt": "PowerPack anniversary campaign website",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "black-friday-template",
    "index": "21",
    "title": "Black Friday",
    "category": "Campaign Design + UI",
    "group": "templates",
    "image": "/images/template-black-friday-campaign.webp",
    "imageSm": "/images/template-black-friday-campaign-sm.webp",
    "alt": "Black Friday campaign website and UI design",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "fitness-template",
    "index": "22",
    "title": "Fitness",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-fitness-landing.webp",
    "imageSm": "/images/template-fitness-landing-sm.webp",
    "alt": "Fitness website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "jewellery-template",
    "index": "23",
    "title": "Jewellery",
    "category": "E-commerce Website",
    "group": "templates",
    "image": "/images/template-jewellery-ecommerce.webp",
    "imageSm": "/images/template-jewellery-ecommerce-sm.webp",
    "alt": "Jewellery e-commerce website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "food-restaurant-template",
    "index": "24",
    "title": "Food & Restaurant",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-food-restaurant.webp",
    "imageSm": "/images/template-food-restaurant-sm.webp",
    "alt": "Food and restaurant website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "max-addons-website-template",
    "index": "25",
    "title": "Max Addons",
    "category": "Product Website + UI",
    "group": "templates",
    "image": "/images/template-max-addons.webp",
    "imageSm": "/images/template-max-addons-sm.webp",
    "alt": "Max Addons product website design",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "travel-template",
    "index": "26",
    "title": "Travel",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-travel-agency.webp",
    "imageSm": "/images/template-travel-agency-sm.webp",
    "alt": "Travel website design template",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "web-template-13",
    "index": "27",
    "title": "Web Template 13",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-editorial-sections-01.webp",
    "imageSm": "/images/template-editorial-sections-01-sm.webp",
    "alt": "Web template 13",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  },
  {
    "id": "web-template-14",
    "index": "28",
    "title": "Web Template 14",
    "category": "Website Design",
    "group": "templates",
    "image": "/images/template-editorial-sections-02.webp",
    "imageSm": "/images/template-editorial-sections-02-sm.webp",
    "alt": "Web template 14",
    "width": 1600,
    "height": 1100,
    "showOnHome": false
  }
];

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    "id": "keri-lynn-engel",
    "index": "01",
    "quote": "Mohit has a great work ethic - always reliable and never missed a deadline!",
    "name": "Keri Lynn Engel",
    "role": "Program Manager",
    "company": "Exploding Topics",
    "avatar": "/images/testimonial-keri-lynn-engel.webp",
    "alt": "Keri Lynn Engel"
  },
  {
    "id": "adrian-try",
    "index": "02",
    "quote": "I enjoyed working with Mohit on the WPBeginner team. He consistently delivered clear, well-designed graphics that complemented the articles I and the team were writing. He stayed on schedule, was easy to work with, and always came across as approachable and responsive.",
    "name": "Adrian Try",
    "role": "WordPress Content Writer",
    "company": "Awesome Motive, Inc.",
    "avatar": "/images/testimonial-adrian-try.webp",
    "alt": "Adrian Try"
  },
  {
    "id": "mohammad-shohag",
    "index": "03",
    "quote": "Working with Mohit was always a great experience. He has a strong eye for design, communicates clearly, and brings a thoughtful, user-focused approach to his work. He's collaborative, reliable, and genuinely easy to work with.",
    "name": "Mohammad Shohag",
    "role": "UI/UX Designer",
    "company": "SeedProd · Awesome Motive Inc.",
    "avatar": "/images/testimonial-mohammad-shohag.webp",
    "alt": "Mohammad Shohag"
  },
  {
    "id": "kishan-jasani",
    "index": "04",
    "quote": "I had a fantastic experience working with Mohit on our design projects. He consistently delivers creative, user-focused UI/UX solutions and always communicates clearly and professionally. Mohit's collaborative approach and attention to detail make him a pleasure to work with.",
    "name": "Kishan Jasani",
    "role": "Senior Web Engineer",
    "company": "WordPress VIP Projects",
    "avatar": "/images/testimonial-kishan-jasani.webp",
    "alt": "Kishan Jasani"
  }
];

export const CASE_STUDIES: Record<CaseStudyData["slug"], CaseStudyData> = {
  "powerpack-elements": {
    "slug": "powerpack-elements",
    "title": "PowerPack Elements",
    "category": "Product Design · UX/UI",
    "conflictNote": "CONFLICT: Portfolio (A) dates this IdeaBox Creations case study as 2025; Resume (B) lists IdeaBox Creations tenure as Nov 2018 – Apr 2021. Preserved verbatim portfolio metadata.",
    "seo": {
      "title": "PowerPack Elements — Product Design & UI/UX Case Study | Mohit Panchal",
      "description": "A product design and UI/UX case study for PowerPack Elements, exploring usability, interface consistency, reusable UI patterns, design systems, and scalable Elementor product design.",
      "ogTitle": "PowerPack Elements — Product Design & UI/UX Case Study | Mohit Panchal",
      "ogDescription": "A product design case study covering UI/UX, reusable interface patterns, design systems, and scalable Elementor product design."
    },
    "meta": [
      {
        "label": "Year",
        "value": "2025"
      },
      {
        "label": "Role",
        "value": "Product + UI/UX Designer"
      },
      {
        "label": "Timeline",
        "value": "8 Weeks"
      },
      {
        "label": "Platform",
        "value": "Figma + Elementor"
      },
      {
        "label": "Company",
        "value": "IdeaBox Creations"
      }
    ],
    "heroImage": {
      "src": "/images/case-study-powerpack-hero.webp",
      "srcSm": "/images/case-study-powerpack-hero-sm.webp",
      "alt": "PowerPack Elements Elementor product design interface",
      "width": 1600,
      "height": 1000
    },
    "intro": "PowerPack Elements is an Elementor addon by IdeaBox Creations, built around a large library of widgets and customization controls. I worked on the product and UI/UX experience to make interactions clearer, improve interface consistency, and create reusable patterns that could scale as the plugin grew.",
    "storyHeader": {
      "kicker": "The Story",
      "subtitle": "Product Challenge • UX Solution • UI System",
      "index": "01"
    },
    "storySteps": [
      {
        "label": "Challenge",
        "heading": "Making a powerful Elementor plugin feel simple to use.",
        "body": "As PowerPack expanded across more widgets, settings, and customization options, the experience needed to stay easy to understand. The core challenge was reducing interface inconsistency without limiting the flexibility that Elementor users expect."
      },
      {
        "label": "Solution",
        "heading": "Build one visual language instead of isolated interfaces.",
        "body": "I approached repeated controls, states, and interaction patterns as one connected system instead of designing each interface in isolation. That meant simplifying hierarchy, standardising reusable components, and making common actions more predictable across the product."
      },
      {
        "label": "Design",
        "heading": "Product thinking with implementation in mind.",
        "body": "The UI was designed with Elementor behaviour, development constraints, responsive states, and long-term maintainability in mind. Visual polish mattered, but the bigger goal was a product system that designers and developers could work with consistently."
      }
    ],
    "storyImage": {
      "src": "/images/case-study-powerpack-story.webp",
      "srcSm": "/images/case-study-powerpack-story-sm.webp",
      "alt": "PowerPack Elements UI/UX design system and Elementor interface",
      "width": 1600,
      "height": 1000
    },
    "outcomeHeader": {
      "kicker": "Outcome",
      "subtitle": "Reflection",
      "index": "02"
    },
    "outcomeImage": {
      "src": "/images/case-study-powerpack-final.webp",
      "srcSm": "/images/case-study-powerpack-final-sm.webp",
      "alt": "PowerPack Elements final product interface and reusable UI patterns",
      "width": 1600,
      "height": 1000
    },
    "outcomeHeading": "Better structure. Better usability. Better product experience.",
    "outcomeBody": "The project helped establish a more consistent way to think about hierarchy, reusable UI patterns, and implementation across a growing Elementor product. It also reinforced how closely product design, design systems, and front-end constraints need to work together.",
    "outcomeTags": [
      "Design System Thinking",
      "Scalable UI Patterns",
      "Developer Friendly Design"
    ]
  },
  "max-addons": {
    "slug": "max-addons",
    "title": "Max Addons for Bricks",
    "category": "Product Design · UX/UI",
    "seo": {
      "title": "Max Addons — Product, Brand & UI/UX Case Study",
      "description": "A design case study for Max Addons for Bricks covering product positioning, brand identity, UI/UX design, reusable components, and a scalable marketing website.",
      "ogTitle": "Max Addons — Product, Brand & UI/UX Case Study | Mohit Panchal",
      "ogDescription": "A product and brand design case study covering UI/UX, visual identity, design systems, and website design for Max Addons for Bricks."
    },
    "meta": [
      {
        "label": "Year",
        "value": "2025"
      },
      {
        "label": "Role",
        "value": "Product + Brand Designer"
      },
      {
        "label": "Timeline",
        "value": "6 Weeks"
      },
      {
        "label": "Platform",
        "value": "Figma + Bricks Builder"
      },
      {
        "label": "Company",
        "value": "Max Addons"
      }
    ],
    "heroImage": {
      "src": "/images/case-study-max-addons-hero.webp",
      "srcSm": "/images/case-study-max-addons-hero-sm.webp",
      "alt": "Max Addons for Bricks product branding and website design",
      "width": 1600,
      "height": 1000
    },
    "intro": "Max Addons for Bricks is a Bricks Builder addon designed to extend the website-building experience with additional elements and tools. I worked across product positioning, brand identity, and the marketing website to create a clear visual system that made the product easier to understand and more consistent across its digital touchpoints.",
    "storyHeader": {
      "kicker": "The Story",
      "subtitle": "Brand Challenge • UX Solution • Design System",
      "index": "01"
    },
    "storySteps": [
      {
        "label": "Challenge",
        "heading": "Building a new product identity while creating trust from day one.",
        "body": "As a newer product in the Bricks Builder ecosystem, Max Addons needed to communicate credibility quickly while explaining a growing set of features to designers, developers, and agencies. The challenge was to build a recognizable identity without making the product feel visually complicated or difficult to evaluate."
      },
      {
        "label": "Solution",
        "heading": "Create a cohesive brand backed by a conversion-focused website.",
        "body": "I created a visual identity and carried it into the marketing website through a clearer information hierarchy, reusable UI components, and consistent interaction patterns. The goal was to help visitors understand what Max Addons offers, discover relevant features faster, and move through the site with less friction."
      },
      {
        "label": "Design",
        "heading": "Designing a scalable experience for both the product and the brand.",
        "body": "The identity, interface components, and responsive page layouts were designed as one connected system. That made it easier to keep the brand consistent as new pages and product features were added, while giving the marketing experience enough flexibility to evolve with the product."
      }
    ],
    "storyImage": {
      "src": "/images/case-study-max-addons-story.webp",
      "srcSm": "/images/case-study-max-addons-story-sm.webp",
      "alt": "Max Addons for Bricks brand identity and UI design system",
      "width": 1600,
      "height": 1000
    },
    "outcomeHeader": {
      "kicker": "Outcome",
      "subtitle": "Reflection",
      "index": "02"
    },
    "outcomeImage": {
      "src": "/images/case-study-max-addons-final.webp",
      "srcSm": "/images/case-study-max-addons-final-sm.webp",
      "alt": "Max Addons for Bricks marketing website and responsive UI design",
      "width": 1600,
      "height": 1000
    },
    "outcomeHeading": "A stronger identity supported by a modern digital experience.",
    "outcomeBody": "The final experience brought the brand, product messaging, and website UI into one consistent system. It created a clearer way to present features, strengthened the visual identity, and gave the product a reusable design foundation for future marketing pages and content.",
    "outcomeTags": [
      "Brand Identity",
      "Marketing Website",
      "Design System"
    ]
  }
};
