import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');
const ssrEntryPath = pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href;

const { render, getRouteHead } = await import(ssrEntryPath);
const template = fs.readFileSync(templatePath, 'utf8');

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMetaTag(html, attr, key, content) {
  const escaped = escapeHtmlAttr(content);
  const regex = new RegExp(`<meta\\s+${attr}="${key}"[^>]*content="[^"]*"[^>]*\\/?>`, 'is');
  const replacement = `<meta ${attr}="${key}" content="${escaped}" />`;
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function buildRouteHtml(routeUrl) {
  const appHtml = render(routeUrl);
  const meta = getRouteHead(routeUrl);

  let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(meta.title)}</title>`);
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`
  );

  html = replaceMetaTag(html, 'name', 'description', meta.description);
  html = replaceMetaTag(
    html,
    'name',
    'robots',
    meta.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
  );
  html = replaceMetaTag(html, 'property', 'og:type', meta.ogType);
  html = replaceMetaTag(html, 'property', 'og:title', meta.ogTitle);
  html = replaceMetaTag(html, 'property', 'og:description', meta.ogDescription);
  html = replaceMetaTag(html, 'property', 'og:url', meta.canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:image', meta.ogImage);
  html = replaceMetaTag(html, 'name', 'twitter:title', meta.ogTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', meta.ogDescription);
  html = replaceMetaTag(html, 'name', 'twitter:image', meta.ogImage);

  // Inject hero image preload link if defined for the route
  html = html.replace(/\s*<link[^>]*data-seo-preload="true"[^>]*\/?>/gi, '');
  if (meta.preloadImage) {
    const attrs = [
      'rel="preload"',
      'as="image"',
      `href="${escapeHtmlAttr(meta.preloadImage.src)}"`,
      'fetchpriority="high"',
      'data-seo-preload="true"',
    ];
    if (meta.preloadImage.srcSet) {
      attrs.push(`imagesrcset="${escapeHtmlAttr(meta.preloadImage.srcSet)}"`);
    }
    if (meta.preloadImage.sizes) {
      attrs.push(`imagesizes="${escapeHtmlAttr(meta.preloadImage.sizes)}"`);
    }
    html = html.replace('</head>', `    <link ${attrs.join(' ')} />\n  </head>`);
  }

  // Update JSON-LD structured data for the specific route
  const ldJson = JSON.stringify({ '@context': 'https://schema.org', '@graph': meta.jsonLd });
  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+data-seo-static="true">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" data-seo-static="true">${ldJson}</script>`
  );

  return html;
}

const routes = [
  { url: '/', outFile: path.join(distDir, 'index.html') },
  { url: '/work', outFile: path.join(distDir, 'work', 'index.html') },
  {
    url: '/work/powerpack-elements',
    outFile: path.join(distDir, 'work', 'powerpack-elements', 'index.html'),
  },
  {
    url: '/work/max-addons',
    outFile: path.join(distDir, 'work', 'max-addons', 'index.html'),
  },
  { url: '/about', outFile: path.join(distDir, 'about', 'index.html') },
  { url: '/404', outFile: path.join(distDir, '404.html') },
];

for (const route of routes) {
  fs.mkdirSync(path.dirname(route.outFile), { recursive: true });
  fs.writeFileSync(route.outFile, buildRouteHtml(route.url), 'utf8');
  console.log(`Prerendered ${route.url} -> ${path.relative(process.cwd(), route.outFile)}`);
}
