import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { HOME_COPY, SITE_CONFIG } from '../data/site';
import { FadeUp, Magnetic, MarqueeStrip } from './MotionPrimitives';
import { HtmlComment } from './HtmlComment';
import { AccessibilityIcon } from './AccessibilityIcon';

interface FooterProps {
  motionEnabled: boolean;
  onToggleMotion: () => void;
  onOpenA11y: () => void;
}

export function Footer({ motionEnabled, onToggleMotion, onOpenA11y }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(SITE_CONFIG.email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer
      id="contact"
      className="mt-14 sm:mt-32 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      {/* Interactive Marquee Contact CTA */}
      <a
        href={SITE_CONFIG.mailtoCta}
        className="block py-5 sm:py-9 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]/65 text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors duration-200"
      >
        <span className="sr-only">{HOME_COPY.contactMarquee}</span>
        <MarqueeStrip
          text={HOME_COPY.contactMarquee}
          separator="•"
          itemClassName="font-display text-[clamp(1.75rem,4.5vw,4rem)] font-semibold tracking-[-0.04em] leading-[1.12]"
        />
      </a>

      <div className="site-shell pt-12 sm:pt-24 pb-10">
        <div className="site-grid gap-y-10 sm:gap-y-12 pb-12 sm:pb-24 border-b border-[var(--border-hairline)]">
          {/* Location & Direct Contact */}
          <FadeUp className="col-span-4 sm:col-span-8 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
            <div>
              <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-3">/Location</p>
              <address className="not-italic text-[15px] text-[var(--ink-primary)] leading-relaxed">
                {SITE_CONFIG.locationLines[0]}
                <br />
                {SITE_CONFIG.locationLines[1]}
              </address>
            </div>

            <div>
              <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-3">/Contact</p>
              <HtmlComment text="CONFLICT: Footer phone format is '+91 97991 60923' from Portfolio (A); Resume (B) formats it as '(+91) 97991 60923'." />
              <div className="flex flex-col gap-2 text-[15px] text-[var(--ink-primary)]">
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="editorial-link w-fit hover:opacity-75 transition-opacity"
                >
                  {SITE_CONFIG.phoneDisplay}
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="editorial-link w-fit hover:opacity-75 transition-opacity"
                >
                  {SITE_CONFIG.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="mt-1 inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full text-[11px] font-mono-tabular bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--ink-primary)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-[var(--available-green)]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Click to copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </FadeUp>

          {/* Main Call to Action */}
          <FadeUp
            delay={0.08}
            className="col-span-4 sm:col-span-8 lg:col-span-7 flex flex-col lg:items-end lg:text-right justify-between gap-8"
          >
            <h2 className="font-display text-[clamp(2.4rem,5.4vw,5rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-[var(--ink-primary)]">
              {HOME_COPY.contactHeading}
            </h2>

            <div className="flex flex-wrap items-center gap-3.5 lg:justify-end">
              <Magnetic>
                <a
                  href={SITE_CONFIG.mailtoCta}
                  className="inline-flex items-center gap-2.5 h-[50px] px-6 rounded-full text-[15px] font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span>{HOME_COPY.contactCta}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </Magnetic>

              <Magnetic>
                <a
                  href={SITE_CONFIG.contra.href}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  title="Contra.com"
                  className="inline-flex items-center gap-2.5 h-[50px] px-6 rounded-full text-[15px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2.5C12.9 8 16 11.1 21.5 12C16 12.9 12.9 16 12 21.5C11.1 16 8 12.9 2.5 12C8 11.1 11.1 8 12 2.5Z" />
                  </svg>
                  <span>{SITE_CONFIG.contra.label}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </Magnetic>
            </div>
          </FadeUp>
        </div>

        {/* Social Links Row */}
        <div className="py-8 border-b border-[var(--border-hairline)]">
          <HtmlComment text="CONFLICT: Live site footer GitHub link is 'https://github.com/themohit369' while live site JSON-LD sameAs listed 'https://github.com/mohitpanc'. Using footer URL verbatim." />
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-4 gap-x-6">
            {SITE_CONFIG.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-baseline gap-2 text-[15px] text-[var(--ink-primary)] hover:opacity-75 transition-opacity"
                >
                  <span className="editorial-link">{social.label}</span>
                  <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                    ({social.index})
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Copyright & Utility Bar */}
        <div className="pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 text-[13px] text-[var(--ink-secondary)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="flex items-center gap-2">
              <span>{SITE_CONFIG.footerTagline[0]}</span>
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                ·
              </span>
              <span>{SITE_CONFIG.footerTagline[1]}</span>
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--border-strong)]">
              |
            </span>
            <p>
              {SITE_CONFIG.copyrightLines[0]}{' '}
              <span className="text-[var(--ink-tertiary)]">{SITE_CONFIG.copyrightLines[1]}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs">
            <button
              type="button"
              onClick={onToggleMotion}
              aria-pressed={motionEnabled}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>motion: {motionEnabled ? 'on' : 'off'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenA11y}
              className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <AccessibilityIcon className="w-4 h-4" />
              <span>Accessibility</span>
            </button>

            <Link
              to="/analytics"
              className="editorial-link text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
