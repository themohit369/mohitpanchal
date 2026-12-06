import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Check, ChevronDown, Copy } from 'lucide-react';
import {
  ABOUT_COPY,
  HOME_COPY,
  PROJECTS_DATA,
  SEO_META,
  SITE_CONFIG,
  TESTIMONIALS_DATA,
} from '../data/site';
import { scrollToAnchor, useReducedMotion, WorkViewMode } from '../hooks/usePreferences';
import {
  getPersonSchema,
  getProfessionalServiceSchema,
  getWebsiteSchema,
  SeoHead,
} from '../components/SeoHead';
import {
  FadeUp,
  ImageReveal,
  Magnetic,
  MarqueeStrip,
  TextReveal,
} from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';
import { ProjectCollection } from '../components/ProjectCollection';
import { ExperienceAccordion } from '../components/ExperienceAccordion';

interface HomePageProps {
  viewMode: WorkViewMode;
  onChangeViewMode: (mode: WorkViewMode) => void;
}

export function HomePage({ viewMode, onChangeViewMode }: HomePageProps) {
  const [aboutDetailsOpen, setAboutDetailsOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const reducedMotion = useReducedMotion();

  const homeProjects = PROJECTS_DATA.filter((p) => p.showOnHome);
  const portraitSrcSet = `${HOME_COPY.aboutTeaser.image.srcSm} 640w, ${HOME_COPY.aboutTeaser.image.src} 1080w`;
  const portraitSizes = '(max-width: 1023px) 92vw, 40vw';

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(SITE_CONFIG.email).catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (scrollToAnchor(targetId, reducedMotion)) {
      e.preventDefault();
      window.history.replaceState(null, '', `/#${targetId}`);
    }
  };

  return (
    <>
      <SeoHead
        title={SEO_META.home.title}
        description={SEO_META.home.description}
        ogTitle={SEO_META.home.ogTitle}
        ogDescription={SEO_META.home.ogDescription}
        canonicalPath="/"
        jsonLd={[getWebsiteSchema(), getPersonSchema(), getProfessionalServiceSchema()]}
      />

      {/* CLEAN MINIMAL TYPOGRAPHIC STUDIO HERO */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="site-shell lg:min-h-[calc(100svh-80px)] flex flex-col lg:justify-between gap-8 sm:gap-12 pt-4 sm:pt-6 pb-10 sm:pb-14">
          {/* Top Archival Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-[var(--border-hairline)] text-[12px] sm:text-[13px]">
            <div className="inline-flex items-center gap-2 text-[var(--ink-primary)]">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="avail-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--available-green)]" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--available-green)]" />
              </span>
              <span className="font-medium">Available for remote roles &amp; freelance worldwide</span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline text-[var(--ink-secondary)]">
                Udaipur, India · Working worldwide
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={`${emailCopied ? 'Copied' : SITE_CONFIG.email}, copy email address`}
                className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--ink-primary)] text-[12px] font-mono-tabular text-[var(--ink-primary)] transition-colors"
              >
                <span>{emailCopied ? 'Copied' : SITE_CONFIG.email}</span>
                {emailCopied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--available-green)]" aria-hidden="true" />
                ) : (
                  <Copy
                    className="w-3.5 h-3.5 text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)] transition-colors"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Center Monumental Typography */}
          <div className="py-2 sm:py-6 lg:py-10">
            <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-4 sm:mb-6">
              /00 — Mohit Panchal · 10+ years
            </p>
            <h1 className="font-display text-[clamp(2.45rem,6.5vw,6.25rem)] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--ink-primary)] max-w-[16ch]">
              <TextReveal delay={0} hero>
                {HOME_COPY.heroLines[0]}
              </TextReveal>
              <TextReveal delay={0.08} hero>
                {HOME_COPY.heroLines[1]}
              </TextReveal>
            </h1>
          </div>

          {/* Bottom Split Row */}
          <div className="site-grid items-end gap-y-6 sm:gap-y-8 pt-6 sm:pt-7 border-t border-[var(--border-hairline)]">
            <FadeUp delay={0.05} hero className="col-span-4 sm:col-span-8 lg:col-span-5">
              <p className="text-[15px] sm:text-[16px] leading-[1.68] text-[var(--ink-secondary)] max-w-[48ch]">
                {HOME_COPY.heroLead}
              </p>
            </FadeUp>

            <FadeUp
              delay={0.1}
              hero
              className="col-span-4 sm:col-span-8 lg:col-span-7 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a
                    href="#contact"
                    onClick={(e) => handleAnchor(e, 'contact')}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-[14px] font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors duration-200 whitespace-nowrap shrink-0"
                  >
                    <span>{HOME_COPY.heroPrimaryCta}</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </Magnetic>

                <Magnetic>
                  <a
                    href="#work"
                    onClick={(e) => handleAnchor(e, 'work')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[14px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors duration-200 whitespace-nowrap shrink-0"
                  >
                    <span>{HOME_COPY.heroSecondaryCta}</span>
                  </a>
                </Magnetic>

                <a
                  href={SITE_CONFIG.resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link ml-1 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>

              <a
                href="#work"
                onClick={(e) => handleAnchor(e, 'work')}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] transition-colors"
              >
                <span>Scroll</span>
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* SELECTED WORK MARQUEE TICKER */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]/70 py-5 sm:py-6">
        <MarqueeStrip
          text={HOME_COPY.workMarquee}
          separator="•"
          itemClassName="font-display text-[clamp(1.5rem,3.4vw,3rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[var(--ink-primary)]"
        />
      </div>

      {/* SELECTED WORK ARCHIVE SECTION */}
      <section
        id="work"
        aria-label="Selected Work"
        className="site-shell pt-10 sm:pt-20 pb-14 sm:pb-28"
      >
        <ProjectCollection
          projects={homeProjects}
          variant="home"
          viewMode={viewMode}
          onChangeViewMode={onChangeViewMode}
        />

        {/* Section Footer CTA */}
        <FadeUp className="mt-10 sm:mt-20 pt-8 sm:pt-10 border-t border-[var(--border-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <p className="text-[15px] text-[var(--ink-secondary)] max-w-[52ch] leading-relaxed">
            {HOME_COPY.workSectionFooterCopy}
          </p>
          <Magnetic>
            <Link
              to="/work"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[14px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <span>{HOME_COPY.workSectionCta}</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </Magnetic>
        </FadeUp>
      </section>

      {/* ABOUT TEASER SECTION */}
      <section
        aria-labelledby="home-about-heading"
        className="border-t border-[var(--border-hairline)] py-14 sm:py-28"
      >
        <div className="site-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 sm:pb-6 sm:mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /02 · {HOME_COPY.aboutTeaser.kicker}
            </span>
            <div className="flex items-center gap-3">
              <span>{HOME_COPY.aboutTeaser.metaLeft}</span>
              <span aria-hidden="true">·</span>
              <span>{HOME_COPY.aboutTeaser.metaRight}</span>
            </div>
          </div>

          <div className="site-grid gap-y-10 items-start">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <ImageReveal parallax className="p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <SmartImage
                  src={HOME_COPY.aboutTeaser.image.src}
                  srcSm={HOME_COPY.aboutTeaser.image.srcSm}
                  sizes={portraitSizes}
                  alt={HOME_COPY.aboutTeaser.image.alt}
                  width={HOME_COPY.aboutTeaser.image.width}
                  height={HOME_COPY.aboutTeaser.image.height}
                  aspectClassName="aspect-[4/5]"
                />
              </ImageReveal>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-6 lg:col-start-7 flex flex-col justify-between gap-8">
              <div>
                <h2
                  id="home-about-heading"
                  className="font-display text-[clamp(1.85rem,3.6vw,3.25rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]"
                >
                  {HOME_COPY.aboutTeaser.heading}
                </h2>

                <FadeUp delay={0.1}>
                  <p className="mt-7 text-[16px] leading-[1.7] text-[var(--ink-secondary)] max-w-[60ch]">
                    {HOME_COPY.aboutTeaser.body}
                  </p>
                </FadeUp>

                {/* Expandable Resume Summary, Skills & Tools */}
                <div className="mt-8 border-y border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => setAboutDetailsOpen((prev) => !prev)}
                    aria-expanded={aboutDetailsOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--ink-secondary)] transition-colors"
                  >
                    <span>Skills, tools &amp; education</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--ink-tertiary)] transition-transform duration-200 ${
                        aboutDetailsOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {aboutDetailsOpen && (
                    <div className="pb-6 pt-2 space-y-6 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                      <p>{ABOUT_COPY.resumeSummary}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                          <p className="text-xs font-mono-tabular text-[var(--ink-tertiary)] mb-2">/Skills</p>
                          <p className="text-[var(--ink-primary)] text-[13px] leading-relaxed">
                            {ABOUT_COPY.skills.join(' · ')}
                          </p>
                        </div>

                        <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                          <p className="text-xs font-mono-tabular text-[var(--ink-tertiary)] mb-2">/Tools</p>
                          <p className="text-[var(--ink-primary)] text-[13px] leading-relaxed">
                            {ABOUT_COPY.tools.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono-tabular text-[var(--ink-tertiary)] mb-1">/Education</p>
                          <p className="font-medium text-[var(--ink-primary)]">
                            {ABOUT_COPY.education.degree}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                          {ABOUT_COPY.education.period}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Magnetic>
                  <Link
                    to="/about"
                    className="editorial-link text-[15px] font-medium text-[var(--ink-primary)] hover:opacity-75 transition-opacity"
                  >
                    <span>{HOME_COPY.aboutTeaser.cta}</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                  </Link>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE SECTION */}
      <section
        aria-labelledby="home-experience-heading"
        className="border-t border-[var(--border-hairline)] py-14 sm:py-28"
      >
        <div className="site-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 sm:pb-6 sm:mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /03 · {HOME_COPY.experienceSection.kicker}
            </span>
            <span>{HOME_COPY.experienceSection.metaRight}</span>
          </div>

          <div className="site-grid gap-y-6 sm:gap-y-8 mb-8 sm:mb-16">
            <div className="col-span-4 sm:col-span-8 lg:col-span-6">
              <h2
                id="home-experience-heading"
                className="font-display text-[clamp(1.85rem,3.6vw,3.25rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]"
              >
                {HOME_COPY.experienceSection.heading}
              </h2>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8 flex flex-col justify-between gap-6">
              <p className="text-[16px] leading-[1.7] text-[var(--ink-secondary)]">
                {HOME_COPY.experienceSection.body}
              </p>
              <div>
                <a
                  href={SITE_CONFIG.resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-[15px] font-medium text-[var(--ink-primary)] hover:opacity-75 transition-opacity"
                >
                  <span>{HOME_COPY.experienceSection.cta}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <ExperienceAccordion />
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section
        aria-labelledby="home-testimonials-heading"
        className="border-t border-[var(--border-hairline)] py-14 sm:py-28"
      >
        <div className="site-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 sm:pb-6 sm:mb-12 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
            <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
              /04 · {HOME_COPY.testimonialsSection.kicker}
            </span>
            <span>{HOME_COPY.testimonialsSection.metaRight}</span>
          </div>

          <h2
            id="home-testimonials-heading"
            className="font-display text-[clamp(1.85rem,3.6vw,3.25rem)] font-semibold tracking-[-0.03em] leading-[1.12] text-[var(--ink-primary)] mb-8 sm:mb-16"
          >
            {HOME_COPY.testimonialsSection.heading}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--border-hairline)] bg-[var(--bg-elevated)]/65">
            {TESTIMONIALS_DATA.map((item, idx) => (
              <FadeUp
                key={item.id}
                delay={idx * 0.06}
                className="p-5 sm:p-10 lg:p-12 border-r border-b border-[var(--border-hairline)] flex flex-col justify-between gap-5 sm:gap-8"
              >
                <div>
                  <span
                    aria-hidden="true"
                    className="block font-display text-4xl font-medium leading-none text-[var(--ink-tertiary)] mb-4"
                  >
                    “
                  </span>
                  <blockquote className="text-[16px] sm:text-[17px] leading-[1.68] text-[var(--ink-primary)]">
                    {item.quote}
                  </blockquote>
                </div>

                <div className="flex items-center gap-4 pt-5 border-t border-[var(--border-hairline)]">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0">
                    <SmartImage
                      src={item.avatar}
                      alt={item.alt}
                      width={56}
                      height={56}
                      aspectClassName="aspect-square"
                      className="rounded-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--ink-primary)] leading-snug">
                      {item.name}
                    </p>
                    <p className="text-[13px] text-[var(--ink-secondary)] leading-snug">
                      {item.role} · {item.company}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
