import { useCallback, useEffect, useRef, useState } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AMBIENT_AUDIO_URL } from '../data/site';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export type ThemeMode = 'light' | 'dark';
export type WorkViewMode = 'grid' | 'list';
export type TextScaleMode = 'normal' | 'large' | 'xlarge';

export interface AccessibilityState {
  textScale: TextScaleMode;
  highContrast: boolean;
  underlineLinks: boolean;
  reducedMotion: boolean;
}

const DEFAULT_A11Y: AccessibilityState = {
  textScale: 'normal',
  highContrast: false,
  underlineLinks: false,
  reducedMotion: false,
};

const SOUND_STORAGE_KEY = 'mp-sound';
const TARGET_AUDIO_VOLUME = 0.22;

let activeLocomotive: LocomotiveScroll | null = null;

export function scrollToAnchor(targetId: string, reducedMotion = false): boolean {
  if (typeof window === 'undefined') return false;
  const el = document.getElementById(targetId);
  if (!el) return false;

  if (activeLocomotive && !reducedMotion) {
    activeLocomotive.scrollTo(el, { offset: -72, duration: 1.05 });
  } else {
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
  return true;
}

export function scrollToPageTop(instant = true): void {
  if (typeof window === 'undefined') return;
  if (activeLocomotive) {
    activeLocomotive.scrollTo(0, { immediate: instant });
  }
  window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
}

export function refreshSmoothScroll(): void {
  if (typeof window === 'undefined') return;
  activeLocomotive?.resize();
  ScrollTrigger.refresh();
}

export function safeGetStorage(key: string, storage: 'local' | 'session' = 'local'): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const store = storage === 'local' ? window.localStorage : window.sessionStorage;
    return store.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(key: string, value: string, storage: 'local' | 'session' = 'local'): void {
  if (typeof window === 'undefined') return;
  try {
    const store = storage === 'local' ? window.localStorage : window.sessionStorage;
    store.setItem(key, value);
  } catch {
    // Storage unavailable
  }
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const osReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const classReduced = document.documentElement.classList.contains('wcag-reduced-motion');
    return osReduced || classReduced;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const sync = () => {
      const osReduced = mq ? mq.matches : false;
      const classReduced = document.documentElement.classList.contains('wcag-reduced-motion');
      setReduced(osReduced || classReduced);
    };

    mq?.addEventListener('change', sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      mq?.removeEventListener('change', sync);
      observer.disconnect();
    };
  }, []);

  return reduced;
}

export function useAccessibility() {
  const [prefs, setPrefs] = useState<AccessibilityState>(() => {
    const raw = safeGetStorage('mp-wcag', 'local');
    if (!raw) return DEFAULT_A11Y;
    try {
      const parsed = JSON.parse(raw) as Partial<AccessibilityState>;
      return {
        textScale:
          parsed.textScale === 'large' || parsed.textScale === 'xlarge'
            ? parsed.textScale
            : 'normal',
        highContrast: Boolean(parsed.highContrast),
        underlineLinks: Boolean(parsed.underlineLinks),
        reducedMotion: Boolean(parsed.reducedMotion),
      };
    } catch {
      return DEFAULT_A11Y;
    }
  });

  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-text-scale', prefs.textScale);
    root.classList.toggle('wcag-high-contrast', prefs.highContrast);
    root.classList.toggle('wcag-underline-links', prefs.underlineLinks);
    root.classList.toggle('wcag-reduced-motion', prefs.reducedMotion);
    safeSetStorage('mp-wcag', JSON.stringify(prefs), 'local');
  }, [prefs]);

  const updatePref = useCallback(
    <K extends keyof AccessibilityState>(key: K, value: AccessibilityState[K], label: string) => {
      setPrefs((prev) => ({ ...prev, [key]: value }));
      setAnnouncement(label);
    },
    []
  );

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULT_A11Y);
    setAnnouncement('Accessibility preferences reset to default.');
  }, []);

  return { prefs, updatePref, resetPrefs, announcement };
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeGetStorage('mp-theme', 'local');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', theme);
    root.style.backgroundColor = isDark ? '#0A0A0A' : '#ECECEC';
    root.style.colorScheme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0A0A0A' : '#ECECEC');
    }
    safeSetStorage('mp-theme', theme, 'local');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}

