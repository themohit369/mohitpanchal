import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { siteConfig } from '../data/site';
import { gsap, ScrollTrigger } from '../lib/motion';

export type TextScale = 'default' | 'large' | 'xlarge';
export type WorkViewMode = 'grid' | 'list';

export interface WcagPrefs {
  textScale: TextScale;
  highContrast: boolean;
  underlineLinks: boolean;
  reducedMotion: boolean;
}

const DEFAULT_WCAG: WcagPrefs = {
  textScale: 'default',
  highContrast: false,
  underlineLinks: false,
  reducedMotion: false,
};

interface PortfolioContextValue {
  inspectMode: boolean;
  toggleInspectMode: () => void;
  setInspectMode: (next: boolean) => void;
  wcag: WcagPrefs;
  setWcag: (patch: Partial<WcagPrefs>) => void;
  resetWcag: () => void;
  toggleMotion: () => void;
  a11yOpen: boolean;
  setA11yOpen: (open: boolean) => void;
  viewMode: WorkViewMode;
  setViewMode: (mode: WorkViewMode) => void;
  scrollToTarget: (target: string | number | HTMLElement, offset?: number) => void;
  setScrollLocked: (locked: boolean) => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  copyText: (text: string, feedback?: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function readInitialInspect(): boolean {
  try {
    return localStorage.getItem('mp-inspect-mode') === 'true';
  } catch {
    return false;
  }
}

function readInitialWcag(): WcagPrefs {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const raw = localStorage.getItem('mp-wcag');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WcagPrefs>;
      return {
        textScale:
          parsed.textScale === 'large' || parsed.textScale === 'xlarge'
            ? parsed.textScale
            : 'default',
        highContrast: Boolean(parsed.highContrast),
        underlineLinks: Boolean(parsed.underlineLinks),
        reducedMotion:
          typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : prefersReduced,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_WCAG, reducedMotion: prefersReduced };
}

function readInitialViewMode(): WorkViewMode {
  try {
    const saved = localStorage.getItem('mp-work-view');
    if (saved === 'grid' || saved === 'list') return saved;
  } catch {
    // ignore
  }
  return 'list';
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [inspectMode, setInspectState] = useState<boolean>(readInitialInspect);
  const [wcag, setWcagState] = useState<WcagPrefs>(readInitialWcag);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [viewMode, setViewModeState] = useState<WorkViewMode>(readInitialViewMode);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const setInspectMode = useCallback((next: boolean) => {
    setInspectState(next);
    try {
      localStorage.setItem('mp-inspect-mode', String(next));
    } catch {
      // ignore
    }
  }, []);

  const toggleInspectMode = useCallback(() => {
    setInspectState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mp-inspect-mode', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setWcag = useCallback((patch: Partial<WcagPrefs>) => {
    setWcagState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('mp-wcag', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetWcag = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = { ...DEFAULT_WCAG, reducedMotion: prefersReduced };
    setWcagState(next);
    try {
      localStorage.removeItem('mp-wcag');
    } catch {
      // ignore
    }
  }, []);

  const toggleMotion = useCallback(() => {
    setWcagState((prev) => {
      const next = { ...prev, reducedMotion: !prev.reducedMotion };
      try {
        localStorage.setItem('mp-wcag', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setViewMode = useCallback((mode: WorkViewMode) => {
    setViewModeState(mode);
    try {
      localStorage.setItem('mp-work-view', mode);
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  const copyText = useCallback(
    async (text: string, feedback = 'Copied') => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.left = '-9999px';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        showToast(feedback);
      } catch {
        showToast('Unable to copy');
      }
    },
    [showToast]
  );

  // Sync inspectMode class
  useEffect(() => {
    document.documentElement.classList.toggle('is-inspect', inspectMode);
  }, [inspectMode]);

  // Sync WCAG classes & attributes
  useEffect(() => {
    const root = document.documentElement;
    if (wcag.textScale === 'default') {
      root.removeAttribute('data-text-scale');
    } else {
      root.setAttribute('data-text-scale', wcag.textScale);
    }
    root.classList.toggle('wcag-high-contrast', wcag.highContrast);
    root.classList.toggle('wcag-underline-links', wcag.underlineLinks);
    root.classList.toggle('wcag-reduced-motion', wcag.reducedMotion);
  }, [wcag]);

  // Keyboard shortcut 'G' for Inspect mode (matches reference)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        toggleInspectMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleInspectMode]);

  // Lenis inertial smooth scrolling (disabled when motion is off)
  useEffect(() => {
    if (wcag.reducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // GSAP + Lenis integration: Lenis scroll updates ScrollTrigger, and
    // GSAP's ticker drives Lenis so reveals stay in sync with smooth scroll.
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [wcag.reducedMotion]);

  // Freeze background & Lenis wheel scrolling whenever a modal/lightbox is open
  useEffect(() => {
    const isLocked = scrollLocked || a11yOpen;
    if (isLocked) {
      lenisRef.current?.stop();
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      // overflow:hidden on html/body breaks position:sticky — the header
      // unsticks and jumps back to the document top (invisible when a menu
      // or modal opens mid-page). overflow:clip blocks scrolling without
      // creating a scroll container, so the sticky header stays put.
      const lockValue = CSS.supports('overflow', 'clip') ? 'clip' : 'hidden';
      document.documentElement.style.overflow = lockValue;
      document.body.style.overflow = lockValue;
      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
        lenisRef.current?.start();
      };
    }
    lenisRef.current?.start();
  }, [scrollLocked, a11yOpen]);

  const scrollToTarget = useCallback(
    (target: string | number | HTMLElement, offset = 0) => {
      const scrollNative = () => {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else {
          const el = typeof target === 'string' ? document.querySelector(target) : target;
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: 'auto' });
          }
        }
      };
      if (wcag.reducedMotion || !lenisRef.current) {
        scrollNative();
        return;
      }

      // Lenis silently drops scrollTo while stopped/locked (e.g. the mobile
      // menu just closed and the scroll lock hasn't released yet), and a
      // native jump fired while overflow:hidden is still set gets dropped
      // too — so a fixed delay is just a guess. Instead, wait (via rAF)
      // until Lenis is actually running again, then scroll through Lenis.
      // If it never restarts (shouldn't happen), fall back to a native jump.
      if (lenisRef.current.isStopped || lenisRef.current.isLocked) {
        const startedAt = performance.now();
        const tick = () => {
          const lenis = lenisRef.current;
          if (!lenis) {
            scrollNative();
            return;
          }
          if (!lenis.isStopped && !lenis.isLocked) {
            lenis.scrollTo(target, { offset });
            return;
          }
          if (performance.now() - startedAt > 500) {
            scrollNative();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        return;
      }

      lenisRef.current.scrollTo(target, { offset });
    },
    [wcag.reducedMotion]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      inspectMode,
      toggleInspectMode,
      setInspectMode,
      wcag,
      setWcag,
      resetWcag,
      toggleMotion,
      a11yOpen,
      setA11yOpen,
      viewMode,
      setViewMode,
      scrollToTarget,
      setScrollLocked,
      toastMessage,
      showToast,
      copyText,
    }),
    [
      inspectMode,
      toggleInspectMode,
      setInspectMode,
      wcag,
      setWcag,
      resetWcag,
      toggleMotion,
      a11yOpen,
      viewMode,
      setViewMode,
      scrollToTarget,
      toastMessage,
      showToast,
      copyText,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioState() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolioState must be used inside PortfolioProvider');
  }
  return ctx;
}

export function useIstClock(timezone?: string) {
  const [timeStr, setTimeStr] = useState(() => formatIstTime(timezone));

  useEffect(() => {
    setTimeStr(formatIstTime(timezone));
    const id = window.setInterval(() => {
      setTimeStr(formatIstTime(timezone));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timezone]);

  return timeStr;
}

function formatTimeInZone(timezone: string): string | null {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return null;
  }
}

// Live clock for the timezone stored in the CMS site section. An invalid
// timezone falls back to the code default, then to local time.
function formatIstTime(timezone?: string): string {
  return (
    formatTimeInZone(timezone || siteConfig.coordinates.timezone) ??
    formatTimeInZone(siteConfig.coordinates.timezone) ??
    new Date().toTimeString().slice(0, 8)
  );
}

export interface SeoParams {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robots?: string;
  structuredData?: Record<string, unknown>[];
}

export function useSeoHead({
  title,
  description,
  path,
  ogTitle,
  ogDescription,
  ogImage = siteConfig.ogImage,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1',
  structuredData,
}: SeoParams) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalUrl = `${siteConfig.siteUrl}${path === '/' ? '/' : path}`;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="robots"]', 'name', 'robots', robots);
    setMeta('meta[property="og:title"]', 'property', 'og:title', ogTitle || title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', ogDescription || description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', ogTitle || title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', ogDescription || description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    document.querySelectorAll('script[data-seo-dynamic="true"]').forEach((n) => n.remove());
    if (structuredData && structuredData.length > 0) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-dynamic', 'true');
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': structuredData,
      });
      document.head.appendChild(script);
    }
  }, [title, description, path, ogTitle, ogDescription, ogImage, robots, structuredData]);
}
