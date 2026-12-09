import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { siteConfig } from '../data/site';

export type ThemeMode = 'light' | 'dark';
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
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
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

function readInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('mp-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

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
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [inspectMode, setInspectState] = useState<boolean>(readInitialInspect);
  const [wcag, setWcagState] = useState<WcagPrefs>(readInitialWcag);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [viewMode, setViewModeState] = useState<WorkViewMode>(readInitialViewMode);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem('mp-theme', next);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('mp-theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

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

  // Sync theme to documentElement
  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', theme);
    root.style.backgroundColor = '';
    root.style.colorScheme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0D0E11' : '#D2D5D9');
    }
  }, [theme]);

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

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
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
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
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
      if (wcag.reducedMotion || !lenisRef.current) {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else if (typeof target === 'string') {
          const el = document.querySelector(target);
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: 'auto' });
          }
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top, behavior: 'auto' });
        }
        return;
      }

      lenisRef.current.scrollTo(target, { offset });
    },
    [wcag.reducedMotion]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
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
      theme,
      toggleTheme,
      setTheme,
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

export function useIstClock() {
  const [timeStr, setTimeStr] = useState(() => formatIstTime());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatIstTime());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeStr;
}

function formatIstTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: siteConfig.coordinates.timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toTimeString().slice(0, 8);
  }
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

export function usePresence(pathname: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  useEffect(() => {
    if (pathname.startsWith('/analytics')) {
      return;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/presence`;
    let socket: WebSocket | null = null;
    let heartbeatTimer: number | null = null;
    let closed = false;

    try {
      socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.addEventListener('open', () => {
        if (closed || !socket || socket.readyState !== WebSocket.OPEN) return;
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        socket.send(
          JSON.stringify({
            type: 'visit',
            path: pathRef.current,
            title: document.title,
            referrer: document.referrer || '',
            timezone,
            screen: `${window.innerWidth}x${window.innerHeight}`,
          })
        );
        heartbeatTimer = window.setInterval(() => {
          if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: 'heartbeat', path: pathRef.current }));
          }
        }, 25000);
      });
    } catch {
      // silent fail when previewing statically
    }

    return () => {
      closed = true;
      if (heartbeatTimer) window.clearInterval(heartbeatTimer);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
      wsRef.current = null;
    };
    // Open once per non-analytics session
  }, []);

  useEffect(() => {
    if (pathname.startsWith('/analytics')) return;
    const socket = wsRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: 'navigate',
          path: pathname,
          title: document.title,
        })
      );
    }
  }, [pathname]);
}
