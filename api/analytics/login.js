import { envPassword, issueToken, passwordMatches, readJsonBody, sendJson } from '../_lib/ga.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  if (!envPassword()) {
    sendJson(res, 400, { error: 'Password has not been set up yet.' });
    return;
  }
  const body = await readJsonBody(req);
  const password = typeof body?.password === 'string' ? body.password.trim() : '';
  if (!password || !passwordMatches(password)) {
    sendJson(res, 401, { error: 'Incorrect password.' });
    return;
  }
  sendJson(res, 200, { token: issueToken() });
}
