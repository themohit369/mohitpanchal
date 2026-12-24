import type { SiteContent } from "@/content/types";

export type PageKind = "home" | "work" | "case" | "about" | "laws" | "atomic" | "legal" | "privacy" | "lost";
export interface RouteInfo { kind: PageKind; slug?: string }

const FIXED: Record<string, PageKind> = {
  "/": "home", "/work": "work", "/about": "about", "/laws-of-ux": "laws",
  "/atomic-design": "atomic", "/legal-notice": "legal", "/privacy-policy": "privacy",
};

export function matchRoute(path: string, content: SiteContent): RouteInfo {
  const kind = FIXED[path];
  if (kind) return { kind };
  const slug = path.match(/^\/work\/([^/]+)$/)?.[1];
  return slug && content.cases[slug] ? { kind: "case", slug } : { kind: "lost" };
}

const PAGES: Partial<Record<PageKind, [title: string, description: string]>> = {
  home: ["Mohit Panchal — Remote UI/UX Designer & Product Designer", "Mohit Panchal is a UI/UX designer in India, working remotely worldwide on product UI, website templates, logos and complete websites, end to end."],
  work: ["UI/UX, Templates & Website Design Work — Mohit Panchal", "Selected work by Mohit Panchal: product and plugin UI case studies, website templates, complete websites, logos, and graphics."],
  about: ["About — Product & UI/UX Designer | Mohit Panchal", "Meet Mohit Panchal, a product and UI/UX designer working across SaaS products, website templates, brand identity, and graphics with teams worldwide."],
  laws: ["Laws of UX — 21 Laws with Examples | Mohit Panchal", "Interactive field guide to 21 Laws of UX with real-world product examples, live interactive demos, and practice quizzes curated by Mohit Panchal."],
  atomic: ["Atomic Design — Interactive Guide | Mohit Panchal", "Interactive study guide to Brad Frost’s Atomic Design: the five stages, chapter notes and real design system examples, curated by Mohit Panchal."],
  legal: ["Legal Notice — Mohit Panchal", "Legal notice (imprint) for mohitpanchal.vercel.app — owner, contact, liability and copyright."],
  privacy: ["Privacy Policy — Mohit Panchal", "Privacy policy for mohitpanchal.vercel.app — hosting, analytics, fonts, and your rights."],
};
const CASES: Record<string, [title: string, description: string]> = {
  "powerpack-elements": ["PowerPack Elements — UI/UX Case Study | Mohit Panchal", "UI/UX case study for PowerPack Elements: clearer usability, a consistent interface and reusable UI patterns for a growing Elementor addon."],
  "max-addons": ["Max Addons — Brand & UI/UX Case Study | Mohit Panchal", "Case study for Max Addons for Bricks: product positioning, brand identity, UI/UX design, reusable components and a scalable marketing website."],
  "wordcamp-rajasthan": ["WordCamp Rajasthan — Logo Case Study | Mohit Panchal", "Logo and visual identity case study for WordCamp Rajasthan, bringing Rajasthani folk art, architecture and textiles to the WordPress community."],
};

const SHARE = "share-home.jpg";
const CASE_SHARE: Record<string, string> = { "powerpack-elements": "share-powerpack-elements.jpg", "max-addons": "share-max-addons.jpg", "wordcamp-rajasthan": "share-wordcamp-rajasthan.jpg" };

/** The picture shown when a page is shared. A case study added later uses its own main picture. */
export function shareImage(path: string, content: SiteContent): string {
  const { kind, slug } = matchRoute(path, content);
  return content.seo[path]?.image || (kind === "case" && (CASE_SHARE[slug!] || content.cases[slug!].heroImage.img)) || SHARE;
}

/** Title and description of a page for browsers, search engines and shared links. */
export function pageMeta(path: string, content: SiteContent): { title: string; description: string } {
  const { kind, slug } = matchRoute(path, content), name = content.site.name;
  const own = content.seo[path], known = kind === "case" ? CASES[slug!] : PAGES[kind], study = slug ? content.cases[slug] : undefined;
  return {
    title: own?.title || known?.[0] || (study ? `${study.title} — Case Study | ${name}` : `Page not found — ${name}`),
    description: own?.description || known?.[1] || study?.intro || "",
  };
}

export const LAWS_INTRO = "Practical design psychology explained in plain words, paired with live interactive demos, real product examples, and practice exercises.";
export const LEGAL_INTRO = "The imprint for this website — who runs it, how to reach me, and who is responsible for what.";
export const PRIVACY_INTRO = "What this website does with your data, in plain words.";
