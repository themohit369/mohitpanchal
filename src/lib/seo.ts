import type { Metadata } from "next";
import { withSaved } from "./content-merge";
import { picture } from "./asset";
import { matchRoute, pageMeta, shareImage } from "./routes";
import { getSaved } from "./server-content";
import { SITE_URL } from "./site-url";

export const loadContent = async () => withSaved(await getSaved());

/** Title, description, address and share image for one page. */
export async function metadataFor(path: string): Promise<Metadata> {
  const content = await loadContent(), { title, description } = pageMeta(path, content), name = content.site.name;
  const file = shareImage(path, content), images = [{ url: picture(file), ...(file.startsWith("share-") && { width: 1200, height: 630 }), alt: title }];
  return {
    title, description, alternates: { canonical: path }, authors: [{ name }],
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { type: "website", locale: "en_US", siteName: name, title, description, url: path, images },
    twitter: { card: "summary_large_image", title, description, images: [picture(file)] },
  };
}

const web = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;

/** Facts about the person, the site and the page, in the form search engines and AI tools read. */
export async function structuredData(path: string): Promise<object> {
  const c = await loadContent(), { kind, slug } = matchRoute(path, c), { title, description } = pageMeta(path, c), name = c.site.name;
  const person = { "@id": `${SITE_URL}/#person` }, site = { "@id": `${SITE_URL}/#website` };
  const graph: object[] = [
    { "@type": "WebSite", ...site, name, alternateName: `${name} Portfolio`, url: web("/"), inLanguage: "en", publisher: person },
    {
      "@type": "Person", ...person, name, jobTitle: "UI/UX Designer", url: web("/"), email: `mailto:${c.links.email}`, image: `${SITE_URL}/img/about-portrait.webp`,
      description: c.hero.heroLead, knowsLanguage: ["English", "Hindi"], knowsAbout: c.services.map((s) => s.title), address: { "@type": "PostalAddress", addressCountry: "IN" },
      sameAs: c.links.social.map((s) => s.href),
    },
  ];
  const page = { "@id": `${web(path)}#page`, name: title, description, url: web(path), isPartOf: site, inLanguage: "en" };
  if (kind === "home") graph.push({
    "@type": "ProfessionalService", "@id": `${SITE_URL}/#service`, name: `${name} — Remote Product & UI/UX Design`, url: web("/"), provider: person,
    areaServed: "Worldwide", availableLanguage: ["English", "Hindi"], serviceType: c.services.map((s) => s.title),
  });
  if (kind === "about") graph.push({ "@type": "ProfilePage", ...page, mainEntity: person });
  else if (kind === "work") graph.push({
    "@type": "CollectionPage", ...page,
    mainEntity: { "@type": "ItemList", itemListElement: c.projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "CreativeWork", name: p.title, description: p.summary, genre: p.category, creator: person, ...(p.case ? { url: web(`/work/${p.case}`) } : {}) } })) },
  });
  else if (kind === "case") graph.push({ "@type": "CreativeWork", ...page, name: c.cases[slug!].title, abstract: c.cases[slug!].intro, creator: person, image: new URL(picture(shareImage(path, c)), SITE_URL).href });
  else graph.push({ "@type": "WebPage", ...page, about: person });
  if (path !== "/" && kind !== "lost") {
    const trail = [["Home", "/"], ...(kind === "case" ? [["Work", "/work"]] : []), [kind === "case" ? c.cases[slug!].title : title.split(" — ")[0], path]];
    graph.push({ "@type": "BreadcrumbList", itemListElement: trail.map(([n, p], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: web(p) })) });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
