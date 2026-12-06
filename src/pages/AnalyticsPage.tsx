import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, LogOut, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { GoogleAnalyticsPanel } from '../components/GoogleAnalyticsPanel';

interface LiveVisitor {
  sessionId: string;
  visitorLabel: string;
  currentPath: string;
  pageTitle: string;
  enteredAt: number;
  pageEnteredAt: number;
  lastActivityAt: number;
  referrer: string;
  deviceType: string;
  browser: string;
  os: string;
  timezone: string;
  screen: string;
  pageViewsInSession: number;
  visitedPaths: string[];
  durationSec: number;
  pageDurationSec: number;
}

interface CompletedVisit {
  sessionId: string;
  visitorLabel: string;
  entryPath: string;
  lastPath: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  pageViews: number;
  deviceType: string;
  browser: string;
  timezone: string;
  referrer: string;
}

interface AnalyticsSnapshot {
  serverTime: number;
  activeCount: number;
  activeVisitors: LiveVisitor[];
  summary: {
    totalSessions: number;
    totalPageviews: number;
    avgDurationSec: number;
    topPages: Array<{ route: string; views: number }>;
    topReferrers: Array<{ source: string; count: number }>;
    devices: Array<{ name: string; count: number }>;
    timezones: Array<{ zone: string; count: number }>;
    recentVisits: CompletedVisit[];
  };
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function formatClockTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '—';
  }
}

