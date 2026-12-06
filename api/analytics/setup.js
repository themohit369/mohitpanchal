import { sendJson } from '../_lib/ga.js';

// On Vercel the owner password is managed with the ANALYTICS_PASSWORD
// environment variable, so the first-run claim flow is disabled.
export default function handler(req, res) {
  sendJson(res, 400, {
    error: 'Set the ANALYTICS_PASSWORD environment variable in Vercel to enable login.',
  });
}
