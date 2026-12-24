import type { SiteContent } from "./types";

/** Every word, link and picture on the site. The dashboard saves changes on top of this. */
export const defaultContent: SiteContent = {
  "site": {
    "name": "Mohit Panchal",
    "nameLines": [
      "Mohit",
      "Panchal"
    ],
    "heroImage": "mohit-hero.webp",
    "heroImageAlt": "Portrait of Mohit Panchal",
    "workHeading": "Selected work",
    "workIntro": "Product design case studies, brand identity systems, icon libraries, websites, and UI templates built across startups and WordPress product teams.",
    "toolsHeading": "Tools I work with",
    "quotesHeading": "What it's like working together",
    "footerHeading": "Say Hello!"
  },
  "hero": {
    "place": "INDIA 25.2138° N, 75.8648° E",
    "availability": "Available for remote roles worldwide",
    "heroLines": [
      "UI/UX Designer +",
      "Product Designer."
    ],
    "heroLead": "I enjoy turning complex product ideas into digital experiences that feel simple and useful. I work across UI/UX, design systems, and front-end prototyping, collaborating with startups and product teams worldwide.",
    "workSectionCta": "View All Projects",
    "aboutTeaser": {
      "heading": "I believe great products happen when clarity, systems, & human intuition work together.",
      "body": "Over the past 10+ years, I've helped startups, SaaS companies, and product teams design digital experiences that feel effortless, intentional, and meaningful. My approach combines product thinking, UI/UX design, interface craft, and front-end awareness to create products that work clearly in the real world. I'm based in India and open to remote product design roles and select freelance collaborations worldwide.",
      "cta": "More about me"
    }
  },
  "links": {
    "email": "mohitp846@gmail.com",
    "resume": "/mohit-panchal-resume.pdf",
    "contra": "https://contra.com/mohitpanchal?utm_campaign=HireMeOnContra&utm_medium=fc8cd262-e37e-4703-83bf-ceed58c9f6dd",
    "guide": "https://themohit369.gumroad.com/l/najqgf",
    "social": [
      {
        "name": "LinkedIn",
        "href": "https://www.linkedin.com/in/mohitpanchal/"
      },
      {
        "name": "Dribbble",
        "href": "https://dribbble.com/mohitpanchal"
      },
      {
        "name": "Instagram",
        "href": "https://www.instagram.com/themohit369/"
      },
      {
        "name": "GitHub",
        "href": "https://github.com/themohit369"
      }
    ],
    "footer": [
      {
        "name": "DesignIndex",
        "href": "https://designindex-tools.vercel.app/"
      },
      {
        "name": "Buy me a coffee",
        "href": "https://buymeacoffee.com/mohitpanchal"
      }
    ]
  },
  "look": {
    "paper": "#ffffff",
    "ink": "#111111",
    "accent": "#1f4bff",
    "heading": "Manrope",
    "body": "Inter Tight",
    "mono": "Geist Mono",
    "headingFile": "",
    "bodyFile": "",
    "styles": {
      "name": { "size": 196, "weight": 500 },
      "heading": { "size": 88, "weight": 500 },
      "title": { "size": 42, "weight": 500 },
      "intro": { "size": 22, "weight": 450 },
      "text": { "size": 16, "weight": 450 },
      "label": { "size": 12, "weight": 400 }
    },
    "radius": 16,
    "grain": 30,
    "card": "#fcfcfa",
    "cardInk": "#0a0a0a"
  },
  "sections": {
    "work": true,
    "about": true,
    "experience": true,
    "tools": true,
    "quotes": true,
    "gridLines": true,
    "grain": false,
    "sound": true,
    "inspect": true,
    "loader": true,
    "glass": true
  },
  "groups": [
    {
      "id": "case-studies",
      "title": "Case Studies"
    },
    {
      "id": "brand-identity",
      "title": "Brand Identity & Graphic Design"
    },
    {
      "id": "websites",
      "title": "Selected Product & Website Work"
    },
    {
      "id": "templates",
      "title": "Website Templates"
    }
  ],
  "projects": [
    {
      "id": "wordcamp-rajasthan-logo",
      "title": "WordCamp Rajasthan",
      "category": "Logo Design · Visual Identity",
      "group": "case-studies",
      "summary": "Logo designed as a community contribution, rooted in Rajasthani folk culture.",
      "img": "wordcamp-rajasthan-logo-card.webp",
      "alt": "WordCamp Rajasthan logo design and visual identity moodboard inspired by Rajasthani folk culture",
      "case": "wordcamp-rajasthan"
    },
    {
      "id": "max-addons-case",
      "title": "Max Addons for Bricks",
      "category": "Product Design · UX/UI",
      "group": "case-studies",
      "summary": "Product positioning, brand identity, and conversion-focused marketing website.",
      "img": "case-study-max-addons-hero.webp",
      "alt": "Max Addons for Bricks product design and UX/UI case study",
      "case": "max-addons"
    },
    {
      "id": "powerpack-elements-case",
      "title": "PowerPack Elements",
      "category": "Product Design · UX/UI",
      "group": "case-studies",
      "summary": "Scalable UI patterns and consistent controls across an Elementor widget suite.",
      "img": "case-study-powerpack-hero.webp",
      "alt": "PowerPack Elements product design and UX/UI case study",
      "case": "powerpack-elements"
    },
    {
      "id": "beaver-builder-icons",
      "title": "Beaver Builder Icon System",
      "category": "Icon Design · Visual System",
      "group": "brand-identity",
      "summary": "Custom module and builder icon system designed for crisp visual clarity.",
      "img": "brand-beaver-builder-icons.webp",
      "alt": "Beaver Builder icon system designed by Mohit Panchal"
    },
    {
      "id": "oxyextended-icons",
      "title": "OxyExtended Icon System",
      "category": "Icon Design · Visual System",
      "group": "brand-identity",
      "summary": "Consistent geometric icon library built for Oxygen Builder modules.",
      "img": "brand-oxyextended-icons.webp",
      "alt": "OxyExtended icon system designed by Mohit Panchal"
    },
    {
      "id": "powerpack-logo",
      "title": "PowerPack Elements",
      "category": "Logo Design · Visual Identity",
      "group": "brand-identity",
      "summary": "Brand mark and visual identity for PowerPack Elements.",
      "img": "brand-powerpack-logo.webp",
      "alt": "PowerPack Elements logo design",
      "case": "powerpack-elements"
    },
    {
      "id": "the-drip-line-logo",
      "title": "The Drip Line",
      "category": "Logo Design · Brand Identity",
      "group": "brand-identity",
      "summary": "Minimalist wordmark and brand identity for The Drip Line.",
      "img": "brand-the-drip-line-logo.webp",
      "alt": "The Drip Line logo and brand identity"
    },
    {
      "id": "max-addons-logo",
      "title": "Max Addons",
      "category": "Logo Design · Brand Identity",
      "group": "brand-identity",
      "summary": "Visual identity and logo system for Max Addons for Bricks.",
      "img": "brand-max-addons-logo.webp",
      "alt": "Max Addons brand identity and logo design",
      "case": "max-addons"
    },
    {
      "id": "wpfomify-logo",
      "title": "WPFomify",
      "category": "Logo Design · Visual Identity",
      "group": "brand-identity",
      "summary": "Product logo and visual identity for WPFomify social proof plugin.",
      "img": "brand-wpfomify-logo.webp",
      "alt": "WPFomify logo and visual identity"
    },
    {
      "id": "smart-docs-logo",
      "title": "SmartDocs",
      "category": "Logo Design · Visual Identity",
      "group": "brand-identity",
      "summary": "Clean documentation product mark and brand visual language.",
      "img": "brand-smart-docs-logo.webp",
      "alt": "SmartDocs logo and visual identity"
    },
    {
      "id": "oxyextended-logo",
      "title": "OxyExtended",
      "category": "Logo Design · Visual Identity",
      "group": "brand-identity",
      "summary": "Logo and visual identity for OxyExtended product suite.",
      "img": "brand-oxyextended-logo.webp",
      "alt": "OxyExtended logo and visual identity"
    },
    {
      "id": "ideabox-website",
      "title": "IdeaBox",
      "category": "Product & Website Design",
      "group": "websites",
      "summary": "Company website and product showcase architecture for IdeaBox Creations.",
      "img": "website-ideabox-creations.webp",
      "alt": "IdeaBox website design"
    },
    {
      "id": "oxyextended-website",
      "title": "OxyExtended",
      "category": "Product & Website Design",
      "group": "websites",
      "summary": "Marketing site and product UI design for OxyExtended.",
      "img": "website-oxyextended.webp",
      "alt": "OxyExtended website design"
    },
    {
      "id": "smartdocs-website",
      "title": "SmartDocs",
      "category": "Product & Website Design",
      "group": "websites",
      "summary": "Knowledge-base plugin product landing page and UI.",
      "img": "website-smart-docs.webp",
      "alt": "SmartDocs website design"
    },
    {
      "id": "wpfomify-website",
      "title": "WPFomify",
      "category": "Product & Website Design",
      "group": "websites",
      "summary": "Conversion-focused product website for WPFomify.",
      "img": "website-wpfomify.webp",
      "alt": "WPFomify website design"
    },
    {
      "id": "home-space-template",
      "title": "Home Space",
      "category": "Website Design",
      "group": "templates",
      "summary": "Modern interior and architecture website template.",
      "img": "template-home-space.webp",
      "alt": "Home Space website design template"
    },
    {
      "id": "furniture-template",
      "title": "Furniture",
      "category": "E-commerce Website",
      "group": "templates",
      "summary": "Editorial e-commerce storefront template for furniture.",
      "img": "template-furniture-store.webp",
      "alt": "Furniture e-commerce website design template"
    },
    {
      "id": "design-agency-template",
      "title": "Design Agency",
      "category": "Website Design",
      "group": "templates",
      "summary": "Minimal agency portfolio and services website template.",
      "img": "template-design-agency.webp",
      "alt": "Design agency website template"
    },
    {
      "id": "digital-marketing-template",
      "title": "Digital Marketing",
      "category": "Website Design",
      "group": "templates",
      "summary": "Lead-generation website layout for digital marketing teams.",
      "img": "template-digital-marketing.webp",
      "alt": "Digital marketing website design template"
    },
    {
      "id": "builder-real-estate-template",
      "title": "Builder / Real Estate",
      "category": "Website Design",
      "group": "templates",
      "summary": "Property and architectural showcase website template.",
      "img": "template-builder-real-estate.webp",
      "alt": "Builder and real estate website design template"
    },
    {
      "id": "powerpack-anniversary-template",
      "title": "PowerPack Anniversary",
      "category": "Campaign Website",
      "group": "templates",
      "summary": "Anniversary campaign landing experience for PowerPack.",
      "img": "template-powerpack-anniversary.webp",
      "alt": "PowerPack anniversary campaign website"
    },
    {
      "id": "black-friday-template",
      "title": "Black Friday",
      "category": "Campaign Design + UI",
      "group": "templates",
      "summary": "High-contrast seasonal campaign UI and promotional layout.",
      "img": "template-black-friday-campaign.webp",
      "alt": "Black Friday campaign website and UI design"
    },
    {
      "id": "fitness-template",
      "title": "Fitness",
      "category": "Website Design",
      "group": "templates",
      "summary": "Dynamic studio and fitness membership landing template.",
      "img": "template-fitness-landing.webp",
      "alt": "Fitness website design template"
    },
    {
      "id": "jewellery-template",
      "title": "Jewellery",
      "category": "E-commerce Website",
      "group": "templates",
      "summary": "Refined product showcase template for fine jewellery.",
      "img": "template-jewellery-ecommerce.webp",
      "alt": "Jewellery e-commerce website design template"
    },
    {
      "id": "food-restaurant-template",
      "title": "Food & Restaurant",
      "category": "Website Design",
      "group": "templates",
      "summary": "Warm culinary menu and reservation website template.",
      "img": "template-food-restaurant.webp",
      "alt": "Food and restaurant website design template"
    },
    {
      "id": "max-addons-website-template",
      "title": "Max Addons",
      "category": "Product Website + UI",
      "group": "templates",
      "summary": "Product landing template crafted for Bricks Builder addons.",
      "img": "template-max-addons.webp",
      "alt": "Max Addons product website design"
    },
    {
      "id": "travel-template",
      "title": "Travel",
      "category": "Website Design",
      "group": "templates",
      "summary": "Destination discovery and itinerary website template.",
      "img": "template-travel-agency.webp",
      "alt": "Travel website design template"
    },
    {
      "id": "web-template-13",
      "title": "Organic Farm",
      "category": "Website Design",
      "group": "templates",
      "summary": "Modular editorial section system for landing pages.",
      "img": "template-editorial-sections-01.webp",
      "alt": "Organic farm website design template"
    },
    {
      "id": "web-template-14",
      "title": "Section Library",
      "category": "Website Design",
      "group": "templates",
      "summary": "Structured grid and typography section patterns.",
      "img": "template-editorial-sections-02.webp",
      "alt": "Section library website design template"
    }
  ],
  "homeWork": [
    "wordcamp-rajasthan-logo",
    "max-addons-case",
    "beaver-builder-icons",
    "max-addons-logo",
    "wpfomify-logo",
    "ideabox-website",
    "the-drip-line-logo",
    "powerpack-logo",
    "digital-marketing-template",
    "home-space-template",
    "fitness-template"
  ],
  "cases": {
    "powerpack-elements": {
      "slug": "powerpack-elements",
      "title": "PowerPack Elements",
      "intro": "PowerPack Elements is an Elementor addon by IdeaBox Creations, built around a large library of widgets and customization controls. I worked on the product and UI/UX experience to make interactions clearer, improve interface consistency, and create reusable patterns that could scale as the plugin grew.",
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
        "img": "case-study-powerpack-hero.webp",
        "alt": "PowerPack Elements Elementor product design interface"
      },
      "storyTitle": "Product Challenge • UX Solution • UI System",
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
        "img": "case-study-powerpack-story.webp",
        "alt": "PowerPack Elements UI/UX design system and Elementor interface"
      },
      "outcomeTitle": "Reflection",
      "outcomeHeading": "Better structure. Better usability. Better product experience.",
      "outcomeBody": "The project helped establish a more consistent way to think about hierarchy, reusable UI patterns, and implementation across a growing Elementor product. It also reinforced how closely product design, design systems, and front-end constraints need to work together.",
      "outcomeTags": [
        "Design System Thinking",
        "Scalable UI Patterns",
        "Developer Friendly Design"
      ],
      "outcomeImage": {
        "img": "case-study-powerpack-final.webp",
        "alt": "PowerPack Elements final product interface and reusable UI patterns"
      },
      "nextSlug": "wordcamp-rajasthan"
    },
    "max-addons": {
      "slug": "max-addons",
      "title": "Max Addons for Bricks",
      "intro": "Max Addons for Bricks is a Bricks Builder addon designed to extend the website-building experience with additional elements and tools. I worked across product positioning, brand identity, and the marketing website to create a clear visual system that made the product easier to understand and more consistent across its digital touchpoints.",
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
        "img": "case-study-max-addons-hero.webp",
        "alt": "Max Addons for Bricks product branding and website design"
      },
      "storyTitle": "Brand Challenge • UX Solution • Design System",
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
        "img": "case-study-max-addons-story.webp",
        "alt": "Max Addons for Bricks brand identity and UI design system"
      },
      "outcomeTitle": "Reflection",
      "outcomeHeading": "A stronger identity supported by a modern digital experience.",
      "outcomeBody": "The final experience brought the brand, product messaging, and website UI into one consistent system. It created a clearer way to present features, strengthened the visual identity, and gave the product a reusable design foundation for future marketing pages and content.",
      "outcomeTags": [
        "Brand Identity",
        "Marketing Website",
        "Product UI"
      ],
      "outcomeImage": {
        "img": "case-study-max-addons-final.webp",
        "alt": "Max Addons for Bricks marketing website and responsive UI design"
      },
      "nextSlug": "powerpack-elements"
    },
    "wordcamp-rajasthan": {
      "slug": "wordcamp-rajasthan",
      "title": "WordCamp Rajasthan",
      "intro": "I designed the logo for WordCamp Rajasthan as my contribution to the WordPress community. The visual identity is inspired by the vibrant culture, traditions, and artistic heritage of Rajasthan, bringing the regional spirit into the WordPress community through a distinctive identity that connects traditional aesthetics with a contemporary visual language.",
      "meta": [
        {
          "label": "Year",
          "value": "Jul – Aug 2026"
        },
        {
          "label": "Role",
          "value": "Contributor — Graphic Design (Logo, OG & Social Graphics, Website)"
        },
        {
          "label": "Platform",
          "value": "Figma + AI-assisted Visual Exploration"
        }
      ],
      "heroImage": {
        "img": "wordcamp-rajasthan-logo-construction.webp",
        "alt": "WordCamp Rajasthan logo construction grid showing the design process from pencil sketch to final logo mark"
      },
      "storyTitle": "Cultural Challenge • Identity Solution • Visual Language",
      "storySteps": [
        {
          "label": "Challenge",
          "heading": "Bringing Rajasthan's cultural identity into the WordPress community.",
          "body": "The challenge was to create an identity that represents Rajasthan beyond its familiar landmarks. I wanted to capture the region's broader cultural character, from folk traditions and architecture to music, dance, textiles, and cuisine, while keeping the WordPress identity at its heart."
        },
        {
          "label": "Solution",
          "heading": "A visual identity rooted in culture and community.",
          "body": "I explored traditional Rajasthani patterns, colours, architectural details, and folk art to build a visual direction around the WordPress symbol. The approach brings together regional cultural elements and the recognisable WordPress identity into one cohesive visual expression."
        },
        {
          "label": "Design",
          "heading": "Translating Rajasthan's heritage into a visual language.",
          "body": "The design exploration draws inspiration from Rajasthani folk musicians, traditional dancers, heritage architecture, Bandhani textiles, and local cuisine. These references helped establish a distinctive visual language that feels vibrant, expressive, and connected to the region."
        }
      ],
      "storyImage": {
        "img": "wordcamp-rajasthan-logo-moodboard.webp",
        "alt": "WordCamp Rajasthan logo design moodboard with Rajasthani folk dance, music, architecture, textiles, and cuisine"
      },
      "outcomeTitle": "Reflection",
      "outcomeHeading": "Celebrating regional culture through a shared identity.",
      "outcomeBody": "The resulting direction brings Rajasthan's cultural richness into the WordPress community through a recognisable logo and a growing collection of visual assets and branding applications.",
      "closingLine": "Rooted in Rajasthan. Connected by WordPress.",
      "outcomeTags": [
        "Logo Design",
        "Visual Identity",
        "WordPress Community"
      ],
      "outcomeImage": {
        "img": "wordcamp-rajasthan-tote-bag-logo.webp",
        "alt": "WordCamp Rajasthan logo printed on a tote bag with traditional Rajasthani folk patterns"
      },
      "nextSlug": "max-addons"
    }
  },
  "tools": [
    {
      "name": "UI & Visual Design",
      "tools": [
        "Figma",
        "Adobe Photoshop",
        "Adobe Illustrator",
        "Adobe XD",
        "Adobe Creative Suite",
        "Canva",
        "Sketch"
      ]
    },
    {
      "name": "Front-End & Builders",
      "tools": [
        "React",
        "HTML / CSS",
        "Elementor",
        "Bricks Builder",
        "Oxygen Builder",
        "SeedProd",
        "VS Code",
        "Antigravity"
      ]
    },
    {
      "name": "Workflow",
      "tools": [
        "Templates & Graphics",
        "WCAG Accessibility",
        "Slack",
        "Asana"
      ]
    },
    {
      "name": "AI Tools",
      "tools": [
        "Claude",
        "Gemini",
        "ChatGPT",
        "Muse",
        "Google AI Studio"
      ]
    }
  ],
  "quotes": [
    {
      "id": "mohit-aneja",
      "quote": "I had the pleasure of working with Mohit on SaaS product design. He has a great eye for turning messy, complex features into something that makes sense for the user, and his Figma systems made design-to-dev handoffs much smoother. Any product team would be lucky to have him.",
      "name": "Mohit Aneja",
      "role": "Director of Engineering (Data & AI)",
      "company": "Datanitiv",
      "avatar": "testimonial-mohit-aneja.webp"
    },
    {
      "id": "allison-hott",
      "quote": "Mohit is a talented designer. He’s also friendly, reliable, and was always great to work with during our time together at Awesome Motive. Highly recommend him.",
      "name": "Allison Hott",
      "role": "Laboratory Transcriptionist",
      "company": "Muskoka Algonquin Healthcare",
      "avatar": "testimonial-allison-hott.webp"
    },
    {
      "id": "keri-lynn-engel",
      "quote": "Mohit has a great work ethic - always reliable and never missed a deadline!",
      "name": "Keri Lynn Engel",
      "role": "Program Manager",
      "company": "Exploding Topics",
      "avatar": "testimonial-keri-lynn-engel.webp"
    },
    {
      "id": "adrian-try",
      "quote": "I enjoyed working with Mohit on the WPBeginner team. He consistently delivered clear, well-designed graphics that complemented the articles I and the team were writing. He stayed on schedule, was easy to work with, and always came across as approachable and responsive.",
      "name": "Adrian Try",
      "role": "WordPress Content Writer",
      "company": "Awesome Motive, Inc.",
      "avatar": "testimonial-adrian-try.webp"
    },
    {
      "id": "mohammad-shohag",
      "quote": "Working with Mohit was always a great experience. He has a strong eye for design, communicates clearly, and brings a thoughtful, user-focused approach to his work. He's collaborative, reliable, and genuinely easy to work with.",
      "name": "Mohammad Shohag",
      "role": "UI/UX Designer",
      "company": "SeedProd · Awesome Motive Inc.",
      "avatar": "testimonial-mohammad-shohag.webp"
    },
    {
      "id": "kishan-jasani",
      "quote": "I had a fantastic experience working with Mohit on our design projects. He consistently delivers creative, user-focused UI/UX solutions and always communicates clearly and professionally. Mohit's collaborative approach and attention to detail make him a pleasure to work with.",
      "name": "Kishan Jasani",
      "role": "Senior Web Engineer",
      "company": "WordPress VIP Projects",
      "avatar": "testimonial-kishan-jasani.webp"
    }
  ],
  "about": {
    "headline": "Designer, builder & curious human",
    "portrait": "about-portrait.webp",
    "portraitAlt": "Portrait of Mohit Panchal",
    "statement": "I care about the space between how something looks and how it actually works.",
    "intro": [
      "I'm Mohit Panchal, a product and UI/UX designer based in India, working with startups and SaaS teams worldwide. I focus on turning complex product problems into clear interfaces, practical templates, and useful digital experiences.",
      "I design websites, product interfaces, theme templates, and visual assets for digital products. I work across interface design, responsive layouts, prototyping, and reusable UI patterns for startups and SaaS teams worldwide."
    ],
    "story": [
      "Over the last decade, I've worked across startups, SaaS products, and digital platforms, helping teams turn complex ideas into clear flows, thoughtful interfaces, and scalable systems. My work sits between product thinking, UI/UX design, and front-end prototyping, with a strong focus on clarity and usability.",
      "I'm especially interested in how people understand a product, where they hesitate, and what makes an interface feel intuitive. That curiosity shapes how I approach information hierarchy, interaction design, and visual craft. I'm based in India and open to remote product design roles and select collaborations with teams worldwide."
    ],
    "experience": "My experience spans product design, UI/UX, templates, graphics and web experiences, with every role shaping how I think about clarity, structure and useful digital products.",
    "skills": [
      "Website Templates",
      "Web Accessibility (WCAG)",
      "UX Design",
      "User Research",
      "User-Centered Design",
      "Decision Making",
      "Wireframing",
      "Prototyping",
      "Visual Design",
      "Graphic Design"
    ],
    "education": [
      {
        "title": "Computer Science Engineering",
        "period": "2012 – 2016"
      }
    ]
  },
  "roles": [
    {
      "id": "independent",
      "company": "Independent",
      "role": "Independent UI/UX Designer",
      "period": "Nov 2023 – Present",
      "highlights": [
        {
          "text": "Design and visual-production work for international freelance clients across e-commerce, wellness, and fashion."
        },
        {
          "lead": "Hope Roza",
          "href": "https://hoperoza.com/",
          "text": "(Singapore luxury women's footwear & handbags): product image design and editing, product video creation, and AI model selection and generation for product visuals (1-month engagement, Oct 2026)."
        },
        {
          "lead": "Patchies Studio",
          "href": "https://patchiesstudio.com/",
          "text": "(US wellness & sensory-products brand): logo and brand visual design work on a short-term project engagement (~2–3 weeks)."
        },
        {
          "lead": "PowerPack Addons for Elementor",
          "href": "https://powerpackelements.com/",
          "text": "(WordPress addons product, 2.6M+ downloads): website redesign."
        },
        {
          "lead": "Max Addons",
          "href": "https://wpbricksaddons.com/",
          "text": "(WordPress addons product): website redesign."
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
      "id": "wordcamp-rajasthan",
      "company": "WordCamp Rajasthan",
      "role": "Contributor — Graphic Design",
      "period": "Jul 2026 – Aug 2026",
      "highlights": [
        {
          "text": "Designed the event logo and visual identity direction inspired by Rajasthani culture, folk traditions, architecture, and textiles."
        },
        {
          "text": "Created OG images and social post graphics for the event."
        },
        {
          "text": "Worked on website design explorations for the event; the direction was not selected in the end."
        }
      ],
      "tools": "Figma, Adobe Photoshop, Adobe Illustrator, AI-assisted visual exploration."
    },
    {
      "id": "awesome-motive",
      "company": "Awesome Motive Inc. / WPBeginner",
      "role": "UI/UX Designer",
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
      "period": "Nov 2018 – Apr 2021",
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
      "period": "Jun 2016 – Oct 2018",
      "highlights": [
        {
          "text": "Designed websites, logos, brand visuals, and digital assets for client projects."
        },
        {
          "text": "Worked on front-end website implementation using HTML/CSS alongside visual and web design."
        }
      ]
    }
  ],
  "services": [
    {
      "title": "UI/UX & Product Design",
      "text": "Websites and product interfaces designed end to end, from first wireframe to polished, responsive screens."
    },
    {
      "title": "Website Templates",
      "text": "Ready-to-use templates for Elementor, Bricks and Oxygen, built from years of page-builder template work."
    },
    {
      "title": "Plugin & Product UI",
      "text": "Interface design for WordPress products and addons, including work for WPBeginner, SeedProd, PowerPack Addons and Max Addons."
    },
    {
      "title": "Website Design & Build",
      "text": "Complete websites designed and built by me, vibe-coded end to end and deployed live, like this portfolio."
    },
    {
      "title": "Brand & Logo Design",
      "text": "Logos and visual identity for products and businesses, clean and built to last."
    },
    {
      "title": "Graphics & Visual Assets",
      "text": "OG images, LinkedIn PDFs and everyday graphics that get clicked and shared."
    }
  ],
  "legal": [
    {
      "title": "Information",
      "text": [
        "Mohit Panchal",
        "India",
        "India · 324009"
      ]
    },
    {
      "title": "Contact",
      "text": [
        "E-mail: mohitp846@gmail.com"
      ]
    },
    {
      "title": "Liability for content",
      "text": [
        "I put care into the content of this website and give no guarantee that it is accurate, complete and up to date. For my own content I am responsible under general law. If I learn of an infringement, I remove the content in question right away."
      ]
    },
    {
      "title": "Liability for links",
      "text": [
        "This website links to third-party pages whose content I cannot control. The provider of a linked page is responsible for it. No infringements were apparent when the links were set. If I learn of any, I remove the link."
      ]
    },
    {
      "title": "Copyright",
      "text": [
        "Texts, design, code and images on this website are protected by copyright law. Any use beyond the limits of copyright law needs my prior written consent. Logos and trademarks of the clients named here belong to their owners."
      ]
    }
  ],
  "privacy": [
    {
      "title": "In short",
      "text": [
        "This website has no accounts, no forms and no newsletter. It uses Google Analytics to see how the site is used, and it is hosted on Vercel. Its fonts and pictures are stored on the site itself. Nothing else is collected about you here."
      ]
    },
    {
      "title": "Hosting and server logs",
      "text": [
        "The website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA, and delivered through its network. When you open a page, Vercel processes the data your browser sends with every request:",
        "IP address",
        "Date and time of the request",
        "The page or file requested",
        "The page you came from (referrer)",
        "Browser and operating system",
        "This data is needed to deliver the page and to keep it secure. I keep no log files of my own. Vercel stores request data only for a short time, as described in its privacy policy."
      ]
    },
    {
      "title": "Analytics",
      "text": [
        "This website uses Google Analytics 4 (Google LLC) to understand how it is used — which pages are visited, for how long, and from which kind of device and browser. Google Analytics sets cookies in your browser and may collect your IP address, which Google may process in the United States. The data is used only in aggregate, to improve the site; it is not sold and not used to identify you.",
        "You can opt out by installing the Google Analytics opt-out add-on or by blocking third-party cookies in your browser settings. See also Google's privacy policy."
      ]
    },
    {
      "title": "Fonts",
      "text": [
        "The fonts on this site are stored on the site itself. Your browser loads them from the same place as the pages, so no request goes to Google for them."
      ]
    },
    {
      "title": "Controller",
      "text": [
        "Mohit Panchal, India",
        "E-mail: mohitp846@gmail.com"
      ]
    },
    {
      "title": "Contact by e-mail",
      "text": [
        "If you write to me, I process your e-mail address and the content of your message to answer you. I delete the correspondence once the matter is settled, unless the law requires me to keep it longer."
      ]
    },
    {
      "title": "Links to other websites",
      "text": [
        "Links to LinkedIn, Dribbble, Instagram, GitHub and client websites are plain links. Data reaches those services only when you click a link, and from there their own privacy policies apply."
      ]
    },
    {
      "title": "What runs in your browser",
      "text": [
        "The local time, the animations and the interactive demos run entirely in your browser. Nothing is sent back from your device."
      ]
    },
    {
      "title": "Your rights",
      "text": [
        "You can ask me at any time for access to, correction of, or deletion of any personal data I hold about you. An e-mail to the address above is enough."
      ]
    }
  ],
  "seo": {},
  "analytics": {
    "googleId": "G-GQXNW3SC4F"
  }
};
