import { Link } from 'react-router-dom';
import { useSeoHead } from '../hooks/usePortfolioState';

// Legal Notice — the site's imprint. Same minimal document style as the
// Laws of UX page: white paper, ink text, mono-label numbers, hairline
// rules, blue only for links. Content follows the structure of the
// reference legal notice (pascalstrasche.com/legal-notice), adapted for
// an individual in India — no VAT/GST number is listed because none is
// held, and no address is invented beyond what the site already shows.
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
    description: 'Legal notice (imprint) for mohitpanchal.vercel.app — owner, contact, liability and copyright.',
    path: '/legal-notice',
  });

  return (
    <main className="site-shell py-[var(--section-py)]">
      <p className="mono-label text-[var(--ink-tertiary)]">/ Legal</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,5.2vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)]">
        Legal Notice
      </h1>
      <p className="mt-4 text-[15px] text-[var(--ink-secondary)]">
        Last updated: 10 December 2026
      </p>

      <div className="mt-12 space-y-10">
        {SECTIONS.map((s) => (
          <section key={s.num} className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-display text-xl font-medium text-[var(--ink-primary)]">
              <span className="mono-label mr-3 text-[var(--ink-tertiary)]">{s.num}</span>
              {s.title}
            </h2>
            <div className="mt-3 max-w-[68ch] text-[15.5px] leading-[1.7] text-[var(--ink-secondary)]">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-14 border-t border-[var(--border-hairline)] pt-6">
        <Link to="/" className="editorial-link text-[15px]">
          ← Back to home
        </Link>
      </div>
    </main>
  );
}
