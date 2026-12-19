import { seoConfig } from '../data/site';
import { useCmsContent } from '../hooks/useCmsContent';
import { useSeoHead } from '../hooks/usePortfolioState';
import { Reveal, RevealLines } from '../components/Reveal';
import { PortraitFrame } from '../components/PortraitFrame';
import { ExperienceTimeline } from '../components/ExperienceTimeline';
import { ToolsStack } from '../components/ToolsStack';
import { ChamferButton } from '../components/ChamferButton';
import { ResponsiveImage } from '../components/ResponsiveImage';

export function AboutPage() {
  const { about, site } = useCmsContent();
  const { aboutCopy } = about;

  useSeoHead({
    title: seoConfig.about.title,
    description: seoConfig.about.description,
    path: '/about',
    ogTitle: seoConfig.about.ogTitle,
    ogDescription: seoConfig.about.ogDescription,
  });

  return (
    <div className="animate-mp-route">
      {/* Intro & Portrait */}
      <section className="py-12 sm:py-16">
        <div className="site-shell">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">/01 — About</span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {aboutCopy.resumeLocationNote}
            </span>
          </div>

          <div className="site-grid items-start gap-y-10">
            <div className="col-span-4 sm:col-span-8 lg:col-span-7">
              <RevealLines
                as="h1"
                lines={[aboutCopy.heading]}
                className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.97] tracking-[-0.036em] text-[var(--ink-primary)]"
                dataSpec="about-page-heading"
              />

              <p className="mt-6 max-w-2xl text-[clamp(1.05rem,1.45vw,1.22rem)] leading-[1.55] text-[var(--ink-secondary)]">
                {aboutCopy.intro}
              </p>

              <p className="mt-4 max-w-2xl text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
                {aboutCopy.resumeSummary}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <ChamferButton href={site.mailtoCta} variant="primary" size="md">
                  Let&apos;s work together
                </ChamferButton>
                {site.resumeHref ? (
                  <ChamferButton
                    href={site.resumeHref}
                    external
                    variant="secondary"
                    size="md"
                    icon="download"
                  >
                    Download Resume
                  </ChamferButton>
                ) : null}
              </div>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-4 lg:col-start-9">
              <PortraitFrame aspectClass="aspect-[4/4.6]" priority image={aboutCopy.portrait} bgColor={aboutCopy.portraitBg} hideMeta />
            </div>
          </div>
        </div>
      </section>

      {/* 01 · My Story */}
      <section className="border-t border-[var(--border-hairline)] py-[var(--section-py)]">
        <div className="site-shell">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">/01 · {aboutCopy.story.kicker}</span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {aboutCopy.story.metaLeft} · {aboutCopy.story.metaRight}
            </span>
          </div>

          <div className="site-grid gap-y-8">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <Reveal>
                <h2 className="font-display text-[clamp(1.9rem,3.3vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
                  {aboutCopy.story.heading}
                </h2>
              </Reveal>
            </div>
            <div className="col-span-4 space-y-5 sm:col-span-8 lg:col-span-6 lg:col-start-7">
              {aboutCopy.story.paragraphs.map((p, idx) => (
                <Reveal key={idx} delay={idx * 70}>
                  <p className="text-[17px] leading-[1.65] text-[var(--ink-secondary)]">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Experience */}
      <ExperienceTimeline
        kicker={aboutCopy.experienceSection.kicker}
        metaRight={aboutCopy.experienceSection.metaRight}
        heading={aboutCopy.experienceSection.heading}
        body={aboutCopy.experienceSection.body}
        ctaLabel={aboutCopy.experienceSection.cta}
      />

      {/* 03 · Tools Stack & Capabilities */}
      <section className="border-t border-[var(--border-hairline)] py-[var(--section-py)]">
        <div className="site-shell">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">03 · Skills &amp; Tools</span>
            <span className="mono-label text-[var(--ink-secondary)]">Craft · Systems · Build</span>
          </div>

          <div className="site-grid gap-y-10">
            <div className="col-span-4 sm:col-span-8 lg:col-span-4">
              <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
                Tools &amp; capabilities.
              </h2>
              <div className="mt-6 flex flex-wrap gap-2">
                {aboutCopy.skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 mono-label text-[var(--ink-secondary)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
              <ToolsStack />
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Academic Background */}
      <section className="border-t border-[var(--border-hairline)] py-14">
        <div className="site-shell">
          <div className="site-grid items-center gap-y-4">
            <div className="col-span-4 sm:col-span-4 lg:col-span-4">
              <span className="mono-label text-[var(--ink-tertiary)]">04 · Academic Background</span>
            </div>
            <div className="col-span-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 sm:col-span-4 lg:col-span-7 lg:col-start-6">
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                {aboutCopy.education.degree}
              </h3>
              <span className="mono-label text-[var(--ink-secondary)]">
                {aboutCopy.education.period}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 05 · The Identity Code Book Preview */}
      <section className="border-t border-[var(--border-hairline)] py-[var(--section-py)]">
        <div className="site-shell">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">05 · {aboutCopy.book.kicker}</span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {aboutCopy.book.metaLeft} · {aboutCopy.book.metaRight}
            </span>
          </div>

          <div className="site-grid items-center gap-y-10">
            <div className="col-span-4 sm:col-span-8 lg:col-span-4">
              <div className="rounded-card overflow-hidden border border-[var(--border-hairline)]">
                <ResponsiveImage
                  src={aboutCopy.book.cover.src}
                  srcSm={aboutCopy.book.cover.srcSm}
                  alt={aboutCopy.book.cover.alt}
                  width={aboutCopy.book.cover.width}
                  height={aboutCopy.book.cover.height}
                  sizes="(max-width: 1023px) 92vw, 30vw"
                />
              </div>
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
              <span className="mono-label text-[var(--ink-tertiary)]">{aboutCopy.book.status}</span>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]">
                {aboutCopy.book.title}
              </h2>
              <p className="mt-3 font-display text-xl italic text-[var(--ink-primary)]">
                &ldquo;{aboutCopy.book.tagline}&rdquo;
              </p>
              <p className="mt-4 max-w-2xl text-[16.5px] leading-[1.6] text-[var(--ink-secondary)]">
                {aboutCopy.book.description}
              </p>
              <div className="mt-7">
                <ChamferButton
                  href={aboutCopy.book.previewHref}
                  external
                  variant="primary"
                  size="md"
                  icon="download"
                >
                  {aboutCopy.book.cta}
                </ChamferButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
