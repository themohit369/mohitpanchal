import type { NextConfig } from "next";

// Pictures renamed on 2026-12-24, old name to new name.
const RENAMED = {
  "template-builder-real-estate": "builder-real-estate-template",
  "template-design-agency": "design-agency-template",
  "template-digital-marketing": "digital-marketing-template",
  "template-furniture-store": "furniture-template",
  "template-fitness-landing": "fitness-template",
  "template-home-space": "home-space-template",
  "template-jewellery-ecommerce": "jewellery-template",
  "template-food-restaurant": "food-restaurant-template",
  "template-editorial-sections-01": "organic-farm-template",
  "template-travel-agency": "travel-template",
  "brand-max-addons-logo": "max-addons-logo",
  "brand-oxyextended-logo": "oxyextended-logo",
  "brand-powerpack-logo": "powerpack-logo",
  "brand-smart-docs-logo": "smart-docs-logo",
  "brand-the-drip-line-logo": "the-drip-line-logo",
  "brand-wpfomify-logo": "wpfomify-logo",
  "case-study-max-addons-story": "max-addons-case-study-story",
  "case-study-max-addons-hero": "max-addons-case-study-hero",
  "case-study-max-addons-final": "max-addons-case-study-final",
  "case-study-powerpack-hero": "powerpack-case-study-hero",
  "case-study-powerpack-story": "powerpack-case-study-story",
  "case-study-powerpack-final": "powerpack-case-study-final",
  "brand-beaver-builder-icons": "beaver-builder-icons",
  "brand-oxyextended-icons": "oxyextended-icons",
  "website-ideabox-creations": "ideabox-website",
  "website-oxyextended": "oxyextended-website",
  "website-smart-docs": "smart-docs-website",
  "website-wpfomify": "wpfomify-website",
  "wordcamp-rajasthan-logo-card": "wordcamp-rajasthan-logo",
};

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Picture addresses of the old site, which Google and shared links still know.
  redirects: async () => [
    { source: "/images/og-image.webp", destination: "/og-image.webp", permanent: true },
    { source: "/images/apple-touch-icon.png", destination: "/apple-touch-icon.png", permanent: true },
    { source: "/images/favicon-32x32.png", destination: "/favicon.png", permanent: true },
    ...Object.entries(RENAMED).map(([from, to]) => ({ source: `/images/${from}:small(-sm)?.webp`, destination: `/img/${to}.webp`, permanent: true })),
    { source: "/images/:name([a-z0-9-]+)-sm.webp", destination: "/img/:name.webp", permanent: true },
    { source: "/images/:name([a-z0-9-]+).webp", destination: "/img/:name.webp", permanent: true },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    { source: "/img/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    { source: "/fonts/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};
export default config;
