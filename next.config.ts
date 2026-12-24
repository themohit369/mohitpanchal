import type { NextConfig } from "next";

// Template pictures renamed on 2026-12-24, old name to new name.
const TEMPLATES = {
  "builder-real-estate": "builder-real-estate",
  "design-agency": "design-agency",
  "digital-marketing": "digital-marketing",
  "furniture-store": "furniture",
  "fitness-landing": "fitness",
  "home-space": "home-space",
  "jewellery-ecommerce": "jewellery",
  "food-restaurant": "food-restaurant",
  "editorial-sections-01": "organic-farm",
  "travel-agency": "travel",
};

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Picture addresses of the old site, which Google and shared links still know.
  redirects: async () => [
    { source: "/images/og-image.webp", destination: "/og-image.webp", permanent: true },
    { source: "/images/apple-touch-icon.png", destination: "/apple-touch-icon.png", permanent: true },
    { source: "/images/favicon-32x32.png", destination: "/favicon.png", permanent: true },
    ...Object.entries(TEMPLATES).map(([from, to]) => ({ source: `/images/template-${from}:small(-sm)?.webp`, destination: `/img/${to}-template.webp`, permanent: true })),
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
