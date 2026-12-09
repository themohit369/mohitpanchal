import { useEffect } from 'react';
import { seoConfig } from '../data/site';
import { useCmsContent } from '../hooks/useCmsContent';
import { useSeoHead } from '../hooks/usePortfolioState';
import { ChamferButton } from '../components/ChamferButton';
import { countryFromCity, formatUtcLabel } from '../lib/timezone';

// Resume body is the approved final resume text (Dec 3, 1-page PDF) —
// kept verbatim here so the page always matches it. Contact identity
// (name, email, phone, socials) comes from the CMS site section instead.
//
// Design: the page is a normal site page, not a document viewer — same
// pattern as About/Home (site-shell, hairline top bar, huge display name,
// intro paragraph, ChamferButtons, hairline sections). No boxed sheet.
// Content order stays reverse-chronological and ATS-friendly (role, dates,
// bullets in plain reading order) so the printed PDF still parses cleanly.
const SUMMARY =
  'UI/UX Designer with 10+ years of experience designing websites, product interfaces, and design systems for remote, international teams. Previously with Awesome Motive Inc. (USA), designing UI for WordPress products used worldwide. Strong in Figma-based design systems, responsive layouts, accessibility (WCAG), and AI-assisted design workflows, with hands-on front-end skills (HTML/CSS, React) and deep WordPress page-builder expertise.';

interface ResumeJob {
  role: string;
  company?: string;
  location: string;
  period: string;
  bullets: string[];
}

const JOBS: ResumeJob[] = [
  {
    role: 'Independent UI/UX Designer',
    location: 'Remote',
    period: 'Nov 2023 – Present',
    bullets: [
      'Design and visual-production work for international freelance clients across e-commerce, wellness, and fashion.',
      'Hope Roza (hoperoza.com — Singapore luxury women\u2019s footwear & handbags): product image design and editing, product video creation, and AI model selection and generation for product visuals (1-month engagement, Oct 2026).',
      'Patchies Studio (patchiesstudio.com — US wellness & sensory-products brand): logo and brand visual design work on a short-term project engagement (~2–3 weeks).',
      'PowerPack Addons for Elementor (powerpackelements.com — WordPress addons product, 2.6M+ downloads): website redesign.',
      'WPBricks Addons (WordPress addons product): website redesign.',
      'Personal portfolio (mohitpanchal.vercel.app): designed and built end-to-end using AI-assisted (\u201cvibe\u201d) coding workflows.',
      'End-to-end delivery: interface design, responsive layouts, prototyping, and reusable UI patterns using Figma and AI-assisted design workflows.',
    ],
  },
  {
    role: 'UI/UX Designer',
    company: 'Awesome Motive Inc. / WPBeginner',
    location: 'Miami, USA · Remote',
    period: 'May 2021 – Nov 2023',
    bullets: [
      'Designed for WPBeginner (Awesome Motive\u2019s sister brand and the largest WordPress resource site for beginners): visual assets, theme templates, thumbnails, images, and UI for beginner-focused WordPress products and content.',
      'Designs and visual content contributed to a noticeable increase in user engagement; work was appreciated by the team for its impact on engagement.',
      'Worked with SeedProd (Awesome Motive\u2019s WordPress website builder) and created templates for the sales team using SeedProd.',
      'Worked across UI design and visual systems to create consistent, reusable interface patterns.',
      'Tools: Figma, Adobe XD, Adobe Photoshop, Adobe Illustrator, SeedProd, AI-assisted design workflows.',
    ],
  },
  {
    role: 'UI/UX Designer',
    company: 'IdeaBox Creations',
    location: 'Udaipur, India · Remote',
    period: 'Nov 2018 – Apr 2021',
    bullets: [
      'Designed websites, UI layouts, theme templates, and visual assets; also worked on front-end implementation.',
      'Worked across interface design and responsive layouts, from initial design concepts through implementation.',
      'Tools: Figma, Adobe XD, Adobe Creative Suite, Elementor Page Builder, Beaver Builder, Oxygen Builder.',
    ],
  },
  {
    role: 'Graphic Web Designer',
    company: 'Webyot Technologies',
    location: 'India',
    period: 'Jun 2016 – Oct 2018',
    bullets: [
      'Designed websites, logos, brand visuals, and digital assets for client projects.',
      'Front-end website implementation using HTML/CSS alongside visual design and web design.',
    ],
  },
];

const SKILLS = [
  'User Interface Design',
  'User Experience Design',
  'Design Systems',
  'Web Accessibility (WCAG)',
  'Wireframing',
  'Prototyping',
  'Visual Design',
  'Graphic Design',
  'Responsive Design',
  'AI-Assisted Design',
];

const TOOLS = [
  'Figma',
  'Adobe XD',
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Canva',
  'HTML/CSS',
  'React',
  'Elementor',
  'Beaver Builder',
  'Oxygen Builder',
  'SeedProd',
];

