import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, CaseStudyData, PROJECTS_DATA, SITE_CONFIG } from '../data/site';
import { getWebsiteSchema, SeoHead } from '../components/SeoHead';
import { FadeUp, ImageReveal, TextReveal } from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';
import { HtmlComment } from '../components/HtmlComment';

interface CaseStudyPageProps {
  slug: 'powerpack-elements' | 'max-addons';
}

export function CaseStudyPage({ slug }: CaseStudyPageProps) {
  const study: CaseStudyData = CASE_STUDIES[slug];
  const moreWork = PROJECTS_DATA.filter((p) => p.group === 'case-studies');

  const heroSrcSet = study.heroImage.srcSm
    ? `${study.heroImage.srcSm} 700w, ${study.heroImage.src} 1400w`
    : undefined;
  const heroSizes = '(max-width: 767px) 94vw, 1360px';

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_CONFIG.siteUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Work',
        item: `${SITE_CONFIG.siteUrl}/work`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: study.title,
        item: `${SITE_CONFIG.siteUrl}/work/${study.slug}`,
      },
    ],
  };

  const creativeWorkSchema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: study.title,
    headline: study.seo.ogTitle,
    description: study.seo.description,
    image: study.heroImage.src,
    url: `${SITE_CONFIG.siteUrl}/work/${study.slug}`,
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.siteUrl}/`,
    },
    datePublished: '2025',
    keywords: study.outcomeTags.join(', '),
  };

  return (
    <>
      <SeoHead
        title={study.seo.title}
        description={study.seo.description}
        ogTitle={study.seo.ogTitle}
        ogDescription={study.seo.ogDescription}
        canonicalPath={`/work/${study.slug}`}
        ogType="article"
        ogImage={study.heroImage.src}
        preloadImage={{
          src: study.heroImage.src,
          srcSet: heroSrcSet,
          sizes: heroSizes,
        }}
        jsonLd={[getWebsiteSchema(), breadcrumbSchema, creativeWorkSchema]}
      />

      <article className="site-shell pt-12 sm:pt-16 lg:pt-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-3 mono-label text-[var(--ink-tertiary)]">
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Work</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--ink-primary)]">{study.title}</span>
        </nav>

        {/* Title + Metadata Sidebar */}
        <div className="site-grid gap-y-10 pb-16 sm:pb-24">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <h1 className="font-display text-[clamp(2.45rem,5.8vw,5.25rem)] font-semibold tracking-[-0.03em] leading-[1.03] text-[var(--ink-primary)]">
              <TextReveal hero>{study.title}</TextReveal>
            </h1>
            <p className="mt-4 text-sm text-[var(--ink-secondary)]">{study.category}</p>
          </div>

          <aside className="col-span-4 sm:col-span-8 lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-6 lg:pt-0 lg:pl-8">
            {study.conflictNote && <HtmlComment text={study.conflictNote} />}
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-x-6 gap-y-4">
              {study.meta.map((row) => (
                <div key={row.label}>
                  <dt className="mono-label text-[var(--ink-tertiary)] mb-1">{row.label}</dt>
                  <dd className="text-[14px] text-[var(--ink-primary)] font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        {/* Hero Showcase Image */}
        <ImageReveal parallax className="p-2.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
          <SmartImage
            src={study.heroImage.src}
            srcSm={study.heroImage.srcSm}
            sizes={heroSizes}
            alt={study.heroImage.alt}
            width={study.heroImage.width}
            height={study.heroImage.height}
            priority
            aspectClassName="aspect-[16/10]"
          />
        </ImageReveal>

        {/* Intro Statement */}
        <FadeUp className="py-20 sm:py-28 site-grid">
          <p className="col-span-4 sm:col-span-8 lg:col-span-9 text-[18px] sm:text-[22px] leading-[1.65] text-[var(--ink-primary)]">
            {study.intro}
          </p>
        </FadeUp>

        {/* 01 · THE STORY */}
        <section
          aria-labelledby="case-story-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3 mono-label">
              <span id="case-story-heading" className="text-[var(--ink-primary)] font-medium">
                {study.storyHeader.kicker}
              </span>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <span className="text-[var(--ink-tertiary)]">{study.storyHeader.subtitle}</span>
            </div>
            <span className="mono-label text-[var(--ink-tertiary)]">{study.storyHeader.index}</span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {study.storySteps.map((step, idx) => (
              <FadeUp
                key={step.label}
                delay={idx * 0.06}
                className="py-10 sm:py-12 first:pt-0 site-grid gap-y-6"
              >
                <div className="col-span-4 sm:col-span-8 lg:col-span-3">
                  <span className="mono-label text-[var(--ink-primary)]">{step.label}</span>
                </div>
                <div className="col-span-4 sm:col-span-8 lg:col-span-8">
                  <h2 className="font-display text-[clamp(1.5rem,2.8vw,2.45rem)] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--ink-primary)]">
                    {step.heading}
                  </h2>
                  <p className="mt-5 text-[16px] leading-[1.72] text-[var(--ink-secondary)] max-w-[66ch]">
                    {step.body}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>

          <div className="mt-14 sm:mt-18">
            <ImageReveal className="p-2.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
              <SmartImage
                src={study.storyImage.src}
                srcSm={study.storyImage.srcSm}
                sizes={heroSizes}
                alt={study.storyImage.alt}
                width={study.storyImage.width}
                height={study.storyImage.height}
                aspectClassName="aspect-[16/10]"
              />
            </ImageReveal>
          </div>
        </section>

        {/* 02 · OUTCOME & REFLECTION */}
        <section
          aria-labelledby="case-outcome-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3 mono-label">
              <span id="case-outcome-heading" className="text-[var(--ink-primary)] font-medium">
                {study.outcomeHeader.kicker}
              </span>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <span className="text-[var(--ink-tertiary)]">{study.outcomeHeader.subtitle}</span>
            </div>
            <span className="mono-label text-[var(--ink-tertiary)]">
              {study.outcomeHeader.index}
            </span>
          </div>

          <ImageReveal className="p-2.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] mb-14 sm:mb-18">
            <SmartImage
              src={study.outcomeImage.src}
              srcSm={study.outcomeImage.srcSm}
              sizes={heroSizes}
              alt={study.outcomeImage.alt}
              width={study.outcomeImage.width}
              height={study.outcomeImage.height}
              aspectClassName="aspect-[16/10]"
            />
          </ImageReveal>

          <div className="site-grid gap-y-8">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <h2 className="font-display text-[clamp(1.65rem,2.8vw,2.6rem)] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--ink-primary)]">
                {study.outcomeHeading}
              </h2>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-6 lg:col-start-7">
              <p className="text-[16px] leading-[1.72] text-[var(--ink-secondary)]">
                {study.outcomeBody}
              </p>

              <ul className="mt-8 pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-primary)]">
                {study.outcomeTags.map((tag, i) => (
                  <li key={tag} className="inline-flex items-center gap-4">
                    <span>{tag}</span>
                    {i < study.outcomeTags.length - 1 && (
                      <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                        ·
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 03 · MORE WORK */}
        <section
          aria-labelledby="case-more-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3 mono-label">
              <span id="case-more-heading" className="text-[var(--ink-primary)] font-medium">
                More work
              </span>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <span className="text-[var(--ink-tertiary)]">Selected projects</span>
            </div>
            <span className="mono-label text-[var(--ink-tertiary)]">03</span>
          </div>

          <div className="site-grid gap-y-10">
            {moreWork.map((project) => (
              <article key={project.id} className="col-span-4 sm:col-span-4 lg:col-span-6 group">
                <Link to={project.href || '/work'} className="block focus-visible:outline-offset-4">
                  <ImageReveal className="p-2 border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <SmartImage
                      src={project.image}
                      srcSm={project.imageSm}
                      sizes="(max-width: 767px) 94vw, 48vw"
                      alt={project.alt}
                      width={project.width}
                      height={project.height}
                      aspectClassName="aspect-[16/11]"
                      className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </ImageReveal>
                  <div className="pt-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        {project.year && (
                          <span className="mono-label text-[var(--ink-tertiary)]">
                            {project.year}
                          </span>
                        )}
                        <h3 className="font-display text-xl font-medium tracking-[-0.03em] text-[var(--ink-primary)] group-hover:opacity-75 transition-opacity">
                          {project.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">{project.category}</p>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 mt-1 text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
