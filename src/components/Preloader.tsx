import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../data/site';
import { safeGetStorage, safeSetStorage, ThemeMode, useReducedMotion } from '../hooks/usePreferences';

const PRELOADER_SESSION_KEY = 'mp-preloader-done';
const MIN_DURATION_MS = 700;
const MAX_DURATION_MS = 2500;
const EXIT_DURATION_MS = 500;
const HERO_OVERLAP_MS = 200;

interface PreloaderProps {
  theme: ThemeMode;
  onHeroRevealStart: () => void;
}

export function Preloader({ theme, onHeroRevealStart }: PreloaderProps) {
  const reducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (safeGetStorage(PRELOADER_SESSION_KEY, 'session') === '1') return false;
    const osReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const classReduced = document.documentElement.classList.contains('wcag-reduced-motion');
    return !(osReduced || classReduced);
  });

  const [exiting, setExiting] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const revealFiredRef = useRef(false);

  // Immediately release hero reveal if skipped or reduced motion
  useEffect(() => {
    if (!mounted && !revealFiredRef.current) {
      revealFiredRef.current = true;
      onHeroRevealStart();
    }
  }, [mounted, onHeroRevealStart]);

  useEffect(() => {
    if (!mounted || reducedMotion) {
      if (!revealFiredRef.current) {
        revealFiredRef.current = true;
        onHeroRevealStart();
      }
      setMounted(false);
      return;
    }

    let cancelled = false;
    const startTime = performance.now();
    let realTargetPct = 0;
    let currentPct = 0;
    let assetsReady = false;
    let exitTriggered = false;
    let rafId = 0;
    let maxTimer = 0;
    let overlapTimer = 0;
    let unmountTimer = 0;

    // Collect genuine critical assets: Instrument Sans fonts + eager/priority first-viewport images
    const criticalImages = new Set<HTMLImageElement>(
      Array.from(document.querySelectorAll<HTMLImageElement>('img[loading="eager"], img[fetchpriority="high"]'))
    );

    // Ensure at least the header logo and hero/portrait preload are tracked if present
    const totalAssets = 1 + criticalImages.size; // 1 = Instrument Sans document.fonts
    let loadedAssets = 0;

    const recomputeProgress = () => {
      if (cancelled) return;
      realTargetPct = Math.min(100, Math.round((loadedAssets / totalAssets) * 100));
      if (loadedAssets >= totalAssets) {
        realTargetPct = 100;
        assetsReady = true;
      }
    };

    // 1. Real font loading progress (Instrument Sans weights + document.fonts.ready)
    const fontCheckPromise = (async () => {
      try {
        if (document.fonts && typeof document.fonts.load === 'function') {
          await Promise.allSettled([
            document.fonts.load('400 16px "Instrument Sans"'),
            document.fonts.load('500 16px "Instrument Sans"'),
            document.fonts.load('600 16px "Instrument Sans"'),
            document.fonts.ready,
          ]);
        }
      } catch {
        // Ignore font check failures so preloader never hangs
      } finally {
        loadedAssets += 1;
        recomputeProgress();
      }
    })();

    void fontCheckPromise;

    // 2. Real first-viewport image loading progress
    const cleanupImageListeners: Array<() => void> = [];
    criticalImages.forEach((img) => {
      if (img.complete) {
        loadedAssets += 1;
      } else {
        let settled = false;
        const markSettled = () => {
          if (settled) return;
          settled = true;
          loadedAssets += 1;
          recomputeProgress();
        };
        img.addEventListener('load', markSettled, { once: true });
        img.addEventListener('error', markSettled, { once: true });
        cleanupImageListeners.push(() => {
          img.removeEventListener('load', markSettled);
          img.removeEventListener('error', markSettled);
        });
      }
    });

    recomputeProgress();

    const triggerExit = () => {
      if (exitTriggered || cancelled) return;
      exitTriggered = true;
      realTargetPct = 100;
      setDisplayPct(100);
      setExiting(true);

      // Overlap hero reveal with the last 200ms of the 500ms preloader exit
      overlapTimer = window.setTimeout(() => {
        if (!cancelled && !revealFiredRef.current) {
          revealFiredRef.current = true;
          onHeroRevealStart();
        }
      }, EXIT_DURATION_MS - HERO_OVERLAP_MS);

      unmountTimer = window.setTimeout(() => {
        if (cancelled) return;
        safeSetStorage(PRELOADER_SESSION_KEY, '1', 'session');
        setMounted(false);
      }, EXIT_DURATION_MS);
    };

    // Hard 2500ms cap
    maxTimer = window.setTimeout(() => {
      assetsReady = true;
      realTargetPct = 100;
      triggerExit();
    }, MAX_DURATION_MS);

    const tick = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;

      // Smoothly interpolate toward realTargetPct — NEVER ahead of realTargetPct
      const diff = realTargetPct - currentPct;
      if (Math.abs(diff) <= 0.35) {
        currentPct = realTargetPct;
      } else {
        currentPct += diff * 0.18;
      }
      const rounded = Math.min(realTargetPct, Math.round(currentPct));
      setDisplayPct(rounded);

      if (assetsReady && elapsed >= MIN_DURATION_MS && rounded >= 100) {
        triggerExit();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(maxTimer);
      window.clearTimeout(overlapTimer);
      window.clearTimeout(unmountTimer);
      cleanupImageListeners.forEach((fn) => fn());
    };
  }, [mounted, onHeroRevealStart, reducedMotion]);

  if (!mounted) return null;

  const isDark = theme === 'dark';

  return (
    <div
      aria-live="polite"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[120] bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-between p-6 sm:p-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
        exiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2.5">
          <img
            src={isDark ? SITE_CONFIG.logos.light : SITE_CONFIG.logos.dark}
            alt="Mohit Panchal"
            width={22}
            height={22}
            className="w-[22px] h-[22px] object-contain"
          />
          <span className="text-[13px] font-medium tracking-[-0.015em]">Mohit Panchal</span>
        </div>
        <span className="mono-label text-[var(--ink-tertiary)]">Portfolio</span>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4">
          <span className="mono-label text-[var(--ink-secondary)]">Loading experience</span>
          <span className="font-mono-tabular text-[clamp(2.25rem,6vw,4.5rem)] font-medium tracking-[-0.03em] leading-none">
            {String(displayPct).padStart(2, '0')}%
          </span>
        </div>

        <div className="h-[1px] w-full bg-[var(--border-hairline)] overflow-hidden">
          <div
            className="h-full w-full bg-[var(--ink-primary)] origin-left transition-transform duration-150 ease-out will-change-transform"
            style={{ transform: `scaleX(${displayPct / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
