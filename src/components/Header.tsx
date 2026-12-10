import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Menu, Moon, Sun, X } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { usePortfolioState } from '../hooks/usePortfolioState';
import { AmbientSound } from './AmbientSound';
import { SECRET_DASHBOARD_PATH } from '../lib/firebase';

type NavKey =
  | 'start'
  | 'work'
  | 'about'
  | 'stack'
  | 'laws'
  | 'atomic'
  | 'resume'
  | 'contact'
  | 'custom';

// Map a header link href to its nav key + homepage section (for scroll-spy
// highlight and scroll-to-section). Unknown hrefs get 'custom' so they never
// falsely highlight a built-in section.
function navKeyForHref(href: string): NavKey {
  if (href === '/' || href === '') return 'start';
  if (href.startsWith('/work')) return 'work';
  if (href.startsWith('/about')) return 'about';
  if (href.includes('tech-stack')) return 'stack';
  if (href.startsWith('/laws-of-ux')) return 'laws';
  if (href.startsWith('/atomic-design')) return 'atomic';
  if (href.startsWith('/resume')) return 'resume';
  if (href === '#contact' || href.includes('contact')) return 'contact';
  return 'custom';
}

function sectionIdForHref(href: string, pathname: string): string | undefined {
  if (pathname !== '/') return undefined;
  if (href === '/work') return 'selected-work';
  if (href === '/about') return 'about-teaser';
  if (href.includes('tech-stack')) return 'tech-stack';
  if (href === '#contact') return 'contact';
  return undefined;
}

