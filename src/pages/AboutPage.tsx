import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { ABOUT_COPY, SEO_META, SITE_CONFIG } from '../data/site';
import {
  getPersonSchema,
  getProfessionalServiceSchema,
  getWebsiteSchema,
  SeoHead,
} from '../components/SeoHead';
import { FadeUp, ImageReveal, Magnetic, TextReveal } from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';
import { ExperienceAccordion } from '../components/ExperienceAccordion';

export function AboutPage() {
  const portraitSrcSet = `${ABOUT_COPY.portrait.srcSm} 640w, ${ABOUT_COPY.portrait.src} 1080w`;
  const portraitSizes = '(max-width: 1023px) 92vw, 40vw';

  return (
    <>
      <SeoHead
        title={SEO_META.about.title}
        description={SEO_META.about.description}
        ogTitle={SEO_META.about.ogTitle}
        ogDescription={SEO_META.about.ogDescription}
        canonicalPath="/about"
        preloadImage={{
          src: ABOUT_COPY.portrait.src,
          srcSet: portraitSrcSet,
          sizes: portraitSizes,
        }}
        jsonLd={[getWebsiteSchema(), getPersonSchema(), getProfessionalServiceSchema()]}
      />

      <div className="site-shell pt-10 sm:pt-14 lg:pt-18">
        {/* HERO */}
        <section className="site-grid gap-y-12 pb-20 sm:pb-28 items-start">
          <div className="col-span-4 sm:col-span-8 lg:col-span-6 flex flex-col justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs text-[var(--ink-primary)] mb-6">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="avail-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--available-green)]" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--available-green)]" />
                </span>
                <span>{ABOUT_COPY.resumeLocationNote}</span>
              </div>

              <h1 className="font-display text-[clamp(2.65rem,5.8vw,5.25rem)] font-medium tracking-[-0.03em] leading-[1.03] text-[var(--ink-primary)]">
                <TextReveal hero>{ABOUT_COPY.heading}</TextReveal>
              </h1>

              <FadeUp delay={0.14} hero>
                <p className="mt-8 text-[17px] sm:text-[18px] leading-[1.68] text-[var(--ink-secondary)] max-w-[54ch]">
                  {ABOUT_COPY.intro}
                </p>
              </FadeUp>
            </div>

            <FadeUp delay={0.22} hero className="pt-8 border-t border-[var(--border-hairline)]">
              <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-3">/Summary</p>
              <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)] max-w-[60ch]">
                {ABOUT_COPY.resumeSummary}
              </p>
            </FadeUp>
          </div>

          <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8">
            <ImageReveal
              parallax
              className="p-2.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
            >
              <SmartImage
                src={ABOUT_COPY.portrait.src}
                srcSm={ABOUT_COPY.portrait.srcSm}
                sizes={portraitSizes}
                alt={ABOUT_COPY.portrait.alt}
                width={ABOUT_COPY.portrait.width}
                height={ABOUT_COPY.portrait.height}
                priority
                aspectClassName="aspect-[4/5]"
              />
            </ImageReveal>
          </div>
        </section>

        {/* MY STORY */}
        <section
          aria-labelledby="about-story-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /01 · {ABOUT_COPY.story.kicker}
            </span>
            <div className="flex items-center gap-3">
              <span>{ABOUT_COPY.story.metaLeft}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{ABOUT_COPY.story.metaRight}</span>
            </div>
          </div>

          <div className="site-grid gap-y-10">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <h2
                id="about-story-heading"
                className="font-display text-[clamp(1.85rem,3.4vw,3rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]"
              >
                {ABOUT_COPY.story.heading}
              </h2>
            </div>

            <FadeUp
              delay={0.08}
              className="col-span-4 sm:col-span-8 lg:col-span-6 lg:col-start-7 space-y-6 text-[16px] leading-[1.74] text-[var(--ink-secondary)]"
            >
              {ABOUT_COPY.story.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </FadeUp>
          </div>
        </section>

        {/* EXPERIENCE TIMELINE */}
        <section
          aria-labelledby="about-experience-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /{ABOUT_COPY.experienceSection.kicker}
            </span>
            <span>{ABOUT_COPY.experienceSection.metaRight}</span>
          </div>

          <div className="site-grid gap-y-8 mb-12 sm:mb-16">
            <div className="col-span-4 sm:col-span-8 lg:col-span-6">
              <h2
                id="about-experience-heading"
                className="font-display text-[clamp(1.85rem,3.4vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]"
              >
                {ABOUT_COPY.experienceSection.heading}
              </h2>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8 flex flex-col justify-between gap-6">
              <p className="text-[16px] leading-[1.7] text-[var(--ink-secondary)]">
                {ABOUT_COPY.experienceSection.body}
              </p>
              <div>
                <a
                  href={SITE_CONFIG.resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-[15px] font-medium text-[var(--ink-primary)] hover:opacity-75 transition-opacity"
                >
                  <span>{ABOUT_COPY.experienceSection.cta}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <ExperienceAccordion defaultExpandedFirst />
        </section>

        {/* SKILLS & TOOLS */}
        <section
          aria-labelledby="about-skills-tools-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /03 · Capabilities
            </span>
            <span>Skills &amp; Tools</span>
          </div>

          <h2
            id="about-skills-tools-heading"
            className="font-display text-[clamp(1.85rem,3.4vw,3rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mb-10 sm:mb-12"
          >
            Skills &amp; Tools
          </h2>

          <div className="site-grid gap-y-6">
            <FadeUp className="col-span-4 sm:col-span-8 lg:col-span-6 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-7 sm:p-9">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--border-hairline)]">
                <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                  Skills
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                  /{String(ABOUT_COPY.skills.length).padStart(2, '0')}
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {ABOUT_COPY.skills.map((skill, idx) => (
                  <li
                    key={skill}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <span className="text-[15px] text-[var(--ink-primary)]">{skill}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ul>
            </FadeUp>

            <FadeUp
              delay={0.08}
              className="col-span-4 sm:col-span-8 lg:col-span-6 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-7 sm:p-9"
            >
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--border-hairline)]">
                <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                  Tools
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                  /{String(ABOUT_COPY.tools.length).padStart(2, '0')}
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {ABOUT_COPY.tools.map((tool, idx) => (
                  <li
                    key={tool}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <span className="text-[15px] text-[var(--ink-primary)]">{tool}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ul>
            </FadeUp>
          </div>
        </section>

        {/* EDUCATION */}
        <section
          aria-labelledby="about-education-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /04 · Academic Background
            </span>
            <span className="font-mono-tabular">{ABOUT_COPY.education.period}</span>
          </div>

          <div className="site-grid gap-y-8 items-center">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <h2
                id="about-education-heading"
                className="font-display text-[clamp(1.85rem,3.4vw,3rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]"
              >
                Education
              </h2>
            </div>

            <FadeUp className="col-span-4 sm:col-span-8 lg:col-span-7">
              <div className="bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0 text-[var(--ink-primary)]">
                    <GraduationCap className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-1">
                      Undergraduate Degree
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[var(--ink-primary)] leading-snug">
                      {ABOUT_COPY.education.degree}
                    </p>
                  </div>
                </div>

                <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)] w-fit shrink-0">
                  {ABOUT_COPY.education.period}
                </span>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* THE IDENTITY CODE BOOK SECTION */}
        <section
          aria-labelledby="book-heading"
          className="border-t border-[var(--border-hairline)] py-20 sm:py-28"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /05 · {ABOUT_COPY.book.kicker}
            </span>
            <div className="flex items-center gap-3">
              <span>{ABOUT_COPY.book.metaLeft}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{ABOUT_COPY.book.metaRight}</span>
            </div>
          </div>

          <div className="site-grid gap-y-12 items-center">
            <div className="col-span-4 sm:col-span-8 lg:col-span-6 flex flex-col gap-6">
              <h2
                id="book-heading"
                className="font-display text-[clamp(2.1rem,4.3vw,3.75rem)] font-medium tracking-[-0.03em] leading-[1.03] text-[var(--ink-primary)]"
              >
                {ABOUT_COPY.book.title}
              </h2>

              <p className="font-display text-xl sm:text-2xl text-[var(--ink-primary)] leading-snug max-w-[42ch]">
                {ABOUT_COPY.book.tagline}
              </p>

              <p className="text-[16px] leading-[1.72] text-[var(--ink-secondary)] max-w-[54ch]">
                {ABOUT_COPY.book.description}
              </p>

              <p className="text-[13px] text-[var(--ink-tertiary)]">{ABOUT_COPY.book.status}</p>

              <div className="pt-2">
                <Magnetic>
                  <a
                    href={ABOUT_COPY.book.previewHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[15px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] transition-colors duration-200 whitespace-nowrap shrink-0"
                  >
                    <span>{ABOUT_COPY.book.cta}</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                  </a>
                </Magnetic>
              </div>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8">
              <ImageReveal
                parallax
                className="p-2.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] max-w-[440px] lg:ml-auto"
              >
                <SmartImage
                  src={ABOUT_COPY.book.cover.src}
                  srcSm={ABOUT_COPY.book.cover.srcSm}
                  sizes="(max-width: 1023px) 90vw, 420px"
                  alt={ABOUT_COPY.book.cover.alt}
                  width={ABOUT_COPY.book.cover.width}
                  height={ABOUT_COPY.book.cover.height}
                  aspectClassName="aspect-[3/4]"
                />
              </ImageReveal>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
