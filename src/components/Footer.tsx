import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUp, Coffee, Mail } from 'lucide-react';
import { siteConfig as defaultSiteConfig } from '../data/site';
import { useCmsContent } from '../hooks/useCmsContent';
import { useIstClock, usePortfolioState } from '../hooks/usePortfolioState';
import { SECRET_DASHBOARD_PATH } from '../lib/firebase';
import { formatUtcLabel } from '../lib/timezone';
import { ChamferButton } from './ChamferButton';
import { MarqueeBand } from './MarqueeBand';

// Takeaway coffee cup with steam and a coffee bean on the sleeve.
// Outline style, currentColor so it follows the footer ink in both themes.
function CoffeeCupIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8.3 6.2c-.6-1.1.6-1.7 0-2.9" />
      <path d="M12 6.2c-.6-1.1.6-1.7 0-2.9" />
      <path d="M15.7 6.2c-.6-1.1.6-1.7 0-2.9" />
      <path d="M8.2 7.7h7.6l.9 1.9H7.3l.9-1.9Z" />
      <path d="M5.9 10.6h12.2" />
      <path d="M6.8 12.2h10.4l-1 7.4a2.2 2.2 0 0 1-2.2 1.9H10a2.2 2.2 0 0 1-2.2-1.9l-1-7.4Z" />
      <path d="M7.3 15h9.4" />
      <path d="M7.6 17.6h8.8" />
      <ellipse cx="12" cy="16.3" rx="1.4" ry="1.9" transform="rotate(-25 12 16.3)" />
      <path d="M11.1 14.8c1.1.8.8 2.1 1.8 3" />
    </svg>
  );
}

