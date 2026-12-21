import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Menu, Moon, Sun, X } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { useIstClock, usePortfolioState } from '../hooks/usePortfolioState';
import { AmbientSound } from './AmbientSound';

type NavKey =
  | 'start'
  | 'work'
  | 'about'
  | 'stack'
  | 'laws'
  | 'atomic'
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
  const { appearance, site, projects } = useCmsContent();
  const localTime = useIstClock();
  const [megaIdx, setMegaIdx] = useState(0);
  const {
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
  ];

  // Light-only site: always the dark-ink logo (shown on the light canvas).
  const logoSrc = appearance.logoDark;

  const handleLogoInteraction = () => {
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
        <div className="site-shell relative flex h-20 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={handleLogoInteraction}
            className="relative inline-flex items-center gap-2.5 text-[var(--ink-primary)] transition-opacity hover:opacity-75 after:absolute after:-inset-2.5 after:content-['']"
            aria-label={`${site.name} — Home`}
          >
            {appearance.showLogo && (
              <img
                src={logoSrc}
                alt={site.name}
                width={24}
                height={24}
                className="site-logo h-6 w-6 shrink-0 object-contain"
              />
            )}
            {/* Hidden on mobile per request: only logo mark appears in mobile header */}
            {site.showSiteName && (
              <span className="hidden font-display text-[15px] font-medium tracking-[-0.02em] md:inline">
                {site.name}
              </span>
            )}
          </Link>

          <nav aria-label="Primary navigation" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 md:flex">
            {desktopNavItems.map((item) => {
              const isActive = activeSection === item.key;
              const btn = (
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
              if (item.key !== 'work') return btn;
              return (
                <span key={item.key} className="group/mega relative">
                  {btn}
                  <span className="invisible fixed left-1/2 top-[60px] z-50 block w-[min(760px,calc(100vw-2rem))] -translate-x-1/2 pt-4 translate-y-1 opacity-0 transition-[opacity,transform,visibility] duration-200 ease-out group-hover/mega:visible group-hover/mega:translate-y-0 group-hover/mega:opacity-100 group-focus-within/mega:visible group-focus-within/mega:opacity-100">
                    <span className="grid translate-y-2 grid-cols-[1.1fr_1fr] gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[0_32px_80px_rgba(0,0,0,0.16)] transition-transform duration-300 group-hover/mega:translate-y-0 group-focus-within/mega:translate-y-0">
                      <span className="block overflow-hidden rounded-xl bg-[var(--bg-surface)]">
                        <img
                          src={projects[megaIdx]?.image}
                          alt={projects[megaIdx]?.alt ?? ''}
                          width={800}
                          height={600}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <span className="block p-4">
                          <span className="block font-display text-lg font-medium text-[var(--ink-primary)]">
                            {projects[megaIdx]?.title}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {projects[megaIdx]?.summary}
                          </span>
                        </span>
                      </span>
                      <span className="block py-1">
                        <span className="mono-label mb-2 block text-[var(--ink-tertiary)]">Selected work</span>
                        {projects.slice(0, 8).map((p, i) => (
                          <Link
                            key={p.id}
                            to={p.href ?? '/work'}
                            onMouseEnter={() => setMegaIdx(i)}
                            className={`flex items-baseline justify-between gap-3 border-b border-[var(--border-hairline)] py-2.5 text-left transition-[padding,color] duration-150 ${megaIdx === i ? 'pl-2 text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'}`}
                          >
                            <span className="text-sm font-medium">{p.title}</span>
                            <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">{p.year}</span>
                          </Link>
                        ))}
                        <Link to="/work" className="mono-label mt-4 inline-block text-[var(--ink-primary)]">
                          View all work →
                        </Link>
                      </span>
                    </span>
                  </span>
                </span>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 sm:gap-5">
            <span className="mono-label hidden font-mono-tabular text-[12px] text-[var(--ink-secondary)] xl:inline">
              India · {localTime}
            </span>
            {/* Inspect mode switch — shown on mobile too, same plain
                text + toggle style as desktop */}
            <button
              type="button"
              role="switch"
              aria-checked={inspectMode}
              onClick={toggleInspectMode}
              title="Toggle Inspect mode (Shortcut: G)"
              data-inspect-toggle="true"
              className={`relative inline-flex cursor-pointer items-center gap-2 bg-transparent mono-label transition-colors after:absolute after:-inset-y-3 after:-inset-x-1.5 after:content-[''] ${
                inspectMode
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>Inspect mode</span>
              <span
                className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors ${
                  inspectMode
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)]'
                    : 'border-[var(--border-strong)] bg-transparent'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`block h-3.5 w-3.5 rounded-full transition-transform ${
                    inspectMode
                      ? 'translate-x-[18px] bg-[var(--bg-canvas)]'
                      : 'translate-x-0.5 bg-[var(--ink-primary)]'
                  }`}
                />
              </span>
            </button>

            <ThemeSwitch />

            <AmbientSound />

            {/* Reference-style beveled mobile menu toggle button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className={`rounded-arrow relative inline-flex h-10 w-11 cursor-pointer after:absolute after:-inset-1 after:content-[''] items-center justify-center bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-all md:hidden ${
                mobileOpen ? 'ring-2 ring-[var(--focus-ring)]' : 'border border-[var(--border-hairline)]'
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Compact floating card mobile menu */}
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
            className="rounded-card ml-auto w-full max-w-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-2xl"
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
          </div>
        </div>
      )}
    </>
  );
}

/* Geist black theme switch — light is the default, choice is remembered. */
function ThemeSwitch() {
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  );
  const toggle = () => {
    const next = !dark;
    setDark(next);
    const root = document.documentElement;
    if (next) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    root.style.colorScheme = next ? 'dark' : 'light';
    root.style.backgroundColor = next ? '#000000' : '';
    try {
      localStorage.setItem('mp-theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next ? '#000000' : '#ffffff');
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
      title={dark ? 'Switch to light theme' : 'Switch to black theme'}
      aria-label={dark ? 'Switch to light theme' : 'Switch to black theme'}
      className="relative inline-flex cursor-pointer items-center justify-center bg-transparent text-[var(--ink-secondary)] transition-colors after:absolute after:-inset-3.5 after:content-[''] hover:text-[var(--ink-primary)]"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
