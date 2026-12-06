import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

interface GaTotals {
  totalUsers?: string;
  newUsers?: string;
  sessions?: string;
  screenPageViews?: string;
  averageSessionDuration?: string;
  bounceRate?: string;
  engagementRate?: string;
  eventCount?: string;
}

interface GaReport {
  days: number;
  totals: GaTotals;
  daily: Array<{ date: string; sessions: string; totalUsers: string; screenPageViews: string }>;
  pages: Array<{ pagePath: string; screenPageViews: string; totalUsers: string }>;
  channels: Array<{ sessionDefaultChannelGroup: string; sessions: string; totalUsers: string }>;
  countries: Array<{ country: string; totalUsers: string; sessions: string }>;
  devices: Array<{ deviceCategory: string; sessions: string }>;
  browsers: Array<{ browser: string; sessions: string }>;
  events: Array<{ eventName: string; eventCount: string; totalUsers: string }>;
}

interface GaRealtime {
  activeUsers: number;
  countries: Array<{ country: string; activeUsers: string }>;
  pages: Array<{ unifiedScreenName: string; activeUsers: string }>;
}

function formatSeconds(total: number): string {
  if (!Number.isFinite(total) || total <= 0) return '0s';
  const m = Math.floor(total / 60);
  const s = Math.round(total % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function formatPct(ratio: number): string {
  if (!Number.isFinite(ratio)) return '—';
  return `${(ratio * 100).toFixed(1)}%`;
}

function formatGaDate(yyyymmdd: string): string {
  if (!/^\d{8}$/.test(yyyymmdd)) return yyyymmdd;
  const d = new Date(
    Number(yyyymmdd.slice(0, 4)),
    Number(yyyymmdd.slice(4, 6)) - 1,
    Number(yyyymmdd.slice(6, 8)),
  );
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="col-span-2 sm:col-span-4 lg:col-span-2 p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
      <p className="text-xs text-[var(--ink-secondary)] mb-3">{label}</p>
      <p className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[var(--ink-primary)]">
        {value}
      </p>
      {sub && <p className="mt-2 text-[11px] text-[var(--ink-tertiary)]">{sub}</p>}
    </div>
  );
}

function ReportTable({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: [string, string];
  rows: Array<[string, string]>;
}) {
  return (
    <div>
      <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] pb-3 mb-4 border-b border-[var(--border-hairline)]">
        {title}
      </h3>
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--ink-secondary)]">No data for this period yet.</p>
      ) : (
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="text-xs text-[var(--ink-tertiary)]">
              <th className="py-2 pr-4 font-normal">{columns[0]}</th>
              <th className="py-2 font-normal text-right">{columns[1]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {rows.map(([a, b]) => (
              <tr key={a}>
                <td className="py-2.5 pr-4 text-[var(--ink-primary)] break-all">{a}</td>
                <td className="py-2.5 font-mono-tabular text-[var(--ink-secondary)] text-right whitespace-nowrap">
                  {b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function GoogleAnalyticsPanel({ token }: { token: string }) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [days, setDays] = useState(28);
  const [report, setReport] = useState<GaReport | null>(null);
  const [realtime, setRealtime] = useState<GaRealtime | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}` }),
    [token],
  );

  const loadReport = useCallback(
    async (rangeDays: number) => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/ga/report?days=${rangeDays}`, {
          headers: authHeaders(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Could not load Google Analytics data.');
        setReport(data as GaReport);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load Google Analytics data.');
      } finally {
        setLoading(false);
      }
    },
    [authHeaders],
  );

  const loadRealtime = useCallback(async () => {
    try {
      const res = await fetch('/api/ga/realtime', { headers: authHeaders() });
      if (!res.ok) return;
      setRealtime((await res.json()) as GaRealtime);
    } catch {
      // Realtime is best-effort; the main report errors surface separately.
    }
  }, [authHeaders]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/ga/status', { headers: authHeaders() });
        const data = await res.json();
        if (cancelled) return;
        setConfigured(Boolean(data?.configured));
        if (data?.configured) {
          void loadReport(28);
          void loadRealtime();
        }
      } catch {
        if (!cancelled) setConfigured(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authHeaders, loadReport, loadRealtime]);

  useEffect(() => {
    if (!configured) return;
    const id = window.setInterval(() => void loadRealtime(), 30000);
    return () => window.clearInterval(id);
  }, [configured, loadRealtime]);

  const changeRange = (next: number) => {
    setDays(next);
    void loadReport(next);
  };

  const maxDailySessions = report
    ? Math.max(1, ...report.daily.map((d) => Number(d.sessions || 0)))
    : 1;

  return (
    <section aria-labelledby="ga-heading" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <h2
            id="ga-heading"
            className="font-display text-xl font-medium text-[var(--ink-primary)]"
          >
            Google Analytics
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-tertiary)]">
            Property “Mohit Portfolio” · data from your Google Analytics account
          </p>
        </div>

        {configured && (
          <div className="flex items-center gap-2 text-xs">
            {[7, 28, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => changeRange(d)}
                className={`px-3 py-1.5 border transition-colors ${
                  days === d
                    ? 'border-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                {d} days
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                void loadReport(days);
                void loadRealtime();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        )}
      </div>

      {configured === null && (
        <p className="text-sm text-[var(--ink-secondary)]">Checking Google Analytics connection…</p>
      )}

      {configured === false && (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 p-6">
          <p className="text-sm text-[var(--ink-primary)] font-medium mb-2">
            Google Analytics is not connected to this page yet.
          </p>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            The tracking code is already live on the site. To show the data here, the server
            needs the Google service-account key file{' '}
            <span className="font-mono-tabular">ga-service-account.json</span> in the project
            folder. Once it is placed there, this section will load your reports automatically.
          </p>
        </div>
      )}

      {configured && (
        <>
          {realtime && (
            <p className="text-sm text-[var(--ink-secondary)]">
              <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">
                {realtime.activeUsers}
              </span>{' '}
              active users in the last 30 minutes
              {realtime.countries.length > 0 &&
                ` · ${realtime.countries
                  .slice(0, 3)
                  .map((c) => `${c.country} (${c.activeUsers})`)
                  .join(', ')}`}
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-[var(--accent-ink)]">
              {error}
            </p>
          )}

          {loading && !report && (
            <p className="text-sm text-[var(--ink-secondary)]">Loading Google Analytics data…</p>
          )}

          {report && (
            <>
              <section aria-label="Google Analytics key metrics" className="site-grid gap-y-4">
                <KpiCard label="Users" value={report.totals.totalUsers ?? '0'} />
                <KpiCard label="New users" value={report.totals.newUsers ?? '0'} />
                <KpiCard label="Sessions" value={report.totals.sessions ?? '0'} />
                <KpiCard label="Page views" value={report.totals.screenPageViews ?? '0'} />
                <KpiCard
                  label="Avg. session duration"
                  value={formatSeconds(Number(report.totals.averageSessionDuration || 0))}
                />
                <KpiCard
                  label="Engagement rate"
                  value={formatPct(Number(report.totals.engagementRate || 0))}
                  sub={`Bounce ${formatPct(Number(report.totals.bounceRate || 0))} · ${report.totals.eventCount ?? '0'} events`}
                />
              </section>

              <div>
                <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] pb-3 mb-4 border-b border-[var(--border-hairline)]">
                  Sessions by day
                </h3>
                <div className="flex items-end gap-[3px] h-32" role="img" aria-label="Daily sessions chart">
                  {report.daily.map((d) => (
                    <div
                      key={d.date}
                      className="flex-1 bg-[var(--accent)]/70 hover:bg-[var(--accent)] transition-colors min-w-[3px]"
                      style={{
                        height: `${Math.max(2, (Number(d.sessions || 0) / maxDailySessions) * 100)}%`,
                      }}
                      title={`${formatGaDate(d.date)} — ${d.sessions} sessions, ${d.totalUsers} users, ${d.screenPageViews} views`}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-[11px] text-[var(--ink-tertiary)] font-mono-tabular">
                  <span>{report.daily.length > 0 ? formatGaDate(report.daily[0].date) : ''}</span>
                  <span>
                    {report.daily.length > 0
                      ? formatGaDate(report.daily[report.daily.length - 1].date)
                      : ''}
                  </span>
                </div>
              </div>

              <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
                <ReportTable
                  title="Top pages"
                  columns={['Page', 'Views']}
                  rows={report.pages.map((p) => [
                    p.pagePath,
                    `${p.screenPageViews} · ${p.totalUsers} users`,
                  ])}
                />
                <ReportTable
                  title="Traffic sources"
                  columns={['Channel', 'Sessions']}
                  rows={report.channels.map((c) => [
                    c.sessionDefaultChannelGroup || '(not set)',
                    `${c.sessions} · ${c.totalUsers} users`,
                  ])}
                />
                <ReportTable
                  title="Countries"
                  columns={['Country', 'Users']}
                  rows={report.countries.map((c) => [
                    c.country,
                    `${c.totalUsers} · ${c.sessions} sessions`,
                  ])}
                />
                <ReportTable
                  title="Devices & browsers"
                  columns={['Type', 'Sessions']}
                  rows={[
                    ...report.devices.map(
                      (d) => [`Device · ${d.deviceCategory}`, d.sessions] as [string, string],
                    ),
                    ...report.browsers.map(
                      (b) => [`Browser · ${b.browser}`, b.sessions] as [string, string],
                    ),
                  ]}
                />
                <ReportTable
                  title="Events"
                  columns={['Event', 'Count']}
                  rows={report.events.map((e) => [
                    e.eventName,
                    `${e.eventCount} · ${e.totalUsers} users`,
                  ])}
                />
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
