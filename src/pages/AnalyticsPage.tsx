import React, { useCallback, useEffect, useState } from 'react';
import { Lock, LogOut, RefreshCw, RotateCcw } from 'lucide-react';
import { useSeoHead } from '../hooks/usePortfolioState';
import { RevealLines } from '../components/Reveal';

interface ActiveVisitor {
  sessionId: string;
  visitorLabel: string;
  currentPath: string;
  pageTitle: string;
  durationSec: number;
  pageDurationSec: number;
  enteredAt: number;
  pageEnteredAt: number;
  pageViewsInSession: number;
  deviceType: string;
  browser: string;
  os: string;
  timezone: string;
  referrer: string;
}

interface RecentVisit {
  sessionId: string;
  visitorLabel: string;
  entryPath: string;
  lastPath: string;
  durationSec: number;
  pageViews: number;
  deviceType: string;
  browser: string;
  timezone: string;
  endedAt: number;
}

interface AnalyticsSnapshot {
  activeCount: number;
  activeVisitors: ActiveVisitor[];
  summary: {
    totalSessions: number;
    totalPageviews: number;
    avgDurationSec: number;
    topPages: { path: string; views: number }[];
    topReferrers: { source: string; count: number }[];
    devices: { name: string; count: number }[];
    timezones: { zone: string; count: number }[];
    recentVisits: RecentVisit[];
  };
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

export function AnalyticsPage() {
  useSeoHead({
    title: 'Portfolio Analytics | Mohit Panchal',
    description: 'Live portfolio analytics and real-time visitor telemetry.',
    path: '/analytics',
    robots: 'noindex, nofollow',
  });

  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [token, setToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('mp-analytics-token');
    } catch {
      return null;
    }
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [liveConnected, setLiveConnected] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/status');
      if (res.ok) {
        const json = (await res.json()) as { configured: boolean };
        setConfigured(Boolean(json.configured));
      }
    } catch {
      setError('Unable to reach analytics server.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const fetchSummary = useCallback(async (authToken: string) => {
    try {
      const res = await fetch('/api/analytics/summary', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        setToken(null);
        try {
          sessionStorage.removeItem('mp-analytics-token');
        } catch {
          // ignore
        }
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as AnalyticsSnapshot;
        setSnapshot(data);
      }
    } catch {
      setError('Failed to fetch analytics summary.');
    }
  }, []);

