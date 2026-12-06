import { gaRows, gaRunReport, requireGaAccess, sendJson } from '../_lib/ga.js';

export default async function handler(req, res) {
  if (!requireGaAccess(req, res)) return;
  try {
    const [byCountry, byPage] = await Promise.all([
      gaRunReport(
        { dimensions: [{ name: 'country' }], metrics: [{ name: 'activeUsers' }], limit: 10 },
        true,
      ),
      gaRunReport(
        { dimensions: [{ name: 'unifiedScreenName' }], metrics: [{ name: 'activeUsers' }], limit: 10 },
        true,
      ),
    ]);
    const countries = gaRows(byCountry);
    const activeUsers = countries.reduce((sum, r) => sum + Number(r.activeUsers || 0), 0);
    sendJson(res, 200, { activeUsers, countries, pages: gaRows(byPage) });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Google Analytics request failed.',
    });
  }
}
