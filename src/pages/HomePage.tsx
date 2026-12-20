import React, { useState } from 'react';
import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { usePortfolioState, useSeoHead } from '../hooks/usePortfolioState';
import { ChamferButton, EditorialLink } from '../components/ChamferButton';
import { Reveal, RevealLines } from '../components/Reveal';
import { PortraitFrame } from '../components/PortraitFrame';
import { ProjectCollection } from '../components/ProjectCollection';
import { ExperienceTimeline } from '../components/ExperienceTimeline';
import { TechStackSection } from '../components/TechStackSection';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { ServicesSection } from '../components/HomeSections';
import { ToolsStack } from '../components/ToolsStack';
import { ResponsiveImage } from '../components/ResponsiveImage';
import CloudBackground from '../components/CloudBackground';

export function HomePage() {
  const { scrollToTarget } = usePortfolioState();
  const { site, about, projects } = useCmsContent();
  const [aboutExpanded, setAboutExpanded] = useState(false);

  const { homeCopy } = site;

  useSeoHead({
    title: site.seoHome.title,
    description: site.seoHome.description,
    path: '/',
    ogTitle: site.seoHome.ogTitle,
    ogDescription: site.seoHome.ogDescription,
  });

  const homeProjects = projects.filter((p) => p.showOnHome);
  // Homepage sections (each block is the original JSX, unchanged).
  const sections: Record<string, React.ReactNode> = {
    hero: (
      <>
      {/* 1. HERO */}
      <section className="pt-8 pb-14 sm:pt-14 sm:pb-20">
        <CloudBackground variant="hero" />
        <div className="site-shell relative">
          {/* Eyebrow + Availability */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]" data-spec="hero-eyebrow">
              {homeCopy.eyebrow}
            </span>
            <span className="inline-flex items-center gap-1.5 mono-label text-[var(--ink-secondary)]">
              <span
                className="h-1.5 w-1.5 shrink-0 bg-[var(--available-green)]"
                aria-hidden="true"
              />
              {homeCopy.availability}
            </span>
          </div>

          <div className="site-grid items-start gap-y-10">
            {/* Left Main Hero Copy */}
            <div className="col-span-4 sm:col-span-8 lg:col-span-7">
              <RevealLines
                as="h1"
                lines={homeCopy.heroLines}
                className="font-display text-[clamp(2.6rem,5.7vw,5.4rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--ink-primary)]"
                dataSpec="hero-headline"
              />

              <Reveal delay={120}>
                <p
                  className="mt-7 max-w-2xl text-[clamp(1.05rem,1.45vw,1.22rem)] leading-[1.52] text-[var(--ink-secondary)]"
                  data-spec="hero-lead"
                >
                  {homeCopy.heroLead}
                </p>
              </Reveal>

              <Reveal delay={180}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <ChamferButton
                    href={site.mailtoCta}
                    variant="primary"
                    size="lg"
                    icon="arrow-up-right"
                    dataSpec="hero-primary-cta"
                  >
                    {homeCopy.heroPrimaryCta}
                  </ChamferButton>
                  <ChamferButton
                    to="/work"
                    variant="secondary"
                    size="lg"
                    icon="arrow-right"
                    dataSpec="hero-secondary-cta"
                  >
                    {homeCopy.heroSecondaryCta}
                  </ChamferButton>
                  {site.resumeHref ? (
                    <ChamferButton
                      href={site.resumeHref}
                      external
                      variant="subtle"
                      size="lg"
                      icon="download"
                    >
                      Resume
                    </ChamferButton>
                  ) : null}
                </div>
              </Reveal>

              {/* Let's connect social links + Scroll cue */}
              <Reveal delay={230}>
                <div className="mt-10 flex flex-col justify-between gap-4 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="mono-label text-[var(--ink-tertiary)]">Let&apos;s connect:</span>
                    {site.socials
                      .filter((s) => !s.showIn || s.showIn !== 'footer')
                      .map((s) => (
                      <a
                        key={`${s.index}-${s.label}`}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link mono-label text-[var(--ink-primary)]"
                      >
                        {s.label}
                      </a>
                    ))}
                    <a
                      href={site.contra.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link mono-label text-[var(--ink-primary)]"
                    >
                      Contra
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToTarget('#selected-work', -64)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start mono-label text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] sm:self-auto"
                  >
                    <span>Scroll</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Reveal>
            </div>

            {/* Right Wide Portrait Frame with Live IST Clock & Coordinates */}
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <Reveal delay={140}>
                <PortraitFrame aspectClass="aspect-[4/4.35]" priority hideMeta />
              </Reveal>
            </div>
          </div>

        </div>
      </section>

      </>
    ),
    work: (
      <>
      {/* 2. SELECTED WORK */}
      <section id="selected-work" className="py-[var(--section-py)]">
        <div className="site-shell">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mono-label text-[var(--ink-tertiary)]">/01 · Portfolio Archive</span>
              <h2
                className="mt-2 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)]"
                data-spec="selected-work-heading"
              >
                Selected Work
              </h2>
            </div>
            <span className="mono-label text-[var(--ink-secondary)]">
              (01 — {String(homeProjects.length).padStart(2, '0')})
            </span>
          </div>

          <ProjectCollection items={homeProjects} variant="home" />

          <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-[var(--border-hairline)] pt-8 sm:flex-row sm:items-center">
            <p className="max-w-xl text-[16px] leading-[1.55] text-[var(--ink-secondary)]">
              {homeCopy.workSectionFooterCopy}
            </p>
            <ChamferButton to="/work" variant="primary" size="lg" icon="arrow-right">
              {homeCopy.workSectionCta}
            </ChamferButton>
          </div>
        </div>
      </section>

      </>
    ),
    about: (
      <>
      {/* 3. ABOUT TEASER */}
      <section
        id="about-teaser"
        className="border-t border-[var(--border-hairline)] py-[var(--section-py)]"
      >
        <div className="site-shell">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">
              /03 · {homeCopy.aboutTeaser.kicker}
            </span>
            <div className="flex items-center gap-4 mono-label text-[var(--ink-secondary)]">
              <span>{homeCopy.aboutTeaser.metaLeft}</span>
              <span aria-hidden="true">·</span>
              <span>{homeCopy.aboutTeaser.metaRight}</span>
            </div>
          </div>

          <div className="site-grid items-start gap-y-10">
            <div className="col-span-4 sm:col-span-8 lg:col-span-7">
              <Reveal>
                <h2
                  className="font-display text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]"
                  data-spec="about-teaser-heading"
                >
                  {homeCopy.aboutTeaser.heading}
                </h2>
              </Reveal>

              <Reveal delay={80}>
                <p className="mt-6 max-w-2xl text-[17px] leading-[1.6] text-[var(--ink-secondary)]">
                  {homeCopy.aboutTeaser.body}
                </p>
              </Reveal>

              {/* Expandable Skills, Tools & Education */}
              <div className="mt-8 border-y border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => setAboutExpanded((v) => !v)}
                  aria-expanded={aboutExpanded}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
                >
                  <span className="mono-label text-[var(--ink-primary)]">
                    Skills, tools &amp; education
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)]">
                    <Plus
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        aboutExpanded ? 'rotate-45' : 'rotate-0'
                      }`}
                    />
                  </span>
                </button>

                {aboutExpanded && (
                  <div className="animate-mp-fade space-y-6 pb-6">
                    <ToolsStack />

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <p className="mono-label text-[var(--ink-tertiary)]">Education</p>
                        <p className="mt-2 font-display text-[17px] font-medium text-[var(--ink-primary)]">
                          {about.aboutCopy.education.degree}
                        </p>
                        <p className="mono-label text-[var(--ink-secondary)]">
                          {about.aboutCopy.education.period}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <ChamferButton to="/about" variant="primary" size="md" icon="arrow-right">
                  {homeCopy.aboutTeaser.cta}
                </ChamferButton>
                <EditorialLink to="/laws-of-ux" className="mono-label text-[var(--ink-secondary)]">
                  Explore interactive Laws of UX <ArrowUpRight className="h-3.5 w-3.5" />
                </EditorialLink>
              </div>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-4 lg:col-start-9">
              <Reveal delay={120}>
                <div className="rounded-card overflow-hidden border border-[var(--border-hairline)]">
                  <ResponsiveImage
                    src={about.aboutCopy.portrait.src}
                    srcSm={about.aboutCopy.portrait.srcSm}
                    alt={about.aboutCopy.portrait.alt}
                    width={about.aboutCopy.portrait.width}
                    height={about.aboutCopy.portrait.height}
                    sizes="(max-width: 1023px) 92vw, 32vw"
                    imgClassName="object-cover object-top"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      </>
    ),
    experience: (
      <>
      {/* 4. EXPERIENCE */}
      <ExperienceTimeline
        kicker={homeCopy.experienceSection.kicker}
        metaRight={homeCopy.experienceSection.metaRight}
        heading={homeCopy.experienceSection.heading}
        body={homeCopy.experienceSection.body}
        ctaLabel={homeCopy.experienceSection.cta}
      />

      </>
    ),
    techstack: (
      <>
      {/* 5. TECH STACK */}
      <TechStackSection />

      </>
    ),
    services: (
      <>
      {/* SERVICES */}
      <ServicesSection />
      </>
    ),
    testimonials: (
      <>
      {/* 6. TESTIMONIALS */}
      <TestimonialsCarousel />
      </>
    ),
  };

  // Homepage section order (from Vault Tab 02 — Homepage Sections).
  // Falls back to the default order when the stored order is missing/incomplete.
  const defaultOrder = ['hero', 'work', 'services', 'about', 'experience', 'techstack', 'testimonials'];
  const storedOrder = (site.homeSectionOrder ?? []).filter((k) => defaultOrder.includes(k));
  // Sections missing from a stored order slot in at their default position.
  const homeSectionOrder = [...storedOrder];
  defaultOrder.forEach((key, i) => {
    if (homeSectionOrder.includes(key)) return;
    const prev = [...defaultOrder.slice(0, i)].reverse().find((k) => homeSectionOrder.includes(k));
    homeSectionOrder.splice(prev ? homeSectionOrder.indexOf(prev) + 1 : 0, 0, key);
  });

  return (
    <div className="animate-mp-route">
      {homeSectionOrder.filter((k) => k === 'hero').map((key) => (
        <React.Fragment key={key}>{sections[key]}</React.Fragment>
      ))}
      <div>
        {homeSectionOrder.filter((k) => k !== 'hero').map((key) => (
          <React.Fragment key={key}>{sections[key]}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
