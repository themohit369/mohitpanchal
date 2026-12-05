import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import { CASE_STUDIES, HOME_COPY, SEO_META, SITE_CONFIG, ABOUT_COPY } from './data/site';
import {
  getPersonSchema,
  getProfessionalServiceSchema,
  getWebsiteSchema,
} from './components/SeoHead';

export interface RouteHeadMeta {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogType: 'website' | 'article';
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
  preloadImage?: {
    src: string;
    srcSet?: string;
    sizes?: string;
  };
  jsonLd: Array<Record<string, unknown>>;
}

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <AppShell />
    </StaticRouter>
  );
}

export function getRouteHead(url: string): RouteHeadMeta {
  const cleanPath = url === '/' ? '/' : url.replace(/\/+$/, '');

  if (cleanPath === '/work') {
    return {
      title: SEO_META.work.title,
      description: SEO_META.work.description,
      ogTitle: SEO_META.work.ogTitle,
      ogDescription: SEO_META.work.ogDescription,
      ogType: 'website',
      ogImage: SITE_CONFIG.ogImage,
      canonicalUrl: `${SITE_CONFIG.siteUrl}/work`,
      noIndex: false,
      jsonLd: [
        getWebsiteSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: SEO_META.work.ogTitle,
          description: SEO_META.work.description,
          url: `${SITE_CONFIG.siteUrl}/work`,
        },
      ],
    };
  }

  if (cleanPath === '/about') {
    return {
      title: SEO_META.about.title,
      description: SEO_META.about.description,
      ogTitle: SEO_META.about.ogTitle,
      ogDescription: SEO_META.about.ogDescription,
      ogType: 'website',
      ogImage: SITE_CONFIG.ogImage,
      canonicalUrl: `${SITE_CONFIG.siteUrl}/about`,
      noIndex: false,
      preloadImage: {
        src: ABOUT_COPY.portrait.src,
        srcSet: `${ABOUT_COPY.portrait.srcSm} 640w, ${ABOUT_COPY.portrait.src} 1080w`,
        sizes: '(max-width: 1023px) 92vw, 40vw',
      },
      jsonLd: [getWebsiteSchema(), getPersonSchema(), getProfessionalServiceSchema()],
    };
  }

  if (cleanPath === '/work/powerpack-elements' || cleanPath === '/work/max-addons') {
    const slug = cleanPath === '/work/powerpack-elements' ? 'powerpack-elements' : 'max-addons';
    const study = CASE_STUDIES[slug];
    return {
      title: study.seo.title,
      description: study.seo.description,
      ogTitle: study.seo.ogTitle,
      ogDescription: study.seo.ogDescription,
      ogType: 'article',
      ogImage: study.heroImage.src,
      canonicalUrl: `${SITE_CONFIG.siteUrl}/work/${study.slug}`,
      noIndex: false,
      preloadImage: {
        src: study.heroImage.src,
        srcSet: study.heroImage.srcSm
          ? `${study.heroImage.srcSm} 700w, ${study.heroImage.src} 1400w`
          : undefined,
        sizes: '(max-width: 767px) 94vw, 1360px',
      },
      jsonLd: [
        getWebsiteSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_CONFIG.siteUrl}/work` },
            {
              '@type': 'ListItem',
              position: 3,
              name: study.title,
              item: `${SITE_CONFIG.siteUrl}/work/${study.slug}`,
            },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: study.title,
          headline: study.seo.ogTitle,
          description: study.seo.description,
          image: study.heroImage.src,
          url: `${SITE_CONFIG.siteUrl}/work/${study.slug}`,
          author: { '@type': 'Person', name: SITE_CONFIG.name, url: `${SITE_CONFIG.siteUrl}/` },
          datePublished: '2025',
          keywords: study.outcomeTags.join(', '),
        },
      ],
    };
  }

  if (cleanPath === '/404') {
    return {
      title: SEO_META.notFound.title,
      description: SEO_META.notFound.description,
      ogTitle: SEO_META.notFound.ogTitle,
      ogDescription: SEO_META.notFound.ogDescription,
      ogType: 'website',
      ogImage: SITE_CONFIG.ogImage,
      canonicalUrl: `${SITE_CONFIG.siteUrl}/404`,
      noIndex: true,
      jsonLd: [getWebsiteSchema()],
    };
  }

  return {
    title: SEO_META.home.title,
    description: SEO_META.home.description,
    ogTitle: SEO_META.home.ogTitle,
    ogDescription: SEO_META.home.ogDescription,
    ogType: 'website',
    ogImage: SITE_CONFIG.ogImage,
    canonicalUrl: `${SITE_CONFIG.siteUrl}/`,
    noIndex: false,
    preloadImage: {
      src: HOME_COPY.aboutTeaser.image.src,
      srcSet: `${HOME_COPY.aboutTeaser.image.srcSm} 640w, ${HOME_COPY.aboutTeaser.image.src} 1080w`,
      sizes: '(max-width: 1023px) 92vw, 40vw',
    },
    jsonLd: [getWebsiteSchema(), getPersonSchema(), getProfessionalServiceSchema()],
  };
}
