import { emptySnapshot, requireAuth, sendJson } from '../_lib/ga.js';

export default function handler(req, res) {
  if (!requireAuth(req, res)) return;
  sendJson(res, 200, { ok: true, data: emptySnapshot() });
}
