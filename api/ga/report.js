import { gaRows, gaRunReport, requireGaAccess, sendJson } from '../_lib/ga.js';

export default async function handler(req, res) {
  if (!requireGaAccess(req, res)) return;
  const requested = Number(new URL(req.url, 'http://localhost').searchParams.get('days'));
  const days = [7, 28, 90].includes(requested) ? requested : 28;
  const range = { startDate: `${days}daysAgo`, endDate: 'today' };
  try {
    const [totals, daily, pages, channels, countries, devices, browsers, events] =
      await Promise.all([
        gaRunReport({
          dateRanges: [range],
          metrics: [
            { name: 'totalUsers' },
            { name: 'newUsers' },
            { name: 'sessions' },
            { name: 'screenPageViews' },
            { name: 'averageSessionDuration' },
            { name: 'bounceRate' },
            { name: 'engagementRate' },
            { name: 'eventCount' },
          ],
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'date' }],
          metrics: [{ name: 'sessions' }, { name: 'totalUsers' }, { name: 'screenPageViews' }],
          orderBys: [{ dimension: { dimensionName: 'date' } }],
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'pagePath' }],
          metrics: [{ name: 'screenPageViews' }, { name: 'totalUsers' }],
          orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
          limit: 15,
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'sessionDefaultChannelGroup' }],
          metrics: [{ name: 'sessions' }, { name: 'totalUsers' }],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 10,
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'country' }],
          metrics: [{ name: 'totalUsers' }, { name: 'sessions' }],
          orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
          limit: 10,
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'deviceCategory' }],
          metrics: [{ name: 'sessions' }],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 6,
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'browser' }],
          metrics: [{ name: 'sessions' }],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 8,
        }),
        gaRunReport({
          dateRanges: [range],
          dimensions: [{ name: 'eventName' }],
          metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
          orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
          limit: 15,
        }),
      ]);
    sendJson(res, 200, {
      days,
      totals: gaRows(totals)[0] ?? {},
      daily: gaRows(daily),
      pages: gaRows(pages),
      channels: gaRows(channels),
      countries: gaRows(countries),
      devices: gaRows(devices),
      browsers: gaRows(browsers),
      events: gaRows(events),
    });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Google Analytics request failed.',
    });
  }
}