export function useLayoutPreferences() {
  const [viewMode, setViewMode] = useState<WorkViewMode>(() => {
    const saved = safeGetStorage('mp-work-view', 'local');
    return saved === 'list' ? 'list' : 'grid';
  });

  const [showGuides, setShowGuides] = useState<boolean>(() => {
    return safeGetStorage('mp-grid-guides', 'local') === 'true';
  });

  useEffect(() => {
    safeSetStorage('mp-work-view', viewMode, 'local');
  }, [viewMode]);

  useEffect(() => {
    safeSetStorage('mp-grid-guides', String(showGuides), 'local');
  }, [showGuides]);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'));
  }, []);

  const toggleGuides = useCallback(() => {
    setShowGuides((prev) => !prev);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key.toLowerCase() === 'g') {
        setShowGuides((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { viewMode, setViewMode, toggleViewMode, showGuides, toggleGuides };
}

/**
 * Single smooth-scroll engine: Locomotive Scroll v5 synchronized with GSAP ScrollTrigger.
 */
export function useSmoothScroll(disabled: boolean) {
  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      activeLocomotive = null;
      return;
    }

    let cancelled = false;
    let locomotive: LocomotiveScroll | null = null;
    let registeredTicker: (() => void) | null = null;

    const rafId = requestAnimationFrame(() => {
      if (cancelled) return;
      locomotive = new LocomotiveScroll({
        lenisOptions: {
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          touchMultiplier: 1.25,
        },
        enableTouchSpeed: false,
        scrollCallback: () => {
          ScrollTrigger.update();
        },
        initCustomTicker: (render) => {
          registeredTicker = render;
          gsap.ticker.add(render);
          gsap.ticker.lagSmoothing(0);
        },
        destroyCustomTicker: (render) => {
          gsap.ticker.remove(render);
          if (registeredTicker === render) {
            registeredTicker = null;
          }
        },
      });
      activeLocomotive = locomotive;
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (locomotive) {
        locomotive.destroy();
        if (activeLocomotive === locomotive) {
          activeLocomotive = null;
        }
      }
      if (registeredTicker) {
        gsap.ticker.remove(registeredTicker);
      }
    };
  }, [disabled]);
}

/**
 * Lightweight real-time visitor presence WebSocket tracker.
 * Connects to /ws/presence and reports route navigation cleanly (skips /analytics).
 */
export function usePresenceTracker(pathname: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const pathRef = useRef(pathname);
  const visitedRef = useRef(false);

  pathRef.current = pathname;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname.startsWith('/analytics')) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
        visitedRef.current = false;
      }
      return;
    }

    let cancelled = false;
    let reconnectTimer: number | null = null;
    let heartbeatTimer: number | null = null;

    const sendPayload = (payload: Record<string, string>) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      }
    };

    const connect = () => {
      if (cancelled || pathRef.current.startsWith('/analytics')) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/presence`;
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.addEventListener('open', () => {
          visitedRef.current = true;
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
          sendPayload({
            type: 'visit',
            path: pathRef.current,
            title: document.title,
            referrer: document.referrer || '',
            timezone: tz,
            screen: `${window.innerWidth}x${window.innerHeight}`,
          });

          heartbeatTimer = window.setInterval(() => {
            sendPayload({ type: 'heartbeat', path: pathRef.current });
          }, 25000);
        });

        ws.addEventListener('close', () => {
          if (heartbeatTimer) window.clearInterval(heartbeatTimer);
          wsRef.current = null;
          visitedRef.current = false;
          if (!cancelled && !pathRef.current.startsWith('/analytics')) {
            reconnectTimer = window.setTimeout(connect, 4500);
          }
        });

        ws.addEventListener('error', () => {
          ws.close();
        });
      } catch {
        // Ignore websocket failure
      }
    };

    if (!wsRef.current) {
      connect();
    }

    return () => {
      cancelled = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (heartbeatTimer) window.clearInterval(heartbeatTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
        visitedRef.current = false;
      }
    };
  }, [pathname.startsWith('/analytics')]);

  useEffect(() => {
    if (pathname.startsWith('/analytics')) return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && visitedRef.current) {
      const id = window.setTimeout(() => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'navigate',
              path: pathname,
              title: document.title,
            })
          );
        }
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [pathname]);
}

// ============================================================================
// Single Global Ambient Audio Engine
// - On by default at low volume (~0.22) with smooth fade-in
// - First-gesture fallback if autoplay blocked by browser policy
// - Reflects real playback state accurately
// - Manual off persists in localStorage ('mp-sound' = 'off') until toggled on
// - Pauses cleanly when tab hidden, resumes only if it was playing
// ============================================================================
let singletonAudio: HTMLAudioElement | null = null;
let singletonFadeRaf: number | null = null;
let singletonPlaying = false;
let singletonLoading = false;
let singletonGeneration = 0;
let singletonPausedByVisibility = false;
let singletonInitialized = false;
let singletonGestureAttached = false;
const audioSubscribers = new Set<() => void>();

function notifyAudioSubscribers() {
  audioSubscribers.forEach((cb) => cb());
}

function getOrCreateAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!singletonAudio) {
    const audio = new Audio(AMBIENT_AUDIO_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    audio.addEventListener('playing', () => {
      if (safeGetStorage(SOUND_STORAGE_KEY, 'local') === 'off') {
        audio.pause();
        singletonPlaying = false;
        singletonLoading = false;
        notifyAudioSubscribers();
        return;
      }
      singletonPlaying = true;
      singletonLoading = false;
      detachFirstGestureStart();
      notifyAudioSubscribers();
    });

    audio.addEventListener('pause', () => {
      singletonPlaying = false;
      singletonLoading = false;
      notifyAudioSubscribers();
    });

    audio.addEventListener('ended', () => {
      singletonPlaying = false;
      notifyAudioSubscribers();
    });

    singletonAudio = audio;
  }
  return singletonAudio;
}

function fadeSingletonAudio(targetVol: number, durationMs: number, onComplete?: () => void) {
  const audio = singletonAudio;
  if (!audio) return;
  if (singletonFadeRaf) cancelAnimationFrame(singletonFadeRaf);

  const startVol = audio.volume;
  const startTime = performance.now();

  const tick = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * progress));
    if (progress < 1) {
      singletonFadeRaf = requestAnimationFrame(tick);
    } else {
      singletonFadeRaf = null;
      onComplete?.();
    }
  };

  singletonFadeRaf = requestAnimationFrame(tick);
}

async function startAmbientPlayback(): Promise<boolean> {
  if (safeGetStorage(SOUND_STORAGE_KEY, 'local') === 'off') {
    singletonLoading = false;
    singletonPlaying = false;
    notifyAudioSubscribers();
    return false;
  }

  const audio = getOrCreateAudio();
  if (!audio) return false;

  if (!audio.paused) {
    singletonPlaying = true;
    singletonLoading = false;
    detachFirstGestureStart();
    notifyAudioSubscribers();
    return true;
  }

  const gen = ++singletonGeneration;
  singletonLoading = true;
  notifyAudioSubscribers();

  try {
    audio.volume = 0;
    await audio.play();
    if (gen !== singletonGeneration || safeGetStorage(SOUND_STORAGE_KEY, 'local') === 'off') {
      if (singletonFadeRaf) {
        cancelAnimationFrame(singletonFadeRaf);
        singletonFadeRaf = null;
      }
      audio.volume = 0;
      audio.pause();
      singletonPlaying = false;
      singletonLoading = false;
      notifyAudioSubscribers();
      return false;
    }
    singletonPlaying = true;
    singletonLoading = false;
    singletonPausedByVisibility = false;
    detachFirstGestureStart();
    fadeSingletonAudio(TARGET_AUDIO_VOLUME, 850);
    notifyAudioSubscribers();
    return true;
  } catch {
    if (gen === singletonGeneration) {
      singletonPlaying = false;
      singletonLoading = false;
      notifyAudioSubscribers();
    }
    return false;
  }
}

function stopAmbientPlayback(saveManualOff: boolean) {
  singletonGeneration += 1;
  if (saveManualOff) {
    safeSetStorage(SOUND_STORAGE_KEY, 'off', 'local');
    detachFirstGestureStart();
  }
  singletonPausedByVisibility = false;
  singletonLoading = false;
  singletonPlaying = false;
  const audio = singletonAudio;
  if (audio) {
    if (!audio.paused) {
      fadeSingletonAudio(0, 320, () => {
        audio.pause();
      });
    } else {
      if (singletonFadeRaf) {
        cancelAnimationFrame(singletonFadeRaf);
        singletonFadeRaf = null;
      }
      audio.volume = 0;
      audio.pause();
    }
  }
  notifyAudioSubscribers();
}

function detachFirstGestureStart() {
  if (!singletonGestureAttached || typeof window === 'undefined') return;
  singletonGestureAttached = false;
  window.removeEventListener('pointerdown', handleFirstGesture, true);
  window.removeEventListener('pointerup', handleFirstGesture, true);
  window.removeEventListener('keydown', handleFirstGesture, true);
  window.removeEventListener('touchstart', handleFirstGesture, true);
  window.removeEventListener('touchend', handleFirstGesture, true);
  window.removeEventListener('click', handleFirstGesture, true);
}

function handleFirstGesture(event: Event) {
  // If user clicked the sound toggle button itself, let toggleAudio handle it directly
  const target = event.target;
  if (target instanceof Element && target.closest('[data-sound-toggle="true"]')) {
    return;
  }
  if (safeGetStorage(SOUND_STORAGE_KEY, 'local') === 'off') {
    detachFirstGestureStart();
    return;
  }
  if (typeof document !== 'undefined' && document.hidden) return;
  if (singletonPlaying || singletonLoading) return;

  void startAmbientPlayback().then((started) => {
    if (started || safeGetStorage(SOUND_STORAGE_KEY, 'local') === 'off') {
      detachFirstGestureStart();
    }
  });
}

function attachFirstGestureStart() {
  if (singletonGestureAttached || typeof window === 'undefined') return;
  singletonGestureAttached = true;
  window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
  window.addEventListener('pointerup', handleFirstGesture, { capture: true, passive: true });
  window.addEventListener('keydown', handleFirstGesture, { capture: true, passive: true });
  window.addEventListener('touchstart', handleFirstGesture, { capture: true, passive: true });
  window.addEventListener('touchend', handleFirstGesture, { capture: true, passive: true });
  window.addEventListener('click', handleFirstGesture, { capture: true, passive: true });
}

export function useAmbientAudio() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setTick((t) => t + 1);
    audioSubscribers.add(sync);

    if (!singletonInitialized && typeof window !== 'undefined') {
      singletonInitialized = true;

      if (safeGetStorage(SOUND_STORAGE_KEY, 'local') === null) {
        safeSetStorage(SOUND_STORAGE_KEY, 'on', 'local');
      }

      const onVisibilityChange = () => {
        const audio = singletonAudio;
        if (!audio) return;
        if (document.hidden) {
          if (!audio.paused) {
            singletonPausedByVisibility = true;
            fadeSingletonAudio(0, 220, () => {
              audio.pause();
            });
          }
        } else if (
          singletonPausedByVisibility &&
          safeGetStorage(SOUND_STORAGE_KEY, 'local') !== 'off'
        ) {
          singletonPausedByVisibility = false;
          void startAmbientPlayback();
        }
      };

      document.addEventListener('visibilitychange', onVisibilityChange);

      // Default is ON unless manually turned off by the user previously.
      // Always attempt immediate playback on load/refresh; if browser autoplay
      // policy blocks unmuted playback before interaction, keep gesture unlock armed.
      if (safeGetStorage(SOUND_STORAGE_KEY, 'local') !== 'off') {
        attachFirstGestureStart();
        void startAmbientPlayback().then((started) => {
          if (started) {
            detachFirstGestureStart();
          }
        });
      }
    }

    return () => {
      audioSubscribers.delete(sync);
    };
  }, []);

  const toggleAudio = useCallback(async () => {
    detachFirstGestureStart();
    if (singletonPlaying || singletonLoading) {
      stopAmbientPlayback(true);
      return;
    }

    safeSetStorage(SOUND_STORAGE_KEY, 'on', 'local');
    await startAmbientPlayback();
  }, []);

  return {
    isPlaying: singletonPlaying,
    isLoading: singletonLoading,
    toggleAudio,
  };
}