  // Connect live admin WebSocket when authenticated
  useEffect(() => {
    if (!token) return;
    fetchSummary(token);

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/admin`);

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'auth', token }));
    });

    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as { type: string; data?: AnalyticsSnapshot };
        if (msg.type === 'snapshot' && msg.data) {
          setSnapshot(msg.data);
          setLiveConnected(true);
        }
      } catch {
        // ignore
      }
    });

    ws.addEventListener('close', (ev) => {
      setLiveConnected(false);
      if (ev.code === 4003) {
        setToken(null);
        try {
          sessionStorage.removeItem('mp-analytics-token');
        } catch {
          // ignore
        }
      }
    });

    return () => {
      if (ws.readyState === WebSocket.OPEN) ws.close();
    };
  }, [token, fetchSummary]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const endpoint = configured ? '/api/analytics/login' : '/api/analytics/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setError(json.error || 'Authentication failed.');
      } else {
        setToken(json.token);
        setConfigured(true);
        setPassword('');
        try {
          sessionStorage.setItem('mp-analytics-token', json.token);
        } catch {
          // ignore
        }
      }
    } catch {
      setError('Network error while authenticating.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!token) return;
    const res = await fetch('/api/analytics/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = (await res.json()) as { data: AnalyticsSnapshot };
      if (json.data) setSnapshot(json.data);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setSnapshot(null);
    setLiveConnected(false);
    try {
      sessionStorage.removeItem('mp-analytics-token');
    } catch {
      // ignore
    }
  };

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/ Telemetry · Private</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            {token
              ? liveConnected
                ? 'Live stream connected'
                : 'Connected'
              : 'Owner authentication required'}
          </span>
        </div>

        <RevealLines
          as="h1"
          lines={['Analytics.']}
          className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]"
          dataSpec="analytics-heading"
        />

        {statusLoading ? (
          <p className="mt-10 mono-label text-[var(--ink-secondary)]">Checking status...</p>
        ) : !token ? (
          <form
            onSubmit={handleAuthSubmit}
            className="mt-10 max-w-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 mono-label text-[var(--ink-tertiary)]">
              <Lock className="h-3.5 w-3.5" />
              <span>{configured ? 'Sign in to Analytics' : 'Set Owner Passphrase (min 8 chars)'}</span>
            </div>

            <div className="mt-5">
              <label htmlFor="analytics-pass" className="block mono-label text-[var(--ink-secondary)]">
                Passphrase
              </label>
              <input
                id="analytics-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={configured ? 1 : 8}
                className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 font-mono-tabular text-[14px] text-[var(--ink-primary)]"
              />
            </div>

            {error && <p className="mt-3 mono-label text-red-600 dark:text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full cursor-pointer bg-[var(--accent)] px-4 py-3 mono-label text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {submitting ? 'Authenticating...' : configured ? 'Unlock Analytics' : 'Create Passphrase'}
            </button>
          </form>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <p className="mono-label text-[var(--ink-secondary)]">
                Real-time portfolio presence &amp; session summary
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fetchSummary(token)}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label hover:border-[var(--border-strong)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label hover:border-[var(--border-strong)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset stats
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Lock
                </button>
              </div>
            </div>

            {/* Key KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <p className="mono-label text-[var(--ink-tertiary)]">Active Now</p>
                <p className="mt-2 font-display text-4xl font-medium">
                  {snapshot?.activeCount ?? 0}
                </p>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <p className="mono-label text-[var(--ink-tertiary)]">Total Sessions</p>
                <p className="mt-2 font-display text-4xl font-medium">
                  {snapshot?.summary.totalSessions ?? 0}
                </p>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <p className="mono-label text-[var(--ink-tertiary)]">Total Pageviews</p>
                <p className="mt-2 font-display text-4xl font-medium">
                  {snapshot?.summary.totalPageviews ?? 0}
                </p>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <p className="mono-label text-[var(--ink-tertiary)]">Avg Duration</p>
                <p className="mt-2 font-display text-4xl font-medium">
                  {formatDuration(snapshot?.summary.avgDurationSec ?? 0)}
                </p>
              </div>
            </div>

            {/* Live Active Visitors */}
            <section>
              <h2 className="mb-3 font-display text-2xl font-medium">Live Visitors</h2>
              <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                <table className="w-full text-left">
                  <thead className="border-b border-[var(--border-hairline)] mono-label text-[var(--ink-tertiary)]">
                    <tr>
                      <th className="p-3">Visitor</th>
                      <th className="p-3">Current Path</th>
                      <th className="p-3">Views</th>
                      <th className="p-3">Device / Browser</th>
                      <th className="p-3">Timezone</th>
                      <th className="p-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                    {!snapshot?.activeVisitors.length ? (
                      <tr>
                        <td colSpan={6} className="p-4 mono-label text-[var(--ink-tertiary)]">
                          No active external visitors right now.
                        </td>
                      </tr>
                    ) : (
                      snapshot.activeVisitors.map((v) => (
                        <tr key={v.sessionId}>
                          <td className="p-3 font-mono-tabular">{v.visitorLabel}</td>
                          <td className="p-3 font-mono-tabular">{v.currentPath}</td>
                          <td className="p-3 font-mono-tabular">{v.pageViewsInSession}</td>
                          <td className="p-3">
                            {v.deviceType} · {v.browser} ({v.os})
                          </td>
                          <td className="p-3 mono-label">{v.timezone || 'Unknown'}</td>
                          <td className="p-3 font-mono-tabular">{formatDuration(v.durationSec)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <h3 className="mb-3 font-display text-xl font-medium">Top Pages</h3>
                <ul className="space-y-2">
                  {(snapshot?.summary.topPages || []).map((item) => (
                    <li key={item.path} className="flex justify-between mono-label">
                      <span className="truncate">{item.path}</span>
                      <span>{item.views}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <h3 className="mb-3 font-display text-xl font-medium">Referrers</h3>
                <ul className="space-y-2">
                  {(snapshot?.summary.topReferrers || []).map((item) => (
                    <li key={item.source} className="flex justify-between mono-label">
                      <span className="truncate">{item.source}</span>
                      <span>{item.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <h3 className="mb-3 font-display text-xl font-medium">Devices &amp; Timezones</h3>
                <ul className="space-y-2">
                  {(snapshot?.summary.devices || []).map((item) => (
                    <li key={item.name} className="flex justify-between mono-label">
                      <span>{item.name}</span>
                      <span>{item.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
