import { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { caseStudiesData } from '../data/projects';
import { useCmsContent } from '../hooks/useCmsContent';
import { useSeoHead } from '../hooks/usePortfolioState';
import { Reveal, RevealLines } from '../components/Reveal';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { EditorialLink } from '../components/ChamferButton';
import { NotFoundPage } from './NotFoundPage';

export function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const { projects } = useCmsContent();
  const study =
    slug === 'powerpack-elements' || slug === 'max-addons' || slug === 'wordcamp-rajasthan'
      ? caseStudiesData[slug]
      : null;

  const matchingProject = projects.find(
    (p) => p.href === `/work/${slug}` || p.href?.includes(slug || '')
  );

  const [unlocked, setUnlocked] = useState(() => {
    if (!matchingProject?.password || matchingProject.password.trim() === '') return true;
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(`mp_unlocked_${matchingProject.id}`) === '1';
  });
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);

  useSeoHead({
    title: study ? study.seo.title : 'Case Study Not Found | Mohit Panchal',
    description: study ? study.seo.description : 'Requested case study could not be found.',
    path: study ? `/work/${study.slug}` : '/work',
    ogTitle: study?.seo.ogTitle,
    ogDescription: study?.seo.ogDescription,
  });

  if (!study) {
    return <NotFoundPage />;
  }

  if (!unlocked && matchingProject?.password) {
    return (
      <div className="animate-mp-route site-shell flex min-h-[70vh] items-center justify-center py-16">
        <div className="rounded-card w-full max-w-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 text-center shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--border-hairline)] bg-[var(--accent)] text-[var(--accent-fg)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
            Password Protected Case Study
          </h1>
          <p className="mt-2 text-[14.5px] leading-[1.5] text-[var(--ink-secondary)]">
            "{study.title}" is confidential and protected by Mohit Panchal. Please enter the passcode to access.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (passInput.trim() === matchingProject.password?.trim()) {
                try {
                  sessionStorage.setItem(`mp_unlocked_${matchingProject.id}`, '1');
                } catch {}
                setUnlocked(true);
              } else {
                setPassError(true);
              }
            }}
            className="mt-6 space-y-4 text-left"
          >
            <div>
              <label htmlFor="case-study-passcode" className="sr-only">
                Passcode
              </label>
              <input
                id="case-study-passcode"
                type="password"
                autoComplete="current-password"
                aria-invalid={passError || undefined}
                aria-describedby={passError ? 'case-study-passcode-error' : undefined}
                autoFocus
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  if (passError) setPassError(false);
                }}
                placeholder="Enter passcode..."
                className={`w-full border bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono-tabular text-[14px] text-[var(--ink-primary)] outline-none ${
                  passError
                    ? 'border-[var(--redline)]'
                    : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                }`}
              />
              {passError && (
                <p id="case-study-passcode-error" role="alert" className="mt-2 text-[12.5px] text-[var(--redline)]">
                  Incorrect passcode. Please verify or contact Mohit for access.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <EditorialLink to="/work" className="mono-label text-[var(--ink-secondary)]">
                ← Back
              </EditorialLink>
              <button
                type="submit"
                className="rounded-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-5 py-2.5 mono-label font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Unlock Case Study</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const nextStudy = caseStudiesData[study.nextSlug];

  return (
    <article className="animate-mp-route py-10 sm:py-16">
      <div className="site-shell">
        {/* Back Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <EditorialLink to="/work" className="mono-label text-[var(--ink-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Selected Work</span>
          </EditorialLink>
          <span className="mono-label text-[var(--ink-secondary)]">{study.category}</span>
        </div>

        {/* Title */}
        <RevealLines
          as="h1"
          lines={[study.title]}
          className="font-display text-[clamp(2.5rem,5.8vw,5.25rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]"
          dataSpec="case-study-title"
        />

        {/* Metadata Grid */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[var(--border-hairline)] py-6 sm:grid-cols-5">
          {study.meta.map((item) => (
            <div key={item.label}>
              <p className="mono-label text-[var(--ink-tertiary)]">{item.label}</p>
              <p className="mt-1.5 text-[15.5px] font-medium text-[var(--ink-primary)]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Full-bleed Hero Image */}
        <div className="mt-10 rounded-card overflow-hidden border border-[var(--border-hairline)]">
          <ResponsiveImage
            src={study.heroImage.src}
            srcSm={study.heroImage.srcSm}
            alt={study.heroImage.alt}
            width={study.heroImage.width}
            height={study.heroImage.height}
            sizes="96vw"
            priority
          />
        </div>

        {/* Overview Intro */}
        <Reveal>
          <div className="site-grid mt-12">
            <div className="col-span-4 sm:col-span-8 lg:col-span-9">
              <p className="text-[clamp(1.18rem,2.1vw,1.6rem)] leading-[1.48] tracking-[-0.015em] text-[var(--ink-primary)]">
                {study.intro}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Outcome summary — surfaced up top, full outcome below */}
        <Reveal>
          <div className="mt-10 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
            <p className="mono-label text-[var(--ink-tertiary)]">Outcome</p>
            <p className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] sm:text-2xl">
              {study.outcomeHeading}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {study.outcomeTags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[var(--border-hairline)] px-2.5 py-1 text-[12px] text-[var(--ink-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* 01 · The Story */}
        <section className="mt-16 border-t border-[var(--border-hairline)] pt-12">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">
              /{study.storyHeader.index} · {study.storyHeader.kicker}
            </span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {study.storyHeader.subtitle}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {study.storySteps.map((step, i) => (
              <Reveal key={step.label} delay={i * 70}>
                <div className="h-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <span className="mono-label text-[var(--ink-tertiary)]">
                    0{i + 1} · {step.label}
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                    {step.heading}
                  </h2>
                  <p className="mt-3 text-[15.5px] leading-[1.6] text-[var(--ink-secondary)]">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="rounded-card overflow-hidden border border-[var(--border-hairline)]">
              <ResponsiveImage
                src={study.storyImage.src}
                srcSm={study.storyImage.srcSm}
                alt={study.storyImage.alt}
                width={study.storyImage.width}
                height={study.storyImage.height}
                sizes="96vw"
              />
            </div>
          </Reveal>
        </section>

        {/* 02 · Outcome */}
        <section className="mt-16 border-t border-[var(--border-hairline)] pt-12">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">
              /{study.outcomeHeader.index} · {study.outcomeHeader.kicker}
            </span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {study.outcomeHeader.subtitle}
            </span>
          </div>

          <div className="site-grid items-start gap-y-8">
            <div className="col-span-4 sm:col-span-8 lg:col-span-5">
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
                {study.outcomeHeading}
              </h2>
              <p className="mt-5 text-[16.5px] leading-[1.6] text-[var(--ink-secondary)]">
                {study.outcomeBody}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {study.outcomeTags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label text-[var(--ink-primary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {study.closingLine ? (
                <p className="mt-8 font-display text-[20px] font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                  {study.closingLine}
                </p>
              ) : null}
            </div>

            <div className="col-span-4 sm:col-span-8 lg:col-span-7">
              <div className="rounded-card overflow-hidden border border-[var(--border-hairline)]">
                <ResponsiveImage
                  src={study.outcomeImage.src}
                  srcSm={study.outcomeImage.srcSm}
                  alt={study.outcomeImage.alt}
                  width={study.outcomeImage.width}
                  height={study.outcomeImage.height}
                  sizes="(max-width: 1023px) 94vw, 55vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Next Project */}
        <section className="mt-20 border-t border-[var(--border-hairline)] pt-12">
          <p className="mono-label text-[var(--ink-tertiary)]">Next project</p>
          <Link
            to={`/work/${nextStudy.slug}`}
            className="group mt-3 flex items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] sm:p-10"
          >
            <div>
              <span className="mono-label text-[var(--ink-secondary)]">{nextStudy.category}</span>
              <h3 className="mt-2 font-display text-[clamp(1.85rem,4vw,3.5rem)] font-medium leading-[1] tracking-[-0.03em] text-[var(--ink-primary)]">
                {nextStudy.title}
              </h3>
            </div>
            <span className="rounded-arrow inline-flex h-12 w-12 shrink-0 items-center justify-center bg-[var(--accent)] text-[var(--accent-fg)] transition-transform duration-200 group-hover:translate-x-1">
              <ArrowRight className="h-5 w-5" />
            </span>
          </Link>
        </section>
      </div>
    </article>
  );
}
