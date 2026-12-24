import type { MetadataRoute } from "next";
import { loadContent } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { cases } = await loadContent();
  return ["/", "/work", ...Object.keys(cases).map((s) => `/work/${s}`), "/about", "/laws-of-ux", "/atomic-design", "/legal-notice", "/privacy-policy"].map((p) => ({ url: `${SITE_URL}${p}` }));
}
