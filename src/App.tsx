import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { CmsProvider, useCmsContent } from './hooks/useCmsContent';
import { PortfolioProvider, usePortfolioState, usePresence } from './hooks/usePortfolioState';
import { SECRET_DASHBOARD_PATH } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { InspectOverlay } from './components/InspectOverlay';
import { AccessibilityDrawer } from './components/AccessibilityDrawer';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { AboutPage } from './pages/AboutPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { LawsOfUxPage } from './pages/LawsOfUxPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppShell() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { scrollToTarget } = usePortfolioState();
  const { site } = useCmsContent();

  usePresence(pathname);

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
    window.scrollTo(0, 0);
  }, [pathname, hash, scrollToTarget]);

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
      {!isDashboard && <Header />}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/laws-of-ux" element={<LawsOfUxPage />} />
          <Route path={SECRET_DASHBOARD_PATH} element={<OwnerDashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isDashboard && <Footer />}
      <InspectOverlay />
      <AccessibilityDrawer />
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
