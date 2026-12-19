import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUp, Coffee, HandMetal, Mail } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { useIstClock, usePortfolioState } from '../hooks/usePortfolioState';
import { SECRET_DASHBOARD_PATH } from '../lib/firebase';
import { formatUtcLabel } from '../lib/timezone';
import { ChamferButton } from './ChamferButton';
import CloudBackground from './CloudBackground';

export function Footer() {
  const { site } = useCmsContent();
  // Social links visible in the footer (showIn 'both'/'footer', or unset = both).
  // Footer numbers are sequential over the visible links, so hiding one never
  // leaves a gap in the 01, 02, 03… numbering.
  const footerSocials = site.socials.filter((s) => !s.showIn || s.showIn !== 'hero');
  const istTime = useIstClock(site.coordinates.timezone);
  const navigate = useNavigate();
  const { setA11yOpen, copyText, scrollToTarget } = usePortfolioState();
  const vaultTapsRef = useRef<number[]>([]);

  // Hand sign (vector): just a showcase — no link, no hover, plain clicks
  // do nothing. Hold Shift and click it 4 times (within ~2s) to open the
  // dashboard. Nothing in the markup names the dashboard.
  const handleHandClick = (e: React.MouseEvent) => {
    if (!e.shiftKey) return;
    const now = Date.now();
    const recent = [...vaultTapsRef.current.filter((t) => now - t < 2200), now];
    vaultTapsRef.current = recent;
    if (recent.length >= 4) {
      vaultTapsRef.current = [];
      navigate(SECRET_DASHBOARD_PATH);
    }
  };

  return (
    <footer id="contact" className="relative z-10 overflow-hidden bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)]">
      <CloudBackground variant="footer" />
      {/* Main Contact & Location Grid */}
      <div className="site-shell relative pt-14 pb-0 sm:pt-20">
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
                Say Hello!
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
                  className="rounded-btn inline-flex h-12 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 text-[var(--ink-tertiary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink-primary)]"
                >
                  <Coffee className="h-4 w-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToTarget(0)}
                  className="ml-auto inline-flex cursor-pointer items-center gap-1.5 mono-label text-[var(--ink-primary)] transition-colors hover:text-[var(--ink-secondary)]"
                >
                  <span>Back to top</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Numbered Socials 01-05 + 06 Laws of UX */}
            <div className="border-t border-[var(--border-hairline)] pt-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                {footerSocials.map((item, i) => (
                  <a
                    key={`${item.index}-${item.label}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <span className="inline-flex items-baseline gap-1.5 text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                      {item.label}
                      <span
                        aria-hidden="true"
                        className="text-[11px] leading-none opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      >
                        ↗
                      </span>
                    </span>
                    <span className="mono-label text-[var(--ink-tertiary)]">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                ))}
                {(site.extraFooterLinks ?? []).map((item, i) => {
                  const num = String(footerSocials.length + i + 1).padStart(2, '0');
                  // Page links get a plain right arrow on hover; external
                  // page links get the top-right arrow, like the socials.
                  const arrow = item.isInternal ? '→' : '↗';
                  const label = (
                    <span className="inline-flex items-baseline gap-1.5 text-[14.5px] text-[var(--footer-link-color,var(--ink-primary))] group-hover:text-[var(--footer-link-hover,var(--ink-primary))]">
                      {item.label}
                      <span
                        aria-hidden="true"
                        className="text-[11px] leading-none opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      >
                        {arrow}
                      </span>
                    </span>
                  );
                  const number = <span className="mono-label text-[var(--ink-tertiary)]">{num}</span>;
                  const cls =
                    'group flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2 transition-colors hover:border-[var(--border-strong)]';
                  return item.isInternal ? (
                    <Link key={`${item.index}-${item.label}`} to={item.href} className={cls}>
                      {label}
                      {number}
                    </Link>
                  ) : (
                    <a
                      key={`${item.index}-${item.label}`}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cls}
                    >
                      {label}
                      {number}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Controls Bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mono-label text-[var(--ink-secondary)]">
            <span className="select-none">
              {`© ${new Date().getFullYear()} ${site.name}`}
            </span>
            <span
              onClick={handleHandClick}
              className="inline-flex items-center text-[var(--ink-secondary)]"
              aria-hidden="true"
            >
              <HandMetal className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              to="/legal-notice"
              className="editorial-link cursor-pointer mono-label text-[var(--footer-link-color,var(--ink-secondary))] hover:text-[var(--footer-link-hover,var(--ink-primary))]"
            >
              Legal Notice
            </Link>
            <Link
              to="/privacy-policy"
              className="editorial-link cursor-pointer mono-label text-[var(--footer-link-color,var(--ink-secondary))] hover:text-[var(--footer-link-hover,var(--ink-primary))]"
            >
              Privacy Policy
            </Link>

            <button
              type="button"
              onClick={() => setA11yOpen(true)}
              aria-label="Accessibility"
              title="Accessibility"
              className="inline-flex cursor-pointer items-center transition-opacity hover:opacity-70"
            >
              <img
                src="/images/accessibility.png"
                alt=""
                className="a11y-icon h-3.5 w-3.5"
              />
            </button>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none relative left-1/2 mt-16 w-screen -translate-x-1/2 select-none">
          <svg viewBox="0 0 343 57" className="block w-full" role="presentation">
            <defs>
              <linearGradient id="mohit-name-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="57">
                <stop offset="0%" className="mohit-fade-top" stopColor="var(--ink-primary)" stopOpacity="0.16" />
                <stop offset="100%" stopColor="var(--ink-primary)" stopOpacity="0.04" />
              </linearGradient>
            </defs>
            <path d="M217.056 31.1035C226.464 22.0798 237.791 17.1836 250.079 17.1836C268.43 17.1836 278.267 28.187 275.772 45.6387L281.469 19.1035H311.497L313.705 8.54395L337.609 2.78418L334.153 19.1035H343V35.3281H330.697L327.241 51.4561C326.772 53.6689 326.761 55.4361 327.242 56.7998H303.894C304.072 54.6382 304.43 52.3134 304.97 49.8242L308.042 35.3281H300.67L296.097 56.7998H250.801L251.327 54.3359C254.111 40.8 250.847 35.4239 237.983 35.4238C224.543 35.4238 215.615 41.3757 212.543 52.2236L211.56 56.7998H164.692C167.526 54.7436 169.432 52.0796 170.104 48.96C171.928 40.128 165.304 34.464 153.496 34.4639C141.784 34.4639 132.856 39.3596 131.224 46.9434C130.35 50.9639 131.246 54.3277 133.597 56.7998H86.9043L88.4639 49.5361C90.6718 39.4562 88.3681 35.6163 79.1523 35.6162C68.9763 35.6162 62.7358 39.9358 61.0078 48.3838L59.2168 56.7998H36.3818L37.9678 49.5361C40.0798 39.4561 37.7756 35.6162 28.5596 35.6162C18.6719 35.6163 12.4317 39.7438 10.5117 47.8076L8.60645 56.7998H0V19.1035H16.6562L14.7363 28.1279C22.7043 20.544 30.864 17.1836 39.792 17.1836C51.024 17.1836 58.6085 23.1359 61.1045 32.5439C70.4164 21.7921 79.9199 17.1837 90.3838 17.1836C103.098 17.1836 111.146 24.7855 112.346 36.5986C119.21 24.5806 134.692 17.1836 154.264 17.1836C176.019 17.1836 190.015 25.7413 192.462 39.6016L200.928 0H223.68L217.056 31.1035ZM305.277 13.248H282.621L285.405 0H308.062L305.277 13.248Z" fill="url(#mohit-name-fade)" />
          </svg>
        </div>
      </div>
    </footer>
  );
}
