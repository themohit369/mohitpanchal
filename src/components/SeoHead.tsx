import { useEffect } from 'react';
import { SITE_CONFIG } from '../data/site';

interface PreloadImageConfig {
  src: string;
  srcSet?: string;
  sizes?: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  preloadImage?: string | PreloadImageConfig;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  ogTitle,
  ogDescription,
  canonicalPath,
  ogType = 'website',
  ogImage = SITE_CONFIG.ogImage,
  preloadImage,
  noIndex = false,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title;

    const cleanPath = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${cleanPath}`;

    upsertCanonical(canonicalUrl);
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
    );
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', ogTitle || title);
    upsertMeta('property', 'og:description', ogDescription || description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', ogTitle || title);
    upsertMeta('name', 'twitter:description', ogDescription || description);
    upsertMeta('name', 'twitter:image', ogImage);

    // Optional above-the-fold hero image preload
    document.head.querySelectorAll('link[data-seo-preload="true"]').forEach((node) => node.remove());
    if (preloadImage) {
      const cfg: PreloadImageConfig =
        typeof preloadImage === 'string' ? { src: preloadImage } : preloadImage;
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = cfg.src;
      link.setAttribute('fetchpriority', 'high');
      link.setAttribute('data-seo-preload', 'true');
      if (cfg.srcSet) link.setAttribute('imagesrcset', cfg.srcSet);
      if (cfg.sizes) link.setAttribute('imagesizes', cfg.sizes);
      document.head.appendChild(link);
    }

    // Replace dynamic route JSON-LD scripts cleanly
    document.head.querySelectorAll('script[data-seo-dynamic="true"]').forEach((node) => node.remove());

    if (jsonLd) {
      const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      items.forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-dynamic', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    return () => {
      document.head
        .querySelectorAll('script[data-seo-dynamic="true"], link[data-seo-preload="true"]')
        .forEach((node) => node.remove());
    };
  }, [
    title,
    description,
    ogTitle,
    ogDescription,
    canonicalPath,
    ogType,
    ogImage,
    preloadImage,
    noIndex,
    jsonLd,
  ]);

  return null;
}

export function getPersonSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_CONFIG.siteUrl}/#person`,
    name: SITE_CONFIG.name,
    jobTitle: 'Senior UI/UX Designer & Product Designer',
    url: `${SITE_CONFIG.siteUrl}/`,
    email: `mailto:${SITE_CONFIG.email}`,
    image: '/images/about-portrait.webp',
    knowsLanguage: ['English', 'Hindi'],
    knowsAbout: [
      'UI/UX Design',
      'Product Design',
      'Design Systems',
      'WCAG Web Accessibility',
      'SaaS Interface Design',
      'Responsive Web Design',
      'Figma Prototyping',
      'Front-end Development',
      'AI-Assisted Design Workflows',
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Udaipur',
      addressRegion: 'Rajasthan',
      postalCode: '313001',
      addressCountry: 'IN',
    },
    sameAs: SITE_CONFIG.socials.map((s) => s.href),
  };
}

export function getProfessionalServiceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_CONFIG.siteUrl}/#service`,
    name: 'Mohit Panchal — Remote Product & UI/UX Design',
    url: `${SITE_CONFIG.siteUrl}/`,
    provider: { '@id': `${SITE_CONFIG.siteUrl}/#person` },
    areaServed: 'Worldwide',
    availableLanguage: ['English', 'Hindi'],
    serviceType: [
      'Remote Product Design',
      'UI/UX Design',
      'Figma Design Systems',
      'SaaS Web Application Design',
      'WCAG Accessible Interface Design',
      'Brand Identity & Visual Systems',
    ],
  };
}

export function getWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.siteUrl}/#website`,
    name: SITE_CONFIG.name,
    alternateName: 'Mohit Panchal Portfolio',
    url: `${SITE_CONFIG.siteUrl}/`,
    inLanguage: 'en',
  };
}
