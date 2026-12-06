// Shared helpers for the Vercel serverless analytics endpoints.
// Mirrors the auth/token scheme of server.ts so the same /analytics page
// works both locally (Express server) and on Vercel (these functions).
import crypto from 'node:crypto';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const GA_PROPERTY_ID = (process.env.GA_PROPERTY_ID || '546779196').trim();

function tokenSecret() {
  return process.env.SESSION_SECRET || '';
}

export function issueToken() {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'owner',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', tokenSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !tokenSecret()) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', tokenSecret())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed.sub === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function bearerToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : undefined;
}

export function requireAuth(req, res) {
  if (!verifyToken(bearerToken(req))) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return false;
  }
  return true;
}

export function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(obj));
}

export async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

export function envPassword() {
  return (process.env.ANALYTICS_PASSWORD || '').trim();
}

export function passwordMatches(candidate) {
  const expected = envPassword();
  if (!expected || !candidate) return false;
  const a = Buffer.from(String(candidate));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function emptySnapshot() {
  return {
    serverTime: Date.now(),
    activeCount: 0,
    activeVisitors: [],
    summary: {
      totalSessions: 0,
      totalPageviews: 0,
      avgDurationSec: 0,
      topPages: [],
      topReferrers: [],
      devices: [],
      timezones: [],
      recentVisits: [],
    },
  };
}

// ---------------------------------------------------------------------------
// Google Analytics (GA4 Data API) via a service account.
// Credentials come from the GA_CREDENTIALS_JSON env var (the full JSON key)
// or GA_CREDENTIALS_JSON_B64 (base64 of it). Never committed to the repo.
// ---------------------------------------------------------------------------
let credsCache;
export function loadGaCredentials() {
  if (credsCache !== undefined) return credsCache;
  try {
    const raw =
      process.env.GA_CREDENTIALS_JSON ||
      (process.env.GA_CREDENTIALS_JSON_B64
        ? Buffer.from(process.env.GA_CREDENTIALS_JSON_B64, 'base64').toString('utf8')
        : '');
    const parsed = raw ? JSON.parse(raw) : null;
    credsCache =
      parsed && parsed.client_email && parsed.private_key
        ? { client_email: parsed.client_email, private_key: parsed.private_key }
        : null;
  } catch {
    credsCache = null;
  }
  return credsCache;
}

let gaTokenCache = null;
async function getGaAccessToken() {
  if (gaTokenCache && gaTokenCache.expiresAt > Date.now() + 60_000) return gaTokenCache.token;
  const creds = loadGaCredentials();
  if (!creds) throw new Error('Google Analytics is not connected yet.');
  const now = Math.floor(Date.now() / 1000);
  const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = encode({ alg: 'RS256', typ: 'JWT' });
  const claim = encode({
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  });
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = signer.sign(creds.private_key, 'base64url');
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claim}.${signature}`,
    }),
  });
  if (!resp.ok) throw new Error(`Google sign-in failed (${resp.status}).`);
  const data = await resp.json();
  gaTokenCache = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

export async function gaRunReport(body, realtime = false) {
  const token = await getGaAccessToken();
  const method = realtime ? 'runRealtimeReport' : 'runReport';
  const resp = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${GA_PROPERTY_ID}:${method}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Google Analytics API error (${resp.status}): ${text.slice(0, 200)}`);
  }
  return resp.json();
}

export function gaRows(report) {
  const dims = (report.dimensionHeaders ?? []).map((h) => h.name);
  const mets = (report.metricHeaders ?? []).map((h) => h.name);
  return (report.rows ?? []).map((row) => {
    const out = {};
    dims.forEach((d, i) => {
      out[d] = row.dimensionValues?.[i]?.value ?? '';
    });
    mets.forEach((m, i) => {
      out[m] = row.metricValues?.[i]?.value ?? '0';
    });
    return out;
  });
}

export function requireGaAccess(req, res) {
  if (!requireAuth(req, res)) return false;
  if (!loadGaCredentials()) {
    sendJson(res, 503, {
      error: 'Google Analytics is not connected yet.',
      code: 'GA_NOT_CONFIGURED',
    });
    return false;
  }
  return true;
}
