import { lazy, Suspense, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { CmsProvider, useCmsContent } from './hooks/useCmsContent';
import { PortfolioProvider, usePortfolioState } from './hooks/usePortfolioState';
import { SECRET_DASHBOARD_PATH } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
// Inspect + accessibility drawer load on first open only (keeps ~35KB of
// source out of the landing bundle; G shortcut lives in the provider).
const InspectOverlay = lazy(() =>
  import('./components/InspectOverlay').then((m) => ({ default: m.InspectOverlay })),
);
const AccessibilityDrawer = lazy(() =>
  import('./components/AccessibilityDrawer').then((m) => ({ default: m.AccessibilityDrawer })),
);
import { Toast } from './components/Toast';
// Three.js background loads as its own lazy chunk so the landing bundle
// does not carry the 3D engine up front.
const ThreeBackground = lazy(() =>
  import('./components/ThreeBackground').then((m) => ({ default: m.ThreeBackground })),
);
import { IntroLoader } from './components/IntroLoader';
import { HomePage } from './pages/HomePage';
// Route-split: everything except the landing page loads on demand, so the
// first load ships a much smaller bundle (the Vault dashboard, with Firebase
// is the heaviest chunk and only loads at /vault-369).
const WorkPage = lazy(() => import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })));
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage').then((m) => ({ default: m.CaseStudyPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const LawsOfUxPage = lazy(() => import('./pages/LawsOfUxPage').then((m) => ({ default: m.LawsOfUxPage })));
const AtomicDesignPage = lazy(() =>
  import('./pages/AtomicDesignPage').then((m) => ({ default: m.AtomicDesignPage })),
);
const LegalNoticePage = lazy(() =>
  import('./pages/LegalNoticePage').then((m) => ({ default: m.LegalNoticePage })),
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })),
);
const OwnerDashboardPage = lazy(() =>
  import('./pages/OwnerDashboardPage').then((m) => ({ default: m.OwnerDashboardPage })),
);
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="mono-label text-[var(--ink-tertiary)]">Loading…</p>
    </div>
  );
}



function AppShell() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { scrollToTarget, inspectMode, a11yOpen } = usePortfolioState();
  const { site } = useCmsContent();
  // First paint / refresh: no route blur-fade replay (that + hero replay
  // felt like the page refreshed twice). Route transitions still run on
  // actual navigation. Mark visited after child effects have read it.
  const firstMount = useRef(true);
  const isFirstMount = firstMount.current;
  useEffect(() => {
    firstMount.current = false;
    sessionStorage.setItem('mp-visited', '1');
  }, []);

  // Dynamic Google Analytics injection
  useEffect(() => {
    const gaId = site.gaTrackingId?.trim();
    if (!gaId) return;

    let scriptTag = document.getElementById('ga-gtag') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'ga-gtag';
      scriptTag.async = true;
      scriptTag.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(scriptTag);

      const win = window as any;
      win.dataLayer = win.dataLayer || [];
      function gtag(...args: any[]) {
        win.dataLayer.push(args);
      }
      win.gtag = gtag;
      gtag('js', new Date());
      gtag('config', gaId, { send_page_view: false });
    }

    const win = window as any;
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'page_view', {
        page_title: document.title,
        page_location: window.location.href,
        page_path: pathname,
      });
    }
  }, [site.gaTrackingId, pathname]);

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        scrollToTarget(hash, -64);
      }, 80);
      return () => window.clearTimeout(timer);
    }
    // Lenis-aware: a bare window.scrollTo(0, 0) is overridden by Lenis on
    // the next frame, so a scrolled-down homepage could land mid-page on
    // /laws-of-ux or /atomic-design. scrollToTarget goes through Lenis.
    scrollToTarget(0);
  }, [pathname, hash, scrollToTarget]);

  // Warm the route chunks once the browser is idle, so first navigation
  // to a page doesn't flash the "Loading…" fallback. The Vault dashboard
  // chunk is deliberately NOT preloaded — it's the heaviest and only
  // loads at /vault-369.
  useEffect(() => {
    const preload = () => {
      void import('./pages/WorkPage');
      void import('./pages/CaseStudyPage');
      void import('./pages/AboutPage');
      void import('./pages/LawsOfUxPage');
      void import('./pages/AtomicDesignPage');
      void import('./pages/LegalNoticePage');
      void import('./pages/PrivacyPolicyPage');
    };
    // requestIdleCallback isn't in every browser; fall back to a timer.
    const ric = (
      window as Window & { requestIdleCallback?: typeof requestIdleCallback }
    ).requestIdleCallback;
    if (typeof ric === 'function') {
      const id = ric(preload, { timeout: 2500 });
      return () => {
        const cic = (
          window as Window & { cancelIdleCallback?: typeof cancelIdleCallback }
        ).cancelIdleCallback;
        cic?.(id);
      };
    }
    const t = window.setTimeout(preload, 1500);
    return () => window.clearTimeout(t);
  }, []);

  // Stealth keyboard shortcut (Shift + Alt + M) for secret owner dashboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.shiftKey || !e.altKey) return;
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
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        navigate(SECRET_DASHBOARD_PATH);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const isDashboard = pathname === SECRET_DASHBOARD_PATH;

  return (
    <div className="editorial-canvas flex min-h-screen flex-col">
      {!isDashboard && (
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
      )}
      {!isDashboard && <IntroLoader />}
      {!isDashboard && <Header />}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <motion.div
          key={pathname}
          initial={isFirstMount ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/work/:slug" element={<CaseStudyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/laws-of-ux" element={<LawsOfUxPage />} />
            <Route path="/atomic-design" element={<AtomicDesignPage />} />
            <Route path="/legal-notice" element={<LegalNoticePage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path={SECRET_DASHBOARD_PATH} element={<OwnerDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        </motion.div>
      </main>
      {!isDashboard && <Footer />}
      <Suspense fallback={null}>
        {inspectMode && <InspectOverlay />}
        {a11yOpen && <AccessibilityDrawer />}
      </Suspense>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <CmsProvider>
          <PortfolioProvider>
            <AppShell />
          </PortfolioProvider>
        </CmsProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
