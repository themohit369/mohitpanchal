import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import dotenv from 'dotenv';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key if SESSION_SECRET is not provided (never written to disk)
const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Persistent analytics store (strictly outside public webroot)
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'analytics-store.json');

interface ActiveVisitor {
  sessionId: string;
  visitorLabel: string;
  currentPath: string;
  pageTitle: string;
  enteredAt: number;
  pageEnteredAt: number;
  lastActivityAt: number;
  referrer: string;
  deviceType: string;
  browser: string;
  os: string;
  timezone: string;
  screen: string;
  pageViewsInSession: number;
  visitedPaths: string[];
}

interface CompletedVisit {
  sessionId: string;
  visitorLabel: string;
  entryPath: string;
  lastPath: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  pageViews: number;
  deviceType: string;
  browser: string;
  timezone: string;
  referrer: string;
}

interface PersistedAnalytics {
  adminHash: string | null;
  adminSalt: string | null;
  visitorCounter: number;
  totalSessions: number;
  totalPageviews: number;
  totalDurationSec: number;
  completedSessionsCount: number;
  pageCounts: Record<string, number>;
  referrerCounts: Record<string, number>;
  deviceCounts: Record<string, number>;
  timezoneCounts: Record<string, number>;
  recentVisits: CompletedVisit[];
}

function createEmptyStore(): PersistedAnalytics {
  return {
    adminHash: null,
    adminSalt: null,
    visitorCounter: 0,
    totalSessions: 0,
    totalPageviews: 0,
    totalDurationSec: 0,
    completedSessionsCount: 0,
    pageCounts: {},
    referrerCounts: {},
    deviceCounts: {},
    timezoneCounts: {},
    recentVisits: [],
  };
}

function loadStore(): PersistedAnalytics {
  try {
    if (!fs.existsSync(STORE_PATH)) return createEmptyStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedAnalytics>;
    return {
      ...createEmptyStore(),
      ...parsed,
      pageCounts: parsed.pageCounts || {},
      referrerCounts: parsed.referrerCounts || {},
      deviceCounts: parsed.deviceCounts || {},
      timezoneCounts: parsed.timezoneCounts || {},
      recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits.slice(0, 60) : [],
    };
  } catch {
    return createEmptyStore();
  }
}

const store: PersistedAnalytics = loadStore();
let saveTimer: NodeJS.Timeout | null = null;

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
      fs.renameSync(tmp, STORE_PATH);
    } catch {
      // Ignore disk write failure on read-only filesystems
    }
  }, 600);
}

// ---------------------------------------------------------------------------
// Input sanitization helpers
// ---------------------------------------------------------------------------
function cleanString(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function sanitizePath(value: unknown): string {
  const raw = cleanString(value, 160, '/');
  if (!raw.startsWith('/')) return '/';
  return raw.split('?')[0].split('#')[0] || '/';
}

function sanitizeReferrer(value: unknown): string {
  const raw = cleanString(value, 240, '');
  if (!raw) return 'Direct';
  try {
    const u = new URL(raw);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.hostname.replace(/^www\./, '');
    }
    return 'Direct';
  } catch {
    return 'Direct';
  }
}

function parseUserAgent(uaRaw: string | undefined) {
  const ua = uaRaw || '';
  let deviceType = 'Desktop';
  if (/ipad|tablet|playbook|silk/i.test(ua)) deviceType = 'Tablet';
  else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) deviceType = 'Mobile';

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = 'Safari';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';

  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { deviceType, browser, os };
}

// ---------------------------------------------------------------------------
// Password hashing, verification & HMAC Bearer session tokens
// ---------------------------------------------------------------------------
function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to keep timing constant
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvPassword(): string {
  return (process.env.ANALYTICS_PASSWORD || '').trim();
}

function isPasswordConfigured(): boolean {
  return Boolean(getEnvPassword() || (store.adminHash && store.adminSalt));
}

function verifyOwnerPassword(candidate: string): boolean {
  const envPw = getEnvPassword();
  if (envPw) {
    // Env passcode always overrides any claimed fallback hash
    return constantTimeStringEqual(candidate, envPw);
  }
  if (store.adminHash && store.adminSalt) {
    const candidateHash = hashPassword(candidate, store.adminSalt);
    return constantTimeStringEqual(candidateHash, store.adminHash);
  }
  return false;
}

function issueToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'owner',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  if (!constantTimeStringEqual(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearer(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

// Simple per-IP login rate limiter (max 10 attempts per 10 minutes)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= 10;
}

// ---------------------------------------------------------------------------
// Live Presence Registry & Admin Broadcasts
// ---------------------------------------------------------------------------
const activeVisitors = new Map<string, ActiveVisitor>();
const adminSockets = new Set<WebSocket>();

function buildAnalyticsSnapshot() {
  const now = Date.now();
  const liveList = Array.from(activeVisitors.values())
    .sort((a, b) => b.enteredAt - a.enteredAt)
    .map((v) => ({
      ...v,
      durationSec: Math.max(0, Math.floor((now - v.enteredAt) / 1000)),
      pageDurationSec: Math.max(0, Math.floor((now - v.pageEnteredAt) / 1000)),
    }));

  const liveDurationTotal = liveList.reduce((acc, v) => acc + v.durationSec, 0);
  const totalSessionsForAvg = store.completedSessionsCount + liveList.length;
  const avgDurationSec =
    totalSessionsForAvg > 0
      ? Math.round((store.totalDurationSec + liveDurationTotal) / totalSessionsForAvg)
      : 0;

  const topPages = Object.entries(store.pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([route, views]) => ({ route, views }));

  const topReferrers = Object.entries(store.referrerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([source, count]) => ({ source, count }));

  const devices = Object.entries(store.deviceCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const timezones = Object.entries(store.timezoneCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([zone, count]) => ({ zone, count }));

  return {
    serverTime: now,
    activeCount: liveList.length,
    activeVisitors: liveList,
    summary: {
      totalSessions: store.totalSessions,
      totalPageviews: store.totalPageviews,
      avgDurationSec,
      topPages,
      topReferrers,
      devices,
      timezones,
      recentVisits: store.recentVisits.slice(0, 25),
    },
  };
}

function broadcastToAdmins() {
  if (adminSockets.size === 0) return;
  const payload = JSON.stringify({ type: 'snapshot', data: buildAnalyticsSnapshot() });
  for (const sock of adminSockets) {
    if (sock.readyState === WebSocket.OPEN) {
      sock.send(payload);
    }
  }
}

// ---------------------------------------------------------------------------
// Express App & Routes
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Auth status (never leaks password or hash)
  app.get('/api/analytics/status', (_req, res) => {
    res.json({
      configured: isPasswordConfigured(),
      usesEnvSecret: Boolean(getEnvPassword()),
    });
  });

  // One-time first-run password claim (only when env secret unset & no hash exists yet)
  app.post('/api/analytics/setup', (req, res) => {
    if (isPasswordConfigured()) {
      res.status(403).json({ error: 'Analytics password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    store.adminSalt = salt;
    store.adminHash = hashPassword(password, salt);
    scheduleSave();

    const token = issueToken();
    res.json({ token });
  });

  // Password login
  app.post('/api/analytics/login', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    if (!isPasswordConfigured()) {
      res.status(400).json({ error: 'Password has not been set up yet.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyOwnerPassword(password)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    const token = issueToken();
    res.json({ token });
  });

  // Protected analytics snapshot endpoint
  app.get('/api/analytics/summary', (req, res) => {
    const token = extractBearer(req);
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json(buildAnalyticsSnapshot());
  });

  // Protected reset history endpoint (keeps admin credentials intact)
  app.post('/api/analytics/reset', (req, res) => {
    const token = extractBearer(req);
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    store.totalSessions = activeVisitors.size;
    store.totalPageviews = activeVisitors.size;
    store.totalDurationSec = 0;
    store.completedSessionsCount = 0;
    store.pageCounts = {};
    store.referrerCounts = {};
    store.deviceCounts = {};
    store.timezoneCounts = {};
    store.recentVisits = [];
    scheduleSave();
    broadcastToAdmins();
    res.json({ ok: true, data: buildAnalyticsSnapshot() });
  });

  // -------------------------------------------------------------------------
  // Google Analytics (GA4 Data API) — read-only reports for the owner console.
  // Credentials: a Google service-account JSON kept OUTSIDE the repo, at
  // <project root>/ga-service-account.json (or GA_CREDENTIALS_FILE env path).
  // The service account needs Viewer access on the GA4 property.
  // -------------------------------------------------------------------------
  const GA_PROPERTY_ID = (process.env.GA_PROPERTY_ID || '546779196').trim();
  const GA_CREDENTIALS_PATH = process.env.GA_CREDENTIALS_FILE
    ? path.resolve(process.env.GA_CREDENTIALS_FILE)
    : path.resolve(__dirname, 'ga-service-account.json');

  interface GaCredentials {
    client_email: string;
    private_key: string;
  }

  let gaCredsCache: GaCredentials | null | undefined;
  function loadGaCredentials(): GaCredentials | null {
    if (gaCredsCache !== undefined) return gaCredsCache;
    try {
      const parsed = JSON.parse(fs.readFileSync(GA_CREDENTIALS_PATH, 'utf8')) as Partial<
        GaCredentials
      >;
      gaCredsCache =
        parsed.client_email && parsed.private_key
          ? { client_email: parsed.client_email, private_key: parsed.private_key }
          : null;
    } catch {
      gaCredsCache = null;
    }
    return gaCredsCache;
  }

  let gaTokenCache: { token: string; expiresAt: number } | null = null;
  async function getGaAccessToken(): Promise<string> {
    if (gaTokenCache && gaTokenCache.expiresAt > Date.now() + 60_000) return gaTokenCache.token;
    const creds = loadGaCredentials();
    if (!creds) throw new Error('Google Analytics is not connected yet.');
    const now = Math.floor(Date.now() / 1000);
    const encode = (obj: unknown) =>
      Buffer.from(JSON.stringify(obj)).toString('base64url');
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
    const data = (await resp.json()) as { access_token: string; expires_in: number };
    gaTokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    return data.access_token;
  }

  interface GaReportResponse {
    dimensionHeaders?: Array<{ name: string }>;
    metricHeaders?: Array<{ name: string }>;
    rows?: Array<{
      dimensionValues?: Array<{ value?: string }>;
      metricValues?: Array<{ value?: string }>;
    }>;
  }

  async function gaRunReport(body: unknown, realtime = false): Promise<GaReportResponse> {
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
    return (await resp.json()) as GaReportResponse;
  }

  function gaRows(report: GaReportResponse): Array<Record<string, string>> {
    const dims = (report.dimensionHeaders ?? []).map((h) => h.name);
    const mets = (report.metricHeaders ?? []).map((h) => h.name);
    return (report.rows ?? []).map((row) => {
      const out: Record<string, string> = {};
      dims.forEach((d, i) => {
        out[d] = row.dimensionValues?.[i]?.value ?? '';
      });
      mets.forEach((m, i) => {
        out[m] = row.metricValues?.[i]?.value ?? '0';
      });
      return out;
    });
  }

  function requireGaAccess(
    req: express.Request,
    res: express.Response,
  ): boolean {
    if (!verifyToken(extractBearer(req))) {
      res.status(401).json({ error: 'Unauthorized' });
      return false;
    }
    if (!loadGaCredentials()) {
      res
        .status(503)
        .json({ error: 'Google Analytics is not connected yet.', code: 'GA_NOT_CONFIGURED' });
      return false;
    }
    return true;
  }

  app.get('/api/ga/status', (req, res) => {
    if (!verifyToken(extractBearer(req))) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({ configured: Boolean(loadGaCredentials()), propertyId: GA_PROPERTY_ID });
  });

  app.get('/api/ga/report', async (req, res) => {
    if (!requireGaAccess(req, res)) return;
    const requested = Number(req.query.days);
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
      res.json({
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
      res
        .status(502)
        .json({ error: err instanceof Error ? err.message : 'Google Analytics request failed.' });
    }
  });

  app.get('/api/ga/realtime', async (req, res) => {
    if (!requireGaAccess(req, res)) return;
    try {
      const [byCountry, byPage] = await Promise.all([
        gaRunReport(
          { dimensions: [{ name: 'country' }], metrics: [{ name: 'activeUsers' }], limit: 10 },
          true,
        ),
        gaRunReport(
          {
            dimensions: [{ name: 'unifiedScreenName' }],
            metrics: [{ name: 'activeUsers' }],
            limit: 10,
          },
          true,
        ),
      ]);
      const countries = gaRows(byCountry);
      const activeUsers = countries.reduce((sum, r) => sum + Number(r.activeUsers || 0), 0);
      res.json({ activeUsers, countries, pages: gaRows(byPage) });
    } catch (err) {
      res
        .status(502)
        .json({ error: err instanceof Error ? err.message : 'Google Analytics request failed.' });
    }
  });

  // Attach Vite middleware in development, static dist in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const gzipCache = new Map<string, { raw: Buffer; gz: Buffer; mime: string }>();

    const MIME_MAP: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.txt': 'text/plain; charset=utf-8',
      '.woff2': 'font/woff2',
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.ico': 'image/x-icon',
      '.pdf': 'application/pdf',
    };

    const sendFileCompressed = (
      req: express.Request,
      res: express.Response,
      filePath: string,
      statusCode = 200,
      cacheControl?: string
    ) => {
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_MAP[ext] || 'application/octet-stream';
      const compressible =
        ext === '.html' ||
        ext === '.js' ||
        ext === '.css' ||
        ext === '.svg' ||
        ext === '.json' ||
        ext === '.xml' ||
        ext === '.txt';

      if (!compressible) {
        if (cacheControl) res.setHeader('Cache-Control', cacheControl);
        res.status(statusCode).sendFile(filePath);
        return;
      }

      let cached = gzipCache.get(filePath);
      if (!cached) {
        const raw = fs.readFileSync(filePath);
        const gz = zlib.gzipSync(raw, { level: 6 });
        cached = { raw, gz, mime };
        gzipCache.set(filePath, cached);
      }

      if (cacheControl) res.setHeader('Cache-Control', cacheControl);
      res.setHeader('Content-Type', cached.mime);
      res.setHeader('Vary', 'Accept-Encoding');

      const accept = String(req.headers['accept-encoding'] || '');
      if (accept.includes('gzip') && cached.raw.length >= 512) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Length', cached.gz.length);
        res.status(statusCode).end(cached.gz);
      } else {
        res.setHeader('Content-Length', cached.raw.length);
        res.status(statusCode).end(cached.raw);
      }
    };

    // Static assets in dist/ with proper cache headers & gzip
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const cleanReqPath = req.path;
      if (cleanReqPath === '/' || !cleanReqPath.includes('.')) return next();

      const resolved = path.resolve(distDir, '.' + cleanReqPath);
      if (!resolved.startsWith(distDir + path.sep)) return next();
      if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) return next();

      const isImmutable =
        resolved.includes(`${path.sep}assets${path.sep}`) ||
        resolved.includes(`${path.sep}fonts${path.sep}`);
      const isImage = resolved.includes(`${path.sep}images${path.sep}`);
      const cache = isImmutable
        ? 'public, max-age=31536000, immutable'
        : isImage
          ? 'public, max-age=2592000'
          : 'public, max-age=3600';

      sendFileCompressed(req, res, resolved, 200, cache);
    });

    const routeFileMap: Record<string, string> = {
      '/': path.join(distDir, 'index.html'),
      '/work': path.join(distDir, 'work', 'index.html'),
      '/work/powerpack-elements': path.join(distDir, 'work', 'powerpack-elements', 'index.html'),
      '/work/max-addons': path.join(distDir, 'work', 'max-addons', 'index.html'),
      '/about': path.join(distDir, 'about', 'index.html'),
    };

    app.get('*', (req, res) => {
      const cleanPath = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;

      if (cleanPath === '/analytics') {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        sendFileCompressed(req, res, path.join(distDir, 'index.html'), 200);
        return;
      }

      const targetFile = routeFileMap[cleanPath];
      if (targetFile && fs.existsSync(targetFile)) {
        sendFileCompressed(req, res, targetFile, 200, 'public, max-age=0, must-revalidate');
        return;
      }

      // Unknown routes return true HTTP 404 (not a 200 soft-404)
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const notFoundHtml = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundHtml)) {
        sendFileCompressed(req, res, notFoundHtml, 404);
      } else {
        sendFileCompressed(req, res, path.join(distDir, 'index.html'), 404);
      }
    });
  }

  const server = http.createServer(app);

  // Two WebSocket endpoints on the same HTTP server (port 3000)
  const presenceWss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
  const adminWss = new WebSocketServer({ noServer: true, maxPayload: 4096 });

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname === '/ws/presence') {
      presenceWss.handleUpgrade(req, socket, head, (ws) => {
        presenceWss.emit('connection', ws, req);
      });
    } else if (pathname === '/ws/admin') {
      adminWss.handleUpgrade(req, socket, head, (ws) => {
        adminWss.emit('connection', ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  // Public visitor presence WebSocket
  presenceWss.on('connection', (ws, req) => {
    const sessionId = crypto.randomBytes(8).toString('hex');
    const uaInfo = parseUserAgent(req.headers['user-agent']);
    let registered = false;

    ws.on('message', (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString('utf8')) as {
          type?: string;
          path?: string;
          title?: string;
          referrer?: string;
          timezone?: string;
          screen?: string;
        };

        const routePath = sanitizePath(msg.path);
        // Never track visits to the private /analytics page itself
        if (routePath.startsWith('/analytics')) {
          return;
        }

        const pageTitle = cleanString(msg.title, 120, 'Mohit Panchal Portfolio');
        const now = Date.now();

        if (msg.type === 'visit' && !registered) {
          registered = true;
          store.visitorCounter += 1;
          store.totalSessions += 1;
          store.totalPageviews += 1;
          const referrer = sanitizeReferrer(msg.referrer);
          const timezone = cleanString(msg.timezone, 60, 'Unknown');
          const screen = cleanString(msg.screen, 24, '—');

          store.pageCounts[routePath] = (store.pageCounts[routePath] || 0) + 1;
          store.referrerCounts[referrer] = (store.referrerCounts[referrer] || 0) + 1;
          store.deviceCounts[uaInfo.deviceType] = (store.deviceCounts[uaInfo.deviceType] || 0) + 1;
          store.timezoneCounts[timezone] = (store.timezoneCounts[timezone] || 0) + 1;

          const visitor: ActiveVisitor = {
            sessionId,
            visitorLabel: `Visitor #${String(store.visitorCounter).padStart(2, '0')}`,
            currentPath: routePath,
            pageTitle,
            enteredAt: now,
            pageEnteredAt: now,
            lastActivityAt: now,
            referrer,
            deviceType: uaInfo.deviceType,
            browser: uaInfo.browser,
            os: uaInfo.os,
            timezone,
            screen,
            pageViewsInSession: 1,
            visitedPaths: [routePath],
          };

          activeVisitors.set(sessionId, visitor);
          scheduleSave();
          broadcastToAdmins();
        } else if (msg.type === 'navigate' && registered) {
          const existing = activeVisitors.get(sessionId);
          if (!existing) return;
          if (existing.currentPath !== routePath) {
            existing.currentPath = routePath;
            existing.pageTitle = pageTitle;
            existing.pageEnteredAt = now;
            existing.lastActivityAt = now;
            existing.pageViewsInSession += 1;
            if (existing.visitedPaths.length < 20) {
              existing.visitedPaths.push(routePath);
            }
            store.totalPageviews += 1;
            store.pageCounts[routePath] = (store.pageCounts[routePath] || 0) + 1;
            scheduleSave();
            broadcastToAdmins();
          }
        } else if (msg.type === 'heartbeat' && registered) {
          const existing = activeVisitors.get(sessionId);
          if (existing) {
            existing.lastActivityAt = now;
          }
        }
      } catch {
        // Ignore malformed telemetry frame
      }
    });

    ws.on('close', () => {
      const existing = activeVisitors.get(sessionId);
      if (existing) {
        activeVisitors.delete(sessionId);
        const now = Date.now();
        const durationSec = Math.max(1, Math.round((now - existing.enteredAt) / 1000));
        store.totalDurationSec += durationSec;
        store.completedSessionsCount += 1;
        store.recentVisits.unshift({
          sessionId: existing.sessionId,
          visitorLabel: existing.visitorLabel,
          entryPath: existing.visitedPaths[0] || existing.currentPath,
          lastPath: existing.currentPath,
          startedAt: existing.enteredAt,
          endedAt: now,
          durationSec,
          pageViews: existing.pageViewsInSession,
          deviceType: existing.deviceType,
          browser: existing.browser,
          timezone: existing.timezone,
          referrer: existing.referrer,
        });
        if (store.recentVisits.length > 60) {
          store.recentVisits = store.recentVisits.slice(0, 60);
        }
        scheduleSave();
        broadcastToAdmins();
      }
    });
  });

  // Protected Admin Analytics WebSocket (authenticated via first JSON frame — no token in URL)
  adminWss.on('connection', (ws) => {
    let authed = false;
    const authTimeout = setTimeout(() => {
      if (!authed) ws.close(4001, 'Auth timeout');
    }, 6000);

    ws.on('message', (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString('utf8')) as { type?: string; token?: string };
        if (msg.type === 'auth' && verifyToken(msg.token)) {
          authed = true;
          clearTimeout(authTimeout);
          adminSockets.add(ws);
          ws.send(JSON.stringify({ type: 'snapshot', data: buildAnalyticsSnapshot() }));
        } else if (!authed) {
          ws.close(4003, 'Unauthorized');
        }
      } catch {
        if (!authed) ws.close(4003, 'Unauthorized');
      }
    });

    ws.on('close', () => {
      clearTimeout(authTimeout);
      adminSockets.delete(ws);
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