export function ResumePage() {
  const { site } = useCmsContent();

  useSeoHead({
    title: seoConfig.resume.title,
    description: seoConfig.resume.description,
    path: '/resume',
    ogTitle: seoConfig.resume.ogTitle,
    ogDescription: seoConfig.resume.ogDescription,
  });

  // Marks the page for the print stylesheet (hides site chrome, A4 only the resume).
  useEffect(() => {
    document.body.classList.add('mp-resume-print');
    return () => {
      document.body.classList.remove('mp-resume-print');
    };
  }, []);

  const linkedin = site.socials.find((s) => s.label === 'LinkedIn');
  const dribbble = site.socials.find((s) => s.label === 'Dribbble');

  // Location + UTC label follow the CMS site section (Vault Tab 02) — no
  // hardcoded city or timezone anywhere on this page.
  const resumeCountry = countryFromCity(site.coordinates.city);
  const resumeUtc = formatUtcLabel(site.coordinates.timezone, site.coordinates.utcLabel);

  return (
    <div className="animate-mp-route">
      <section className="resume-page-section py-12 sm:py-16">
        <div className="site-shell">
          {/* Screen-only top bar — same pattern as About/Home */}
          <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="mono-label text-[var(--ink-primary)]">/Resume</span>
            <span className="mono-label text-[var(--ink-secondary)]">
              {resumeCountry} · {resumeUtc} · Open to Remote Opportunities
            </span>
          </div>

          {/* Resume content — prints as the A4 document. No boxed sheet:
              just a readable measure, like the site's text columns. */}
          <div className="resume-sheet max-w-[820px]">
            {/* Name + title — same display scale as the About heading */}
            <div>
              <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.97] tracking-[-0.036em] text-[var(--ink-primary)]">
                {site.name}
              </h1>
              <p className="mono-label mt-4 text-[var(--ink-primary)]">UI/UX Designer</p>
            </div>

            {/* Contact — clean link row, like the footer's links. No E:/P:/W:
                prefixes, no borders. */}
            <div className="resume-contact mt-6 flex flex-wrap gap-x-4 gap-y-1.5 font-mono-tabular text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
              <a href={`mailto:${site.email}`} className="hover:text-[var(--ink-primary)]">
                {site.email}
              </a>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <a href={site.phoneHref} className="hover:text-[var(--ink-primary)]">
                {site.phoneDisplay}
              </a>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <a
                href={site.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--ink-primary)]"
              >
                {site.siteUrl.replace('https://', '')}
              </a>
              {linkedin && (
                <>
                  <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                    ·
                  </span>
                  <a
                    href={linkedin.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--ink-primary)]"
                  >
                    linkedin.com/in/mohitpanchal
                  </a>
                </>
              )}
              {dribbble && (
                <>
                  <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                    ·
                  </span>
                  <a
                    href={dribbble.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--ink-primary)]"
                  >
                    dribbble.com/mohitpanchal
                  </a>
                </>
              )}
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <span className="text-[var(--ink-tertiary)]">
                {resumeCountry} ({resumeUtc})
              </span>
            </div>

            {/* Actions — same buttons as About, hidden in print */}
            <div className="no-print mt-8 flex flex-wrap items-center gap-3">
              <ChamferButton
                type="button"
                onClick={() => window.print()}
                variant="primary"
                size="md"
                icon="download"
              >
                Download PDF
              </ChamferButton>
              {site.resumeHref ? (
                <ChamferButton
                  href={site.resumeHref}
                  download
                  variant="secondary"
                  size="md"
                  icon="download"
                >
                  PDF file
                </ChamferButton>
              ) : null}
              <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                A4 PDF — choose &lsquo;Save as PDF&rsquo; in the print dialog. It paginates
                automatically, however many pages the resume runs to.
              </p>
            </div>

            {/* Summary — site intro size on screen, compact in print */}
            <section className="mt-10">
              <h2 className="resume-section-head mono-label text-[var(--ink-primary)]">Summary</h2>
              <p className="resume-summary mt-4 max-w-2xl text-[clamp(1.05rem,1.45vw,1.22rem)] leading-[1.55] text-[var(--ink-secondary)]">
                {SUMMARY}
              </p>
            </section>

            {/* Experience — single column, role first, then dates, then bullets:
                this DOM order is what ATS parsers read, so the PDF parses cleanly. */}
            <section className="mt-10 border-t border-[var(--border-hairline)] pt-8">
              <h2 className="resume-section-head mono-label text-[var(--ink-primary)]">
                Experience
              </h2>
              <div className="mt-7 space-y-9">
                {JOBS.map((job, i) => (
                  <div
                    key={`${job.role}-${job.period}`}
                    className={`resume-job ${
                      i > 0 ? 'border-t border-[var(--border-hairline)] pt-9' : ''
                    }`}
                  >
                    <h3 className="font-display text-[18px] font-medium leading-snug text-[var(--ink-primary)]">
                      {job.role}
                      {job.company ? ` — ${job.company}` : ''}
                    </h3>
                    <p className="mono-label mt-1.5 text-[var(--ink-tertiary)]">
                      {job.period} · {job.location}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {job.bullets.map((bullet) => (
                        <li
                          key={bullet.slice(0, 48)}
                          className="flex gap-2.5 text-[14.5px] leading-[1.65] text-[var(--ink-secondary)]"
                        >
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-[var(--ink-tertiary)]"
                          >
                            •
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Education — same single-column order */}
            <section className="mt-10 border-t border-[var(--border-hairline)] pt-8">
              <h2 className="resume-section-head mono-label text-[var(--ink-primary)]">
                Education
              </h2>
              <div className="resume-job mt-7">
                <h3 className="font-display text-[18px] font-medium leading-snug text-[var(--ink-primary)]">
                  Bachelor&apos;s Degree, Computer Science Engineering
                </h3>
                <p className="mono-label mt-1.5 text-[var(--ink-tertiary)]">2012 – 2016</p>
              </div>
            </section>

            {/* Skills + Tools — stacked single-column lists (ATS-safe) */}
            <section className="mt-10 border-t border-[var(--border-hairline)] pt-8">
              <h2 className="resume-section-head mono-label text-[var(--ink-primary)]">Skills</h2>
              <ul className="mt-4 space-y-1.5">
                {SKILLS.map((skill) => (
                  <li
                    key={skill}
                    className="text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-10 border-t border-[var(--border-hairline)] pt-8">
              <h2 className="resume-section-head mono-label text-[var(--ink-primary)]">Tools</h2>
              <ul className="mt-4 space-y-1.5">
                {TOOLS.map((tool) => (
                  <li
                    key={tool}
                    className="text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
