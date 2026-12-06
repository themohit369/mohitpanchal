import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import {
  refreshSmoothScroll,
  safeGetStorage,
  scrollToAnchor,
  scrollToPageTop,
  useAccessibility,
  useAmbientAudio,
  useLayoutPreferences,
  usePresenceTracker,
  useReducedMotion,
  useSmoothScroll,
  useTheme,
} from './hooks/usePreferences';
import { GridGuidesOverlay } from './components/GridGuidesOverlay';
import { AccessibilityDrawer } from './components/AccessibilityDrawer';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { HeroRevealProvider } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollManager({ reducedMotion }: { reducedMotion: boolean }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = window.setTimeout(() => {
        scrollToAnchor(targetId, reducedMotion);
        refreshSmoothScroll();
      }, 100);
      return () => window.clearTimeout(timer);
    }

    scrollToPageTop(true);
    const refreshA = window.setTimeout(() => refreshSmoothScroll(), 80);
    const refreshB = window.setTimeout(() => refreshSmoothScroll(), 320);
    return () => {
      window.clearTimeout(refreshA);
      window.clearTimeout(refreshB);
    };
  }, [pathname, hash, reducedMotion]);

  return null;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Sends SPA route changes to Google Analytics. The initial page view is
// counted by the gtag config in index.html, so the first render is skipped.
// The private /analytics page itself is never tracked.
function GoogleAnalyticsTracker() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (pathname.startsWith('/analytics')) return;
    window.gtag?.('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}

export function AppShell() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const { viewMode, setViewMode, showGuides, toggleGuides } = useLayoutPreferences();
  const { isPlaying: isAudioPlaying, toggleAudio } = useAmbientAudio();
  const { prefs: a11yPrefs, updatePref: updateA11yPref, resetPrefs: resetA11y, announcement } =
    useAccessibility();

  const [a11yOpen, setA11yOpen] = useState(false);

  // Hero elements start immediately unless Preloader is mounted on first session visit
  const [heroReady, setHeroReady] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (safeGetStorage('mp-preloader-done', 'session') === '1') return true;
    const osReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const classReduced = document.documentElement.classList.contains('wcag-reduced-motion');
    return Boolean(osReduced || classReduced);
  });

  const handleHeroRevealStart = useCallback(() => {
    setHeroReady(true);
  }, []);

  useSmoothScroll(reducedMotion);
  usePresenceTracker(location.pathname);

  const hasActiveA11y =
    a11yPrefs.textScale !== 'normal' ||
    a11yPrefs.highContrast ||
    a11yPrefs.underlineLinks ||
    a11yPrefs.reducedMotion;

  return (
    <HeroRevealProvider ready={heroReady}>
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
        <Preloader theme={theme} onHeroRevealStart={handleHeroRevealStart} />
        <CustomCursor />
        <GridGuidesOverlay visible={showGuides} />
        <AccessibilityDrawer
          open={a11yOpen}
          onClose={() => setA11yOpen(false)}
          prefs={a11yPrefs}
          updatePref={updateA11yPref}
          resetPrefs={resetA11y}
          announcement={announcement}
        />
        <ScrollManager reducedMotion={reducedMotion} />
        <GoogleAnalyticsTracker />

        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          showGuides={showGuides}
          toggleGuides={toggleGuides}
          isAudioPlaying={isAudioPlaying}
          toggleAudio={toggleAudio}
          onOpenA11y={() => setA11yOpen(true)}
          hasActiveA11y={hasActiveA11y}
        />

        <main id="main-content" className="flex-1">
          <div
            key={location.pathname}
            className={reducedMotion ? undefined : 'animate-mp-route'}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={<HomePage viewMode={viewMode} onChangeViewMode={setViewMode} />}
              />
              <Route
                path="/work"
                element={<WorkPage viewMode={viewMode} onChangeViewMode={setViewMode} />}
              />
              <Route
                path="/work/powerpack-elements"
                element={<CaseStudyPage slug="powerpack-elements" />}
              />
              <Route path="/work/max-addons" element={<CaseStudyPage slug="max-addons" />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </main>

        <Footer
          motionEnabled={!a11yPrefs.reducedMotion}
          onToggleMotion={() =>
            updateA11yPref(
              'reducedMotion',
              !a11yPrefs.reducedMotion,
              !a11yPrefs.reducedMotion ? 'Motion turned off' : 'Motion turned on'
            )
          }
          onOpenA11y={() => setA11yOpen(true)}
        />
      </div>
    </HeroRevealProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