export function Footer() {
  const { site } = useCmsContent();
  const istTime = useIstClock(site.coordinates.timezone);
  const navigate = useNavigate();
  const { setA11yOpen, copyText, scrollToTarget } = usePortfolioState();
  const copyrightTapsRef = useRef<number[]>([]);
  const vaultTapsRef = useRef<number[]>([]);

  const handleStealthCopyrightClick = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      navigate(SECRET_DASHBOARD_PATH);
      return;
    }
    const now = Date.now();
    const recent = [...copyrightTapsRef.current.filter((t) => now - t < 2200), now];
    copyrightTapsRef.current = recent;
    if (recent.length >= 5) {
      copyrightTapsRef.current = [];
      navigate(SECRET_DASHBOARD_PATH);
    }
  };

  // Coffee cup: plain click opens Buy Me a Coffee; hold Shift and click it
  // 4 times (within ~2s) to open the dashboard. The link looks like an
  // ordinary coffee link — nothing in the markup names the dashboard.
  const handleCoffeeClick = (e: React.MouseEvent) => {
    if (!e.shiftKey) return;
    e.preventDefault();
    const now = Date.now();
    const recent = [...vaultTapsRef.current.filter((t) => now - t < 2200), now];
    vaultTapsRef.current = recent;
    if (recent.length >= 4) {
      vaultTapsRef.current = [];
      navigate(SECRET_DASHBOARD_PATH);
    }
  };

  return (
    <footer id="contact" className="mt-16 border-t border-[var(--border-hairline)]">
      {/* CTA Marquee Band */}
      <MarqueeBand
        text={site.homeCopy.contactMarquee}
        separator="↗"
        href={site.mailtoCta}
        ariaLabel={site.homeCopy.contactMarquee}
      />

      {/* Main Contact & Location Grid */}
      <div className="site-shell py-14 sm:py-20">
        <div className="site-grid gap-y-12">
          {/* Left column: Location + Email (quiet copy line) */}
          <div className="col-span-4 space-y-10 sm:col-span-8 lg:col-span-4">
            <div>
              <p className="mono-label text-[var(--ink-tertiary)]">/ Location</p>
              <div className="mt-3 space-y-0.5 text-[16px] text-[var(--ink-primary)]">
                {site.locationLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 font-mono-tabular text-[12px] text-[var(--ink-secondary)]">
                {site.coordinates.lat}, {site.coordinates.lon} · {istTime}{' '}
                {formatUtcLabel(site.coordinates.timezone, site.coordinates.utcLabel)}
              </p>
            </div>

            {/* Email — quiet text line, tap to copy (not a button, so it doesn't compete with Let's Connect) */}
            <button
              type="button"
              onClick={() => copyText(site.email, `Copied ${site.email}`)}
              title="Click to copy email address"
              className="group flex cursor-pointer items-center gap-2.5 text-left"
            >
              <Mail className="h-4 w-4 shrink-0 text-[var(--ink-tertiary)] transition-colors group-hover:text-[var(--ink-primary)]" />
              <span className="font-mono-tabular text-[13px] text-[var(--ink-primary)]">{site.email}</span>
              <span className="mono-label text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)]">
                Copy
              </span>
            </button>
          </div>

          {/* Right column: Big CTA + Buy Me a Coffee icon + Numbered Socials */}
          <div className="col-span-4 flex flex-col justify-between gap-10 sm:col-span-8 lg:col-span-7 lg:col-start-6">
            <div>
              <h2
                className="font-display text-[clamp(2.4rem,5.2vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)]"
                data-spec="footer-cta-heading"
              >
                {site.homeCopy.contactHeading}
              </h2>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ChamferButton href={site.mailtoCta} variant="primary" size="lg" icon="arrow-up-right">
                  {site.homeCopy.contactCta}
                </ChamferButton>
                <ChamferButton
                  href={site.contra.href}
                  external
                  variant="secondary"
                  size="lg"
                  icon="arrow-up-right"
                >
                  {site.contra.label}
                </ChamferButton>
                <a
                  href="https://buymeacoffee.com/mohitpanchal"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buy Me a Coffee"
                  title="Buy Me a Coffee"
                  className="chamfer-btn inline-flex h-12 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 text-[var(--ink-tertiary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink-primary)]"
                >
                  <Coffee className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>

            {/* Numbered Socials 01-05 + 06 Laws of UX */}
            <div className="border-t border-[var(--border-hairline)] pt-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                {site.socials.map((item) => (
                  <a
                    key={`${item.index}-${item.label}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <span className="editorial-link text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                      {item.label}
                    </span>
                    <span className="mono-label text-[var(--ink-tertiary)]">{item.index}</span>
                  </a>
                ))}
                <Link
                  to={defaultSiteConfig.extraFooterRoute.href}
                  className="group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]"
                >
                  <span className="editorial-link text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                    {defaultSiteConfig.extraFooterRoute.label}
                  </span>
                  <span className="mono-label text-[var(--ink-tertiary)]">
                    {defaultSiteConfig.extraFooterRoute.index}
                  </span>
                </Link>
                <Link
                  to="/resume"
                  className="group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]"
                >
                  <span className="editorial-link text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                    Resume
                  </span>
                  <span className="mono-label text-[var(--ink-tertiary)]">07</span>
                </Link>
                <Link
                  to="/atomic-design"
                  className="group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]"
                >
                  <span className="editorial-link text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                    Atomic Design
                  </span>
                  <span className="mono-label text-[var(--ink-tertiary)]">08</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Controls Bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mono-label text-[var(--ink-secondary)]">
            <span onClick={handleStealthCopyrightClick} className="select-none">
              {site.copyrightLines.join(' ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setA11yOpen(true)}
              className="editorial-link cursor-pointer mono-label text-[var(--footer-link-color,var(--ink-secondary))] hover:text-[var(--footer-link-hover,var(--ink-primary))]"
            >
              Accessibility
            </button>

            <a
              href="https://buymeacoffee.com/mohitpanchal"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buy Me a Coffee"
              title="Buy Me a Coffee"
              onClick={handleCoffeeClick}
              className="inline-flex cursor-pointer items-center text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              <CoffeeCupIcon className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              className="inline-flex cursor-pointer items-center gap-1.5 mono-label text-[var(--ink-primary)] transition-colors hover:text-[var(--ink-secondary)]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
