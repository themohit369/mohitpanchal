import { Link } from 'react-router-dom';
import { useSeoHead } from '../hooks/usePortfolioState';

// Legal Notice — the site's imprint. Follows the website's own page layout
// (same as Laws of UX): top meta row, big display heading, then each
// section in the site's two-column grid — number + title on the left,
// body text on the right. Content follows the structure of the reference
// legal notice (pascalstrasche.com/legal-notice), adapted for an
// individual in India — no VAT/GST number is listed because none is held,
// and no address is invented beyond what the site already shows.
const SECTIONS: { num: string; title: string; body: React.ReactNode }[] = [
  {
    num: '01',
    title: 'Information',
    body: (
      <>
        <p>Mohit Panchal</p>
        <p className="mt-1">Kota, Rajasthan</p>
        <p className="mt-1">India · 324009</p>
      </>
    ),
  },
  {
    num: '02',
    title: 'Contact',
    body: (
      <p>
        E-mail:{' '}
        <a href="mailto:mohitp846@gmail.com" className="editorial-link">
          mohitp846@gmail.com
        </a>
      </p>
    ),
  },
  {
    num: '03',
    title: 'Liability for content',
    body: (
      <p>
        I put care into the content of this website and give no guarantee that it is accurate,
        complete and up to date. For my own content I am responsible under general law. If I
        learn of an infringement, I remove the content in question right away.
      </p>
    ),
  },
  {
    num: '04',
    title: 'Liability for links',
    body: (
      <p>
        This website links to third-party pages whose content I cannot control. The provider
        of a linked page is responsible for it. No infringements were apparent when the links
        were set. If I learn of any, I remove the link.
      </p>
    ),
  },
  {
    num: '05',
    title: 'Copyright',
    body: (
      <p>
        Texts, design, code and images on this website are protected by copyright law. Any use
        beyond the limits of copyright law needs my prior written consent. Logos and trademarks
        of the clients named here belong to their owners.
      </p>
    ),
  },
];

export function LegalNoticePage() {
  useSeoHead({
    title: 'Legal Notice — Mohit Panchal',
    description:
      'Legal notice (imprint) for mohitpanchal.vercel.app — owner, contact, liability and copyright.',
    path: '/legal-notice',
  });

  return (
    <main className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/ Legal</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            Last updated: 10 December 2026
          </span>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]">
              Legal Notice
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
              The imprint for this website — who runs it, how to reach me, and who is
              responsible for what.
            </p>
          </div>
        </div>

        <div className="mt-12">
          {SECTIONS.map((s) => (
            <section
              key={s.num}
              className="site-grid gap-y-3 border-t border-[var(--border-hairline)] py-8"
            >
              <div className="col-span-4 sm:col-span-8 lg:col-span-4">
                <h2 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                  <span className="mono-label mr-3 text-[var(--ink-tertiary)]">{s.num}</span>
                  {s.title}
                </h2>
              </div>
              <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
                <div className="max-w-[68ch] text-[15.5px] leading-[1.7] text-[var(--ink-secondary)]">
                  {s.body}
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 border-t border-[var(--border-hairline)] pt-6">
          <Link to="/" className="editorial-link text-[15px]">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