export function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { appearance, site } = useCmsContent();
  const {
    theme,
    toggleTheme,
    inspectMode,
    toggleInspectMode,
    scrollToTarget,
    setScrollLocked,
  } = usePortfolioState();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<NavKey>('start');
  const [headerHidden, setHeaderHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollYRef = useRef(0);
  const tapTimesRef = useRef<number[]>([]);

  // Transparent at the top (embedded in the hero), hide on scroll down,
  // show again with the glass bg on scroll up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const lastY = lastScrollYRef.current;
      const delta = y - lastY;
      if (delta > 4 && y > 80 && !mobileOpen) {
        setHeaderHidden(true);
      } else if (delta < -4) {
        setHeaderHidden(false);
      }
      lastScrollYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body & Lenis scroll when mobile menu is open
  useEffect(() => {
    if (!mobileOpen) {
      setScrollLocked(false);
      return;
    }
    setScrollLocked(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      setScrollLocked(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen, setScrollLocked]);

  // Scroll-spy for home page sections + subpages
  useEffect(() => {
    const updateActive = () => {
      if (pathname.startsWith('/work')) {
        setActiveSection('work');
        return;
      }
      if (pathname.startsWith('/about')) {
        setActiveSection('about');
        return;
      }
      if (pathname.startsWith('/laws-of-ux')) {
        setActiveSection('laws');
        return;
      }
      if (pathname.startsWith('/atomic-design')) {
        setActiveSection('atomic');
        return;
      }
      if (pathname.startsWith('/resume')) {
        setActiveSection('resume');
        return;
      }
      if (pathname !== '/') {
        setActiveSection('start');
        return;
      }

      const contactEl = document.getElementById('contact');
      const stackEl = document.getElementById('tech-stack');
      const aboutEl = document.getElementById('about-teaser');
      const workEl = document.getElementById('selected-work');
      const vh = window.innerHeight;

      if (contactEl && contactEl.getBoundingClientRect().top < vh * 0.65) {
        setActiveSection('contact');
      } else if (stackEl && stackEl.getBoundingClientRect().top < vh * 0.48) {
        setActiveSection('stack');
      } else if (aboutEl && aboutEl.getBoundingClientRect().top < vh * 0.48) {
        setActiveSection('about');
      } else if (workEl && workEl.getBoundingClientRect().top < vh * 0.5) {
        setActiveSection('work');
      } else {
        setActiveSection('start');
      }
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [pathname]);

  const handleNavClick = (key: NavKey, href: string, sectionId?: string) => {
    setMobileOpen(false);
    // scrollToTarget waits (via rAF) for Lenis to restart after the
    // menu-close scroll lock releases, so no fixed delay is needed here.
    if (key === 'start') {
      if (pathname === '/') {
        scrollToTarget(0, 0);
      } else {
        navigate('/');
      }
      return;
    }
    if (sectionId && pathname === '/') {
      scrollToTarget(`#${sectionId}`, -88);
      return;
    }
    if (sectionId && key === 'contact') {
      scrollToTarget(`#${sectionId}`, -24);
      return;
    }
    navigate(href);
  };

  // Header links are CMS-editable (Vault Tab 09). Falls back to the code
  // defaults when the CMS list is empty.
  const headerLinks = site.headerLinks?.length
    ? site.headerLinks
    : [
        { label: 'Work', href: '/work' },
        { label: 'About', href: '/about' },
        { label: 'Tech Stack', href: '/#tech-stack' },
        { label: 'Laws of UX', href: '/laws-of-ux' },
        { label: 'Atomic Design', href: '/atomic-design' },
        { label: 'Contact', href: '#contact' },
      ];
  const desktopNavItems: { key: Exclude<NavKey, 'start'>; label: string; href: string; sectionId?: string }[] =
    headerLinks.map((l) => ({
      key: (navKeyForHref(l.href) === 'start' ? 'custom' : navKeyForHref(l.href)) as Exclude<NavKey, 'start'>,
      label: l.label,
      href: l.href,
      sectionId: sectionIdForHref(l.href, pathname),
    }));

  const mobileNavItems: { key: NavKey; label: string; href: string; sectionId?: string }[] = [
    { key: 'start', label: 'HOME', href: '/' },
    ...headerLinks.map((l) => ({
      key: navKeyForHref(l.href),
      label: l.label.toUpperCase(),
      href: l.href,
      sectionId: sectionIdForHref(l.href, pathname),
    })),
    ...(headerLinks.some((l) => l.href.startsWith('/resume'))
      ? []
      : [{ key: 'resume' as NavKey, label: 'RESUME', href: '/resume', sectionId: undefined }]),
  ];

  const logoSrc = theme === 'dark' ? appearance.logoLight : appearance.logoDark;

  const handleLogoInteraction = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      e.preventDefault();
      navigate(SECRET_DASHBOARD_PATH);
      return;
    }
    const now = Date.now();
    const recent = [...tapTimesRef.current.filter((t) => now - t < 2200), now];
    tapTimesRef.current = recent;
    if (recent.length >= 5) {
      tapTimesRef.current = [];
      e.preventDefault();
      navigate(SECRET_DASHBOARD_PATH);
      return;
    }
    if (pathname === '/') scrollToTarget(0);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:bg-[var(--accent)] focus:text-[var(--accent-fg)] focus:px-4 focus:py-2 focus:font-mono-tabular focus:text-xs"
      >
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-50 transition-[transform,background-color,border-color,backdrop-filter] duration-300 ${
          headerHidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || mobileOpen
            ? 'border-b border-[var(--border-hairline)] bg-[var(--glass-bg)] backdrop-blur-2xl'
            : 'border-b border-transparent bg-transparent'
        }`}
        data-spec="header-bar"
      >
        <div className="site-shell flex h-20 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={handleLogoInteraction}
            className="inline-flex items-center gap-2.5 text-[var(--ink-primary)] transition-opacity hover:opacity-75"
            aria-label={`${site.name} — Home`}
          >
            <img
              src={logoSrc}
              alt={site.name}
              width={24}
              height={24}
              className="h-6 w-6 shrink-0 object-contain"
            />
            {/* Hidden on mobile per request: only logo mark appears in mobile header */}
            {site.showSiteName && (
              <span className="hidden font-display text-[15px] font-medium tracking-[-0.02em] md:inline">
                {site.name}
              </span>
            )}
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {desktopNavItems.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key, item.href, item.sectionId)}
                  className={`editorial-link mono-label cursor-pointer bg-transparent py-1 transition-colors ${
                    isActive
                      ? 'text-[var(--ink-primary)] font-medium'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <span className="inline-block h-1.5 w-1.5 bg-[var(--ink-primary)]" aria-hidden="true" />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 sm:gap-5">
            {/* Desktop Inspect mode switch (hidden on narrow mobile screens like reference) */}
            <button
              type="button"
              role="switch"
              aria-checked={inspectMode}
              onClick={toggleInspectMode}
              title="Toggle Inspect mode (Shortcut: G)"
              className={`hidden cursor-pointer items-center gap-2 bg-transparent mono-label transition-colors sm:inline-flex ${
                inspectMode
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>Inspect mode</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center border transition-colors ${
                  inspectMode
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)]'
                    : 'border-[var(--border-strong)] bg-transparent'
                }`}
                style={{
                  clipPath:
                    'polygon(4px 0, calc(100% - 3px) 0, 100% 3px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 3px 100%, 0 calc(100% - 3px), 0 4px)',
                }}
                aria-hidden="true"
              >
                <span
                  className={`block h-2.5 w-2.5 transition-transform ${
                    inspectMode
                      ? 'translate-x-4 bg-[var(--bg-canvas)]'
                      : 'translate-x-0.5 bg-[var(--ink-primary)]'
                  }`}
                />
              </span>
            </button>

            <AmbientSound />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="hidden cursor-pointer items-center justify-center text-[var(--ink-primary)] transition-opacity hover:opacity-70 md:inline-flex"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {/* Reference-style beveled mobile menu toggle button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className={`chamfer-arrow inline-flex h-10 w-11 cursor-pointer items-center justify-center bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-all md:hidden ${
                mobileOpen ? 'ring-2 ring-[var(--focus-ring)]' : 'border border-[var(--border-hairline)]'
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Reference-style compact chamfered floating card mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={() => setMobileOpen(false)}
          className="animate-mp-fade fixed inset-0 top-20 z-40 overflow-y-auto bg-black/20 px-4 pt-3 pb-4 backdrop-blur-[2px] md:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="chamfer-card ml-auto w-full max-w-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-2xl"
          >
            <nav aria-label="Mobile navigation links" className="divide-y divide-[var(--border-hairline)]">
              {mobileNavItems.map((item) => {
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.key, item.href, item.sectionId)}
                    className={`flex w-full cursor-pointer items-center justify-between px-6 py-4 text-left font-mono-tabular text-[13px] tracking-[0.14em] uppercase transition-colors hover:bg-[var(--bg-surface-hover)] ${
                      isActive
                        ? 'font-medium text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <ChevronLeft className="h-3.5 w-3.5 text-[var(--ink-primary)]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Settings — theme lives here on mobile */}
            <div className="border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="flex w-full cursor-pointer items-center justify-between px-6 py-4 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
              >
                <span className="flex items-center gap-3 font-mono-tabular text-[13px] tracking-[0.14em] uppercase text-[var(--ink-secondary)]">
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
                  )}
                  {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                </span>
                <span
                  aria-hidden="true"
                  className="relative h-5 w-9 shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
                >
                  <span
                    className={`absolute top-1 h-3 w-3 rounded-full bg-[var(--ink-primary)] transition-all ${
                      theme === 'dark' ? 'right-1' : 'left-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
