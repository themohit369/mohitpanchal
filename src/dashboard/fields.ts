import type { SiteContent } from "@/content/types";

export type Obj = Record<string, unknown>;
interface Base { key: string; label: string; hint?: string }
export type Field =
  | (Base & { type: "text" | "area" | "url" | "image" | "lines" | "paragraphs" | "tags" | "switch" | "file" })
  | (Base & { type: "color" })
  | (Base & { type: "select"; options: (c: SiteContent) => [value: string, label: string][] })
  | (Base & { type: "group"; fields: Field[] })
  | (Base & { type: "list"; fields: Field[]; title: (item: Obj) => string; image?: string; make: () => Obj; add: string; /** Reason why this item can't be deleted, or "". */ keep?: (item: Obj, c: SiteContent) => string });

export const newId = (name = "item") => `${slug(name)}-${Math.random().toString(36).slice(2, 7)}`;
export const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "item";

const t = (key: string, label: string, hint?: string): Field => ({ key, label, type: "text", hint });
const area = (key: string, label: string, hint?: string): Field => ({ key, label, type: "area", hint });
const image = (key: string, label: string): Field => ({ key, label, type: "image" });
const url = (key: string, label: string, hint?: string): Field => ({ key, label, type: "url", hint });
const group = (key: string, label: string, fields: Field[]): Field => ({ key, label, type: "group", fields });
const pic = (key: string, label: string) => group(key, label, [image("img", "Image"), t("alt", "Describe the image", "Read aloud to blind visitors, and used by image search.")]);
const textBlocks = (key: string, label: string): Field => ({ key, label, type: "list", add: "Add a part", title: (i) => String(i.title || "Untitled"), make: () => ({ title: "", text: [] }), fields: [t("title", "Heading"), { key: "text", label: "Paragraphs", type: "paragraphs" }] });
const named = (key: string, label: string, add: string): Field => ({ key, label, type: "list", add, title: (i) => String(i.name || "New link"), make: () => ({ name: "", href: "" }), fields: [t("name", "Name"), url("href", "Link")] });

export const CASE_FIELDS: Field[] = [
  t("title", "Title"), area("intro", "Introduction"),
  { key: "meta", label: "Facts (year, role, timeline)", type: "list", add: "Add a fact", title: (i) => `${i.label || "New"}: ${i.value || ""}`, make: () => ({ label: "", value: "" }), fields: [t("label", "Label"), t("value", "Value")] },
  pic("heroImage", "Main picture"), t("storyTitle", "Story heading"),
  { key: "storySteps", label: "Story steps", type: "list", add: "Add a step", title: (i) => String(i.label || i.heading || "New step"), make: () => ({ label: "", heading: "", body: "" }), fields: [t("label", "Label"), t("heading", "Heading"), area("body", "Text")] },
  pic("storyImage", "Story picture"), t("outcomeTitle", "Result section heading"), t("outcomeHeading", "Result headline"), area("outcomeBody", "Result text"), area("closingLine", "Closing line"),
  group("mention", "Mentioned by", [area("quote", "What they wrote", "Leave empty to hide this part."), t("source", "Name of the page"), url("href", "Link to the page")]),
  { key: "outcomeTags", label: "Result tags", type: "tags" }, pic("outcomeImage", "Result picture"),
  { key: "nextSlug", label: "Next project", type: "select", options: (c) => Object.values(c.cases).map((k) => [k.slug, k.title]) },
];

export interface Section { id: string; fields: Field[] }

/** The sections that are plain forms. The others have their own screens. */
export const SECTIONS: Section[] = [
  { id: "tools", fields: [
    { key: "tools", label: "Tool groups", type: "list", add: "Add a group", title: (i) => `${i.name || "New group"} (${(i.tools as string[]).length})`, make: () => ({ name: "", tools: [] }), fields: [t("name", "Group name"), { key: "tools", label: "Tools", type: "tags", hint: "Type a name and press Enter." }] },
    group("site", "Heading", [t("toolsHeading", "Section heading")]),
  ] },
  { id: "quotes", fields: [
    { key: "quotes", label: "Testimonials", type: "list", image: "avatar", add: "Add a testimonial", title: (i) => String(i.name || "New testimonial"), make: () => ({ id: newId("quote"), quote: "", name: "", role: "", company: "", avatar: "" }), fields: [area("quote", "What they said"), t("name", "Name"), t("role", "Job title"), t("company", "Company"), image("avatar", "Photo")] },
    group("look", "Cards", [{ key: "card", label: "Card colour", type: "color" }, { key: "cardInk", label: "Text colour on the card", type: "color", hint: "Keep it clearly darker or lighter than the card, so the words are easy to read." }]),
    group("site", "Heading", [t("quotesHeading", "Section heading")]),
  ] },
  { id: "links", fields: [
    group("links", "", [t("email", "Email"), { key: "resume", label: "Resume", type: "file", hint: "Paste a link, or upload a PDF." }, url("contra", "Hire me link", "Leave empty to hide the button."), named("social", "Social links", "Add a social link"), named("footer", "Other footer links", "Add a link")]),
  ] },
  { id: "home", fields: [
    group("site", "Name and headings", [t("name", "Name in the header"), { key: "nameLines", label: "Big name, one line each", type: "lines" }, t("workHeading", "Work heading"), area("workIntro", "Text at the top of the Work page"), t("footerHeading", "Footer heading")]),
    group("hero", "Introduction", [t("place", "Place above the hero picture", "Leave empty to hide it."), t("availability", "Availability line"), { key: "heroLines", label: "Role, one line each", type: "lines" }, area("heroLead", "Introduction"), t("workSectionCta", "Work button"), group("aboutTeaser", "About part", [area("heading", "Sentence that lights up"), area("body", "Text"), t("cta", "Button")])]),
  ] },
  { id: "about", fields: [
    group("about", "Story", [area("headline", "Headline"), { key: "intro", label: "Introduction", type: "paragraphs" }, { key: "story", label: "Story", type: "paragraphs" }, area("statement", "Sentence that lights up"), area("experience", "Line above experience"), { key: "skills", label: "Skills", type: "tags" }, { key: "education", label: "Education", type: "list", add: "Add education", title: (i) => String(i.title || "New"), make: () => ({ title: "", period: "" }), fields: [t("title", "Course"), t("period", "Years")] }]),
    { key: "roles", label: "Experience", type: "list", add: "Add a job", title: (i) => `${i.role || "New job"}, ${i.company || ""}`, make: () => ({ id: newId("role"), company: "", role: "", period: "", highlights: [], tools: "" }), fields: [t("role", "Job title"), t("company", "Company"), t("period", "Dates"), { key: "highlights", label: "Points", type: "list", add: "Add a point", title: (i) => String(i.lead || i.text || "New point"), make: () => ({ text: "" }), fields: [t("lead", "Name at the start (optional)"), url("href", "Link on the name (optional)"), area("text", "Text")] }, t("tools", "Tools used")] },
    { key: "services", label: "Services", type: "list", add: "Add a service", title: (i) => String(i.title || "New service"), make: () => ({ title: "", text: "" }), fields: [t("title", "Name"), area("text", "Text")] },
  ] },
  { id: "images", fields: [
    group("site", "Home", [image("heroImage", "Hero picture"), t("heroImageAlt", "Describe the picture")]), group("about", "About", [image("portrait", "Portrait"), t("portraitAlt", "Describe the picture")]),
  ] },
  { id: "legal", fields: [textBlocks("legal", "Legal notice"), textBlocks("privacy", "Privacy policy")] },
];
