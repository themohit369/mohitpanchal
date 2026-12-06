import { GA_PROPERTY_ID, loadGaCredentials, requireAuth, sendJson } from '../_lib/ga.js';

export default function handler(req, res) {
  if (!requireAuth(req, res)) return;
  sendJson(res, 200, { configured: Boolean(loadGaCredentials()), propertyId: GA_PROPERTY_ID });
}
