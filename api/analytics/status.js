import { envPassword, sendJson } from '../_lib/ga.js';

export default function handler(req, res) {
  sendJson(res, 200, { configured: Boolean(envPassword()), usesEnvSecret: true });
}
