import { emptySnapshot, requireAuth, sendJson } from '../_lib/ga.js';

// Live-visitor tracking runs on the local server only; on Vercel this
// returns an empty snapshot so the dashboard (and the GA section) loads.
export default function handler(req, res) {
  if (!requireAuth(req, res)) return;
  sendJson(res, 200, emptySnapshot());
}
