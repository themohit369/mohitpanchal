import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Columns3, Moon, Sun, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/site';
import { scrollToAnchor, ThemeMode, useReducedMotion } from '../hooks/usePreferences';
import { AccessibilityIcon } from './AccessibilityIcon';

interface HeaderProps {
  theme: ThemeMode;
  toggleTheme: () => void;
  showGuides: boolean;
  toggleGuides: () => void;
  isAudioPlaying: boolean;
  toggleAudio: () => void;
  onOpenA11y: () => void;
  hasActiveA11y: boolean;
}

function useIndiaTime() {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const format = () => {
      try {
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
      } catch {
        return '';
      }
    };
    setTimeStr(format());
    const id = window.setInterval(() => setTimeStr(format()), 30000);
    return () => window.clearInterval(id);
  }, []);

  return timeStr;
}

export function Header({
  theme,
  toggleTheme,
  showGuides,
  toggleGuides,
  isAudioPlaying,
  toggleAudio,
  onOpenA11y,
  hasActiveA11y,
}: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const istTime = useIndiaTime();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  const isDark = theme === 'dark';

  useEffect(() => {
    setMobileOpen(false);
    setIsHidden(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollYRef.current = Math.max(0, window.scrollY);

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      setScrolled(y > 28);

      if (y <= 120 || mobileOpen) {
        setIsHidden(false);
        lastScrollYRef.current = y;
        return;
      }

      if (y > lastScrollYRef.current) {
        // Scrolling down past 120px -> hide smoothly via translateY(-110%)
        setIsHidden(true);
        lastScrollYRef.current = y;
      } else if (lastScrollYRef.current - y > 8) {
        // Slight scroll up (> 8px) -> reappear cleanly
        setIsHidden(false);
        lastScrollYRef.current = y;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    setIsHidden(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileOpen(false);
    if (scrollToAnchor('contact', reducedMotion)) {
      window.history.replaceState(null, '', `${location.pathname}#contact`);
    } else {
      navigate('/#contact');
    }
  };

  const navItems = [
    { label: 'Work', to: '/work', active: location.pathname.startsWith('/work'), isAnchor: false },
    { label: 'About', to: '/about', active: location.pathname === '/about', isAnchor: false },
    { label: 'Contact', to: '/#contact', active: false, isAnchor: true },
  ];

  const headerHidden = isHidden && !mobileOpen;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:px-4 focus:py-2.5 focus:bg-[var(--accent)] focus:text-[var(--accent-fg)] focus:text-sm focus:font-medium focus:rounded-full"
      >
        Skip to main content
      </a>

      {/* SMART STICKY HEADER — Transform-only hide/show & shrink + backdrop blur */}
      <header
        data-hidden={headerHidden ? 'true' : 'false'}
        style={{
          transform: headerHidden ? 'translate3d(0, -110%, 0)' : 'translate3d(0, 0, 0)',
        }}
        className="sticky top-0 z-50 pt-3.5 sm:pt-4 pb-2 pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
      >
        <div className="site-shell">
          <div
            className={`flex items-center justify-between gap-3 origin-top transition-transform duration-300 ease-out will-change-transform ${
              scrolled && !reducedMotion ? 'scale-[0.975]' : 'scale-100'
            }`}
          >
            {/* Brand Capsule (Logo + Name on Mobile & Desktop, + IST Clock on Desktop) */}
            <div
              className={`pointer-events-auto inline-flex items-center gap-3 h-11 px-3.5 rounded-full border border-[var(--glass-border)] shadow-[var(--glass-shadow)] shrink-0 transition-colors duration-200 ${
                scrolled
                  ? 'bg-[var(--glass-surface)] backdrop-blur-xl'
                  : 'bg-[var(--glass-bg)] backdrop-blur-xl'
              }`}
            >
              <Link
                to="/"
                aria-label="Mohit Panchal — Home"
                className="inline-flex items-center gap-2 shrink-0 focus-visible:outline-offset-4"
              >
                <img
                  src={isDark ? SITE_CONFIG.logos.light : SITE_CONFIG.logos.dark}
                  alt="Mohit Panchal"
                  width={24}
                  height={24}
                  className="w-[22px] h-[22px] sm:w-[24px] sm:h-[24px] object-contain"
                />
                <span className="text-[13px] font-medium tracking-[-0.015em] text-[var(--ink-primary)] pr-0.5 whitespace-nowrap">
                  Mohit Panchal
                </span>
              </Link>

              {istTime && (
                <div className="hidden lg:inline-flex items-center gap-1.5 pl-3 border-l border-[var(--border-hairline)] text-[11px] font-mono-tabular text-[var(--ink-tertiary)] pr-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--available-green)]"
                    aria-hidden="true"
                  />
                  <span>{istTime} IST</span>
                </div>
              )}
            </div>

            {/* Right Navigation + Utility Cluster */}
            <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
              {/* Navigation Dock (Desktop) */}
              <nav
                aria-label="Primary navigation"
                className={`hidden md:inline-flex items-center gap-1 p-1 rounded-full border border-[var(--glass-border)] shadow-[var(--glass-shadow)] transition-colors duration-200 ${
                  scrolled
                    ? 'bg-[var(--glass-surface)] backdrop-blur-xl'
                    : 'bg-[var(--glass-bg)] backdrop-blur-xl'
                }`}
              >
                {navItems.map((item) => {
                  const content = (
                    <>
                      {item.active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[var(--accent)] transition-opacity duration-200"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span>{item.label}</span>
                      </span>
                    </>
                  );

                  const cls = `relative h-9 px-4 rounded-full inline-flex items-center text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    item.active
                      ? 'text-[var(--accent-fg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`;

                  return item.isAnchor ? (
                    <a key={item.label} href={item.to} onClick={handleContactClick} className={cls}>
                      {content}
                    </a>
                  ) : (
                    <Link key={item.label} to={item.to} className={cls}>
                      {content}
                    </Link>
                  );
                })}
              </nav>

              {/* Controller Utility Capsule (Dark/Light · Sound · Grid · WCAG) */}
              <div
                className={`hidden sm:inline-flex items-center gap-0.5 p-1 rounded-full border border-[var(--glass-border)] shadow-[var(--glass-shadow)] transition-colors duration-200 ${
                  scrolled
                    ? 'bg-[var(--glass-surface)] backdrop-blur-xl'
                    : 'bg-[var(--glass-bg)] backdrop-blur-xl'
                }`}
              >
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-pressed={isDark}
                  aria-label={
                    isDark ? 'Switch to light studio mode' : 'Switch to low-carbon dark mode'
                  }
                  title={isDark ? 'Light mode' : 'Dark mode (low-carbon OLED)'}
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--glass-hover)] transition-colors"
                >
                  {isDark ? (
                    <Sun className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                  ) : (
                    <Moon className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  data-sound-toggle="true"
                  onClick={toggleAudio}
                  aria-pressed={isAudioPlaying}
                  aria-label={isAudioPlaying ? 'Turn ambient music off' : 'Turn ambient music on'}
                  title={isAudioPlaying ? 'Sound: on' : 'Sound: off'}
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--glass-hover)] transition-colors"
                >
                  {isAudioPlaying ? (
                    <span
                      className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center"
                      aria-hidden="true"
                    >
                      <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-1" />
                      <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-2" />
                      <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-3" />
                    </span>
                  ) : (
                    <VolumeX className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleGuides}
                  aria-pressed={showGuides}
                  aria-keyshortcuts="G"
                  aria-label={showGuides ? 'Hide layout grid guides' : 'Show layout grid guides'}
                  title="Toggle layout guides (G)"
                  className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                    showGuides
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--glass-hover)]'
                  }`}
                >
                  <Columns3 className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenA11y}
                  aria-label="Open WCAG accessibility controls"
                  title="Accessibility (WCAG)"
                  className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                    hasActiveA11y
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--glass-hover)]'
                  }`}
                >
                  <AccessibilityIcon className="w-[18px] h-[18px]" />
                </button>
              </div>

              {/* Mobile Outside Sound Pill (visible immediately on site load) */}
              <button
                type="button"
                data-sound-toggle="true"
                onClick={toggleAudio}
                aria-pressed={isAudioPlaying}
                aria-label={isAudioPlaying ? 'Turn ambient music off' : 'Turn ambient music on'}
                title={isAudioPlaying ? 'Sound: on' : 'Sound: off'}
                className={`sm:hidden w-11 h-11 rounded-full border border-[var(--glass-border)] shadow-[var(--glass-shadow)] inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors ${
                  scrolled
                    ? 'bg-[var(--glass-surface)] backdrop-blur-xl'
                    : 'bg-[var(--glass-bg)] backdrop-blur-xl'
                }`}
              >
                {isAudioPlaying ? (
                  <span
                    className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center"
                    aria-hidden="true"
                  >
                    <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-1" />
                    <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-2" />
                    <span className="w-[2px] h-full bg-[var(--ink-primary)] eq-bar-3" />
                  </span>
                ) : (
                  <VolumeX className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                )}
              </button>

              {/* Minimal Morphing Circular Mobile Trigger (44px touch target) */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="editorial-mobile-menu"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden w-11 h-11 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_6px_20px_rgba(0,0,0,0.18)] inline-flex flex-col items-center justify-center gap-[5px] transition-transform active:scale-95"
              >
                <span
                  aria-hidden="true"
                  className={`block w-4 h-[1.5px] bg-current rounded-full transition-transform duration-200 ease-out ${
                    mobileOpen ? 'translate-y-[3.25px] rotate-45' : ''
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`block w-4 h-[1.5px] bg-current rounded-full transition-all duration-200 ease-out ${
                    mobileOpen ? '-translate-y-[3.25px] -rotate-45' : 'opacity-85'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MINIMAL FLOATING MOBILE MENU (Dual-Theme Aware) */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className={`fixed inset-0 z-[80] md:hidden bg-black/25 backdrop-blur-[2px] ${
              reducedMotion ? '' : 'animate-mp-fade'
            }`}
            aria-hidden="true"
          />

          <div
            id="editorial-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className={`fixed inset-x-3 top-[74px] z-[85] md:hidden rounded-2xl bg-[var(--glass-surface)] backdrop-blur-xl border border-[var(--glass-border)] text-[var(--ink-primary)] overflow-hidden ${
              reducedMotion ? '' : 'animate-mp-panel'
            }`}
          >
              <nav aria-label="Mobile menu links" className="px-5 pt-4 pb-2">
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {[
                    { num: '/01', label: 'Home', to: '/', isAnchor: false, isExternal: false },
                    { num: '/02', label: 'Work', to: '/work', isAnchor: false, isExternal: false },
                    { num: '/03', label: 'About', to: '/about', isAnchor: false, isExternal: false },
                    { num: '/04', label: 'Contact', to: '/#contact', isAnchor: true, isExternal: false },
                    {
                      num: '/05',
                      label: 'Resume',
                      to: SITE_CONFIG.resumeHref,
                      isAnchor: false,
                      isExternal: true,
                    },
                  ].map((item) => {
                    const isActive =
                      !item.isAnchor &&
                      !item.isExternal &&
                      (item.to === '/'
                        ? location.pathname === '/'
                        : location.pathname.startsWith(item.to));

                    const inner = (
                      <div className="py-3.5 min-h-[44px] flex items-center justify-between gap-4 group">
                        <div className="flex items-baseline gap-3.5">
                          <span className="mono-label text-[var(--ink-tertiary)]">{item.num}</span>
                          <span
                            className={`font-display text-[22px] tracking-[-0.03em] leading-none ${
                              isActive
                                ? 'font-semibold text-[var(--ink-primary)]'
                                : 'font-medium text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)]"
                            />
                          )}
                          <ArrowUpRight
                            className="w-4 h-4 text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)] transition-colors"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    );

                    return (
                      <li key={item.num}>
                        {item.isExternal ? (
                          <a
                            href={item.to}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setMobileOpen(false)}
                            className="block"
                          >
                            {inner}
                          </a>
                        ) : item.isAnchor ? (
                          <a href={item.to} onClick={handleContactClick} className="block">
                            {inner}
                          </a>
                        ) : (
                          <Link to={item.to} onClick={() => setMobileOpen(false)} className="block">
                            {inner}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="px-5 py-3 bg-[var(--bg-canvas)]/75 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                  Controls
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-pressed={isDark}
                    aria-label={
                      isDark ? 'Switch to light studio mode' : 'Switch to low-carbon dark mode'
                    }
                    title={isDark ? 'Light mode' : 'Dark mode (low-carbon OLED)'}
                    className={`w-10 h-10 rounded-full inline-flex items-center justify-center border transition-colors ${
                      isDark
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {isDark ? (
                      <Sun className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                    ) : (
                      <Moon className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleGuides}
                    aria-pressed={showGuides}
                    aria-label={showGuides ? 'Hide layout grid guides' : 'Show layout grid guides'}
                    title="Toggle layout guides (G)"
                    className={`w-10 h-10 rounded-full inline-flex items-center justify-center border transition-colors ${
                      showGuides
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <Columns3 className="w-[16px] h-[16px]" strokeWidth={1.65} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenA11y();
                    }}
                    aria-label="Open WCAG accessibility controls"
                    title="Accessibility (WCAG)"
                    className={`w-10 h-10 rounded-full inline-flex items-center justify-center border transition-colors ${
                      hasActiveA11y
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <AccessibilityIcon className="w-[18px] h-[18px]" />
                  </button>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3 text-[11px] text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-2">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="avail-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--available-green)]" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--available-green)]" />
                  </span>
                  <span>Available worldwide</span>
                </span>
                <a
                  href={SITE_CONFIG.mailtoCta}
                  className="font-mono-tabular text-[var(--ink-primary)] underline underline-offset-4"
                >
                  {SITE_CONFIG.email}
                </a>
              </div>
            </div>
          </>
        )}
    </>
  );
}