export function AnalyticsPage() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState<boolean>(true);
  const [usesEnvSecret, setUsesEnvSecret] = useState<boolean>(false);

  // Auth token kept strictly in React memory (never localStorage or sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const wsRef = useRef<WebSocket | null>(null);

  // Check whether password is already configured on server
  useEffect(() => {
    let active = true;
    fetch('/api/analytics/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean; usesEnvSecret?: boolean }) => {
        if (!active) return;
        setConfigured(Boolean(data.configured));
        setUsesEnvSecret(Boolean(data.usesEnvSecret));
        setStatusLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Could not connect to analytics server.');
        setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch initial REST snapshot
  const fetchSnapshot = useCallback(async (authToken: string) => {
    try {
      const res = await fetch('/api/analytics/summary', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setSnapshot(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as AnalyticsSnapshot;
      setSnapshot(data);
    } catch {
      // keep existing snapshot
    }
  }, []);

  // Subscribe to real-time admin WebSocket stream once authenticated
  useEffect(() => {
    if (!token) return;
    fetchSnapshot(token);

    let cancelled = false;
    let reconnectTimer: number | null = null;

    const connectAdmin = () => {
      if (cancelled) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/admin`);
      wsRef.current = ws;

      ws.addEventListener('open', () => {
        // Authenticate via first frame (never put token in URL)
        ws.send(JSON.stringify({ type: 'auth', token }));
      });

      ws.addEventListener('message', (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            data?: AnalyticsSnapshot;
          };
          if (msg.type === 'snapshot' && msg.data) {
            setWsConnected(true);
            setSnapshot(msg.data);
          }
        } catch {
          // ignore malformed frame
        }
      });

      ws.addEventListener('close', (ev) => {
        setWsConnected(false);
        wsRef.current = null;
        if (ev.code === 4003) {
          setToken(null);
          setSnapshot(null);
          return;
        }
        if (!cancelled) {
          reconnectTimer = window.setTimeout(connectAdmin, 3000);
        }
      });

      ws.addEventListener('error', () => {
        ws.close();
      });
    };

    connectAdmin();

    // 1-second local timer so live visitor dwell times tick smoothly
    const tickInterval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(tickInterval);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [token, fetchSnapshot]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.trim().length < 8) {
      setAuthError('Choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/analytics/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not save password.');
        setSubmitting(false);
        return;
      }
      setConfigured(true);
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error while saving password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password.trim()) {
      setAuthError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/analytics/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect password.');
        setSubmitting(false);
        return;
      }
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/analytics/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { data?: AnalyticsSnapshot };
        if (data.data) setSnapshot(data.data);
        setConfirmReset(false);
        setStatusMessage('Historical analytics cleared.');
        window.setTimeout(() => setStatusMessage(''), 3500);
      }
    } catch {
      setStatusMessage('Could not reset history.');
    }
  };

  const handleSignOut = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setToken(null);
    setSnapshot(null);
    setWsConnected(false);
  };

  const maxPageViews = snapshot?.summary.topPages[0]?.views || 1;

  return (
    <>
      <SeoHead
        title="Live Visitor Analytics — Mohit Panchal"
        description="Private real-time visitor presence and analytics dashboard."
        canonicalPath="/analytics"
        noIndex
      />

      <div className="site-shell pt-10 sm:pt-14 pb-16">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>

          {token && (
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {wsConnected && (
                    <span className="avail-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--available-green)]" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      wsConnected ? 'bg-[var(--available-green)]' : 'bg-[var(--ink-tertiary)]'
                    }`}
                  />
                </span>
                <span>{wsConnected ? 'Live stream active' : 'Reconnecting'}</span>
              </span>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>

        {/* LOCK SCREEN / FIRST-RUN SETUP */}
        {!token ? (
          <section className="site-grid py-12 sm:py-20">
            <div className="col-span-4 sm:col-span-6 sm:col-start-2 lg:col-span-5 lg:col-start-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 sm:p-10">
              <div className="flex items-center gap-3 text-xs text-[var(--accent-ink)] mb-4">
                {configured ? (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{configured ? 'Protected owner console' : 'First-run owner setup'}</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[var(--ink-primary)]">
                {configured ? 'Live visitor analytics' : 'Create owner password'}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {statusLoading
                  ? 'Checking server status…'
                  : configured
                    ? 'Enter your owner password to view live visitors, active pages, session timers, and site analytics.'
                    : 'Set an owner password to lock your live visitor & analytics dashboard. You can also override it anytime via the ANALYTICS_PASSWORD secret.'}
              </p>

              {!statusLoading && (
                <form
                  onSubmit={configured ? handleLoginSubmit : handleSetupSubmit}
                  className="mt-7 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="analytics-password"
                      className="block text-xs text-[var(--ink-secondary)] mb-1.5"
                    >
                      {configured ? 'Password' : 'New owner password (min 8 characters)'}
                    </label>
                    <input
                      id="analytics-password"
                      type="password"
                      autoComplete={configured ? 'current-password' : 'new-password'}
                      required
                      minLength={configured ? 1 : 8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  {!configured && (
                    <div>
                      <label
                        htmlFor="analytics-password-confirm"
                        className="block text-xs text-[var(--ink-secondary)] mb-1.5"
                      >
                        Confirm password
                      </label>
                      <input
                        id="analytics-password-confirm"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  )}

                  {authError && (
                    <p role="alert" className="text-xs text-red-600">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors"
                  >
                    {submitting
                      ? 'Verifying…'
                      : configured
                        ? 'Unlock dashboard'
                        : 'Save password & unlock'}
                  </button>
                </form>
              )}

              {configured && !usesEnvSecret && (
                <p className="mt-5 text-[11px] text-[var(--ink-tertiary)] leading-relaxed">
                  Tip: Set <span className="font-mono-tabular">ANALYTICS_PASSWORD</span> in your
                  environment secrets before deploying to override the local hashed password.
                </p>
              )}
            </div>
          </section>
        ) : (
          /* AUTHENTICATED LIVE VISITOR & ANALYTICS DASHBOARD */
          <div className="space-y-12">
            {/* Header Row */}
            <header className="pb-8 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-2">
                  Real-time telemetry · Owner console
                </p>
                <h1 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium tracking-[-0.035em] leading-[1.03] text-[var(--ink-primary)]">
                  Live visitors &amp; analytics
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => fetchSnapshot(token)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset history</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 border border-[var(--border-strong)] px-3 py-1.5">
                    <span className="text-[var(--ink-primary)]">Clear stats?</span>
                    <button
                      type="button"
                      onClick={handleResetHistory}
                      className="font-medium text-red-600 hover:underline"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </header>

            {statusMessage && (
              <p role="status" className="text-xs text-[var(--accent)]">
                {statusMessage}
              </p>
            )}

            {/* 4-COLUMN KPI STRIP */}
            <section aria-label="Key site metrics" className="site-grid gap-y-4">
              <div className="col-span-2 sm:col-span-4 lg:col-span-3 p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
                <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] mb-3">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="avail-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--available-green)]" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--available-green)]" />
                  </span>
                  <span>Active right now</span>
                </div>
                <p className="font-mono-tabular text-4xl sm:text-5xl font-medium text-[var(--ink-primary)]">
                  {snapshot?.activeCount ?? 0}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-4 lg:col-span-3 p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
                <p className="text-xs text-[var(--ink-secondary)] mb-3">Total sessions</p>
                <p className="font-mono-tabular text-4xl sm:text-5xl font-medium text-[var(--ink-primary)]">
                  {snapshot?.summary.totalSessions ?? 0}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-4 lg:col-span-3 p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
                <p className="text-xs text-[var(--ink-secondary)] mb-3">Total pageviews</p>
                <p className="font-mono-tabular text-4xl sm:text-5xl font-medium text-[var(--ink-primary)]">
                  {snapshot?.summary.totalPageviews ?? 0}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-4 lg:col-span-3 p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
                <p className="text-xs text-[var(--ink-secondary)] mb-3">Avg. session time</p>
                <p className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[var(--ink-primary)] pt-1">
                  {formatDuration(snapshot?.summary.avgDurationSec ?? 0)}
                </p>
              </div>
            </section>

            {/* LIVE VISITORS NOW TABLE */}
            <section aria-labelledby="live-visitors-heading">
              <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-[var(--border-hairline)]">
                <h2
                  id="live-visitors-heading"
                  className="font-display text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[var(--ink-primary)]"
                >
                  Currently visiting your website
                </h2>
                <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                  Updates live
                </span>
              </div>

              {!snapshot || snapshot.activeVisitors.length === 0 ? (
                <div className="p-8 sm:p-10 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/30 text-sm text-[var(--ink-secondary)]">
                  <p className="text-[var(--ink-primary)] font-medium mb-1">
                    No active public visitors right now.
                  </p>
                  <p>
                    Your own <span className="font-mono-tabular">/analytics</span> session is
                    excluded from tracking. Open your portfolio in another tab or share the link to
                    watch visitors appear here in real time with their current page and live timer.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/60 text-xs text-[var(--ink-tertiary)]">
                        <th className="py-3.5 px-4 font-normal">Visitor</th>
                        <th className="py-3.5 px-4 font-normal">Current page</th>
                        <th className="py-3.5 px-4 font-normal">Time on site</th>
                        <th className="py-3.5 px-4 font-normal">On page</th>
                        <th className="py-3.5 px-4 font-normal">Views</th>
                        <th className="py-3.5 px-4 font-normal">Device &amp; browser</th>
                        <th className="py-3.5 px-4 font-normal">Timezone</th>
                        <th className="py-3.5 px-4 font-normal">Referrer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {snapshot.activeVisitors.map((v) => {
                        const liveTotalSec = Math.max(
                          v.durationSec,
                          Math.floor((nowTick - v.enteredAt) / 1000)
                        );
                        const livePageSec = Math.max(
                          v.pageDurationSec,
                          Math.floor((nowTick - v.pageEnteredAt) / 1000)
                        );
                        return (
                          <tr
                            key={v.sessionId}
                            className="hover:bg-[var(--bg-surface)]/50 transition-colors"
                          >
                            <td className="py-4 px-4 font-medium text-[var(--ink-primary)] whitespace-nowrap">
                              <span className="inline-flex items-center gap-2">
                                <span
                                  className="w-2 h-2 rounded-full bg-[var(--available-green)] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{v.visitorLabel}</span>
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-mono-tabular text-[var(--accent)] font-medium">
                                {v.currentPath}
                              </span>
                              <span className="block text-xs text-[var(--ink-tertiary)] truncate max-w-[240px]">
                                {v.pageTitle}
                              </span>
                            </td>
                            <td className="py-4 px-4 font-mono-tabular text-[var(--ink-primary)] whitespace-nowrap">
                              {formatDuration(liveTotalSec)}
                            </td>
                            <td className="py-4 px-4 font-mono-tabular text-[var(--ink-secondary)] whitespace-nowrap">
                              {formatDuration(livePageSec)}
                            </td>
                            <td className="py-4 px-4 font-mono-tabular text-[var(--ink-secondary)]">
                              {v.pageViewsInSession}
                            </td>
                            <td className="py-4 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                              {v.deviceType} · {v.browser} · {v.os}
                            </td>
                            <td className="py-4 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                              {v.timezone}
                            </td>
                            <td className="py-4 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                              {v.referrer}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* BREAKDOWNS: TOP PAGES, REFERRERS, DEVICES & TIMEZONES */}
            <section className="site-grid gap-y-10">
              {/* Top Pages */}
              <div className="col-span-4 sm:col-span-8 lg:col-span-6 border border-[var(--border-hairline)] p-6 sm:p-7">
                <h2 className="font-display text-lg font-medium text-[var(--ink-primary)] pb-4 mb-5 border-b border-[var(--border-hairline)]">
                  Top visited pages
                </h2>
                {!snapshot || snapshot.summary.topPages.length === 0 ? (
                  <p className="text-sm text-[var(--ink-secondary)]">No pageviews recorded yet.</p>
                ) : (
                  <ul className="space-y-4">
                    {snapshot.summary.topPages.map((p) => {
                      const pct = Math.max(4, Math.round((p.views / maxPageViews) * 100));
                      return (
                        <li key={p.route}>
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="font-mono-tabular text-[var(--ink-primary)]">
                              {p.route}
                            </span>
                            <span className="font-mono-tabular text-[var(--ink-secondary)]">
                              {p.views}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-[var(--bg-surface)] overflow-hidden">
                            <div
                              className="h-full bg-[var(--accent)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Sources, Devices & Regions */}
              <div className="col-span-4 sm:col-span-8 lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="border border-[var(--border-hairline)] p-6">
                  <h2 className="font-display text-lg font-medium text-[var(--ink-primary)] pb-3 mb-4 border-b border-[var(--border-hairline)]">
                    Traffic sources
                  </h2>
                  {!snapshot || snapshot.summary.topReferrers.length === 0 ? (
                    <p className="text-sm text-[var(--ink-secondary)]">No referrers yet.</p>
                  ) : (
                    <ul className="space-y-2.5 text-sm">
                      {snapshot.summary.topReferrers.map((r) => (
                        <li key={r.source} className="flex items-center justify-between gap-2">
                          <span className="text-[var(--ink-primary)] truncate">{r.source}</span>
                          <span className="font-mono-tabular text-[var(--ink-secondary)]">
                            {r.count}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border border-[var(--border-hairline)] p-6 space-y-6">
                  <div>
                    <h2 className="font-display text-lg font-medium text-[var(--ink-primary)] pb-3 mb-4 border-b border-[var(--border-hairline)]">
                      Devices
                    </h2>
                    {!snapshot || snapshot.summary.devices.length === 0 ? (
                      <p className="text-sm text-[var(--ink-secondary)]">No sessions yet.</p>
                    ) : (
                      <ul className="space-y-2 text-sm">
                        {snapshot.summary.devices.map((d) => (
                          <li key={d.name} className="flex items-center justify-between gap-2">
                            <span className="text-[var(--ink-primary)]">{d.name}</span>
                            <span className="font-mono-tabular text-[var(--ink-secondary)]">
                              {d.count}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs text-[var(--ink-tertiary)] pb-2 mb-3 border-b border-[var(--border-hairline)]">
                      Top timezones
                    </h3>
                    {!snapshot || snapshot.summary.timezones.length === 0 ? (
                      <p className="text-xs text-[var(--ink-secondary)]">No timezones yet.</p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {snapshot.summary.timezones.slice(0, 5).map((tz) => (
                          <li key={tz.zone} className="flex items-center justify-between gap-2">
                            <span className="text-[var(--ink-primary)] truncate">{tz.zone}</span>
                            <span className="font-mono-tabular text-[var(--ink-secondary)]">
                              {tz.count}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* GOOGLE ANALYTICS (GA4) REPORTS */}
            <GoogleAnalyticsPanel token={token} />

            {/* RECENT COMPLETED VISITS */}
            <section aria-labelledby="recent-visits-heading">
              <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-[var(--border-hairline)]">
                <h2
                  id="recent-visits-heading"
                  className="font-display text-xl font-medium text-[var(--ink-primary)]"
                >
                  Recent completed visits
                </h2>
                <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)]">
                  Latest 25
                </span>
              </div>

              {!snapshot || snapshot.summary.recentVisits.length === 0 ? (
                <p className="text-sm text-[var(--ink-secondary)]">
                  Completed sessions will appear here once visitors leave the site.
                </p>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/60 text-xs text-[var(--ink-tertiary)]">
                        <th className="py-3 px-4 font-normal">Visitor</th>
                        <th className="py-3 px-4 font-normal">Entry → Exit</th>
                        <th className="py-3 px-4 font-normal">Duration</th>
                        <th className="py-3 px-4 font-normal">Pages</th>
                        <th className="py-3 px-4 font-normal">Device</th>
                        <th className="py-3 px-4 font-normal">Timezone</th>
                        <th className="py-3 px-4 font-normal">Ended</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {snapshot.summary.recentVisits.map((visit) => (
                        <tr key={`${visit.sessionId}-${visit.endedAt}`}>
                          <td className="py-3.5 px-4 font-medium text-[var(--ink-primary)] whitespace-nowrap">
                            {visit.visitorLabel}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-xs text-[var(--ink-secondary)] whitespace-nowrap">
                            {visit.entryPath} → {visit.lastPath}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-[var(--ink-primary)] whitespace-nowrap">
                            {formatDuration(visit.durationSec)}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-[var(--ink-secondary)]">
                            {visit.pageViews}
                          </td>
                          <td className="py-3.5 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                            {visit.deviceType} · {visit.browser}
                          </td>
                          <td className="py-3.5 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                            {visit.timezone}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-xs text-[var(--ink-tertiary)] whitespace-nowrap">
                            {formatClockTime(visit.endedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
