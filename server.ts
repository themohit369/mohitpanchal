import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = '/tmp/mp-analytics.json';
const PORT = Number(process.env.PORT) || 3000;

interface StoredStats {
  passwordHash: string | null;
  totalSessions: number;
  totalPageviews: number;
  totalDurationSec: number;
  pages: Record<string, number>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  timezones: Record<string, number>;
  recentVisits: {
    sessionId: string;
    visitorLabel: string;
    entryPath: string;
    lastPath: string;
    durationSec: number;
    pageViews: number;
    deviceType: string;
    browser: string;
    timezone: string;
    endedAt: number;
  }[];
}

interface ActiveSession {
  ws: WebSocket;
  sessionId: string;
  visitorLabel: string;
  entryPath: string;
  currentPath: string;
  pageTitle: string;
  enteredAt: number;
  pageEnteredAt: number;
  lastHeartbeatAt: number;
  pageViewsInSession: number;
  deviceType: string;
  browser: string;
  os: string;
  timezone: string;
  referrer: string;
}

const DEFAULT_STORE: StoredStats = {
  passwordHash: null,
  totalSessions: 0,
  totalPageviews: 0,
  totalDurationSec: 0,
  pages: {},
  referrers: {},
  devices: {},
  timezones: {},
  recentVisits: [],
};

function loadStore(): StoredStats {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoredStats>;
      return {
        ...DEFAULT_STORE,
        ...parsed,
        pages: parsed.pages || {},
        referrers: parsed.referrers || {},
        devices: parsed.devices || {},
        timezones: parsed.timezones || {},
        recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits : [],
      };
    }
  } catch {
    // ignore corrupt cache
  }
  return { ...DEFAULT_STORE };
}

let store: StoredStats = loadStore();
const activeSessions = new Map<string, ActiveSession>();
const adminSockets = new Set<WebSocket>();
const validTokens = new Map<string, number>();

function saveStore() {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store), 'utf8');
  } catch {
    // ignore disk errors
  }
}

function hashPassword(pass: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pass, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(pass: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(pass, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function isConfigured(): boolean {
  return Boolean(process.env.ANALYTICS_PASSWORD || store.passwordHash);
}

function verifyOwnerPassword(candidate: string): boolean {
  if (process.env.ANALYTICS_PASSWORD) {
    const a = Buffer.from(candidate);
    const b = Buffer.from(process.env.ANALYTICS_PASSWORD);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  if (!store.passwordHash) return false;
  return verifyPassword(candidate, store.passwordHash);
}

function issueToken(): string {
  const token = crypto.randomBytes(24).toString('hex');
  validTokens.set(token, Date.now() + 24 * 60 * 60 * 1000);
  return token;
}

function isTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const exp = validTokens.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    validTokens.delete(token);
    return false;
  }
  return true;
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function parseUserAgent(ua: string) {
  const lower = ua.toLowerCase();
  const deviceType = /mobile|iphone|android.*mobile/.test(lower)
    ? 'Mobile'
    : /ipad|tablet/.test(lower)
      ? 'Tablet'
      : 'Desktop';

  const browser = /edg\//.test(lower)
    ? 'Edge'
    : /chrome\//.test(lower)
      ? 'Chrome'
      : /safari\//.test(lower) && !/chrome\//.test(lower)
        ? 'Safari'
        : /firefox\//.test(lower)
          ? 'Firefox'
          : 'Browser';

  const os = /windows/.test(lower)
    ? 'Windows'
    : /mac os|macintosh/.test(lower)
      ? 'macOS'
      : /iphone|ipad/.test(lower)
        ? 'iOS'
        : /android/.test(lower)
          ? 'Android'
          : /linux/.test(lower)
            ? 'Linux'
            : 'Other';

  return { deviceType, browser, os };
}

function cleanReferrer(raw: string): string {
  if (!raw) return 'Direct';
  try {
    return new URL(raw).hostname || 'Direct';
  } catch {
    return 'Direct';
  }
}

function sortEntries(record: Record<string, number>, limit = 8) {
  return Object.entries(record)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function buildSnapshot() {
  const now = Date.now();
  const activeVisitors = Array.from(activeSessions.values()).map((s) => ({
    sessionId: s.sessionId,
    visitorLabel: s.visitorLabel,
    currentPath: s.currentPath,
    pageTitle: s.pageTitle,
    durationSec: Math.round((now - s.enteredAt) / 1000),
    pageDurationSec: Math.round((now - s.pageEnteredAt) / 1000),
    enteredAt: s.enteredAt,
    pageEnteredAt: s.pageEnteredAt,
    pageViewsInSession: s.pageViewsInSession,
    deviceType: s.deviceType,
    browser: s.browser,
    os: s.os,
    timezone: s.timezone,
    referrer: s.referrer,
  }));

  const avgDurationSec =
    store.totalSessions > 0 ? Math.round(store.totalDurationSec / store.totalSessions) : 0;

  return {
    activeCount: activeVisitors.length,
    activeVisitors,
    summary: {
      totalSessions: store.totalSessions,
      totalPageviews: store.totalPageviews,
      avgDurationSec,
      topPages: sortEntries(store.pages).map(([p, views]) => ({ path: p, views })),
      topReferrers: sortEntries(store.referrers).map(([source, count]) => ({ source, count })),
      devices: sortEntries(store.devices).map(([name, count]) => ({ name, count })),
      timezones: sortEntries(store.timezones).map(([zone, count]) => ({ zone, count })),
      recentVisits: store.recentVisits.slice(0, 20),
    },
  };
}

function broadcastSnapshot() {
  if (adminSockets.size === 0) return;
  const payload = JSON.stringify({ type: 'snapshot', data: buildSnapshot() });
  for (const ws of adminSockets) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

function closeSession(sessionId: string) {
  const session = activeSessions.get(sessionId);
  if (!session) return;
  activeSessions.delete(sessionId);

  const durationSec = Math.max(1, Math.round((Date.now() - session.enteredAt) / 1000));
  store.totalDurationSec += durationSec;
  store.recentVisits.unshift({
    sessionId: session.sessionId,
    visitorLabel: session.visitorLabel,
    entryPath: session.entryPath,
    lastPath: session.currentPath,
    durationSec,
    pageViews: session.pageViewsInSession,
    deviceType: session.deviceType,
    browser: session.browser,
    timezone: session.timezone,
    endedAt: Date.now(),
  });
  store.recentVisits = store.recentVisits.slice(0, 30);
  saveStore();
  broadcastSnapshot();
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/analytics/status', (_req: Request, res: Response) => {
    res.json({
      configured: isConfigured(),
      usesEnvSecret: Boolean(process.env.ANALYTICS_PASSWORD),
    });
  });

  app.post('/api/analytics/setup', (req: Request, res: Response) => {
    if (isConfigured()) {
      res.status(400).json({ error: 'Analytics passphrase is already configured.' });
      return;
    }
    const password = String(req.body?.password || '');
    if (password.length < 8) {
      res.status(400).json({ error: 'Passphrase must be at least 8 characters.' });
      return;
    }
    store.passwordHash = hashPassword(password);
    saveStore();
    res.json({ token: issueToken() });
  });

  app.post('/api/analytics/login', (req: Request, res: Response) => {
    if (!isConfigured()) {
      res.status(400).json({ error: 'Analytics passphrase has not been set yet.' });
      return;
    }
    const password = String(req.body?.password || '');
    if (!verifyOwnerPassword(password)) {
      res.status(401).json({ error: 'Invalid passphrase.' });
      return;
    }
    res.json({ token: issueToken() });
  });

  app.get('/api/analytics/summary', (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (!isTokenValid(token)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json(buildSnapshot());
  });

  app.post('/api/analytics/reset', (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (!isTokenValid(token)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const preservedHash = store.passwordHash;
    store = {
      ...DEFAULT_STORE,
      passwordHash: preservedHash,
    };
    saveStore();
    const snapshot = buildSnapshot();
    broadcastSnapshot();
    res.json({ data: snapshot });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '';
    if (reqUrl.startsWith('/ws/presence') || reqUrl.startsWith('/ws/admin')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
    // Let other upgrade requests (if any) pass cleanly without closing custom channels prematurely
  });

  wss.on('connection', (ws, request) => {
    const reqUrl = request.url || '';

    if (reqUrl.startsWith('/ws/admin')) {
      let authenticated = false;
      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(String(raw)) as { type?: string; token?: string };
          if (msg.type === 'auth') {
            if (!isTokenValid(msg.token)) {
              ws.close(4003, 'Unauthorized');
              return;
            }
            authenticated = true;
            adminSockets.add(ws);
            ws.send(JSON.stringify({ type: 'snapshot', data: buildSnapshot() }));
          }
        } catch {
          // ignore malformed messages
        }
      });

      ws.on('close', () => {
        if (authenticated) {
          adminSockets.delete(ws);
        }
      });
      return;
    }

    if (reqUrl.startsWith('/ws/presence')) {
      const sessionId = crypto.randomBytes(6).toString('hex');
      const ua = String(request.headers['user-agent'] || '');
      const uaInfo = parseUserAgent(ua);
      let registered = false;

      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(String(raw)) as {
            type?: string;
            path?: string;
            title?: string;
            referrer?: string;
            timezone?: string;
          };

          const cleanPath = String(msg.path || '/').slice(0, 120);

          if (msg.type === 'visit') {
            const now = Date.now();
            const tz = String(msg.timezone || 'Unknown').slice(0, 64);
            const ref = cleanReferrer(String(msg.referrer || ''));

            if (!registered) {
              registered = true;
              store.totalSessions += 1;
              store.totalPageviews += 1;
              store.pages[cleanPath] = (store.pages[cleanPath] || 0) + 1;
              store.referrers[ref] = (store.referrers[ref] || 0) + 1;
              store.devices[uaInfo.deviceType] = (store.devices[uaInfo.deviceType] || 0) + 1;
              store.timezones[tz] = (store.timezones[tz] || 0) + 1;
              saveStore();

              activeSessions.set(sessionId, {
                ws,
                sessionId,
                visitorLabel: `Visitor #${store.totalSessions}`,
                entryPath: cleanPath,
                currentPath: cleanPath,
                pageTitle: String(msg.title || '').slice(0, 120),
                enteredAt: now,
                pageEnteredAt: now,
                lastHeartbeatAt: now,
                pageViewsInSession: 1,
                deviceType: uaInfo.deviceType,
                browser: uaInfo.browser,
                os: uaInfo.os,
                timezone: tz,
                referrer: ref,
              });
              broadcastSnapshot();
            }
          } else if (msg.type === 'navigate') {
            const existing = activeSessions.get(sessionId);
            if (existing) {
              existing.currentPath = cleanPath;
              existing.pageTitle = String(msg.title || '').slice(0, 120);
              existing.pageEnteredAt = Date.now();
              existing.lastHeartbeatAt = Date.now();
              existing.pageViewsInSession += 1;
              store.totalPageviews += 1;
              store.pages[cleanPath] = (store.pages[cleanPath] || 0) + 1;
              saveStore();
              broadcastSnapshot();
            }
          } else if (msg.type === 'heartbeat') {
            const existing = activeSessions.get(sessionId);
            if (existing) {
              existing.lastHeartbeatAt = Date.now();
              if (cleanPath && existing.currentPath !== cleanPath) {
                existing.currentPath = cleanPath;
              }
            }
          }
        } catch {
          // ignore malformed messages
        }
      });

      ws.on('close', () => {
        if (registered) {
          closeSession(sessionId);
        }
      });
    }
  });

  // Periodic stale session sweep (90s timeout)
  setInterval(() => {
    const cutoff = Date.now() - 90_000;
    for (const [id, session] of activeSessions.entries()) {
      if (session.lastHeartbeatAt < cutoff) {
        closeSession(id);
      }
    }
  }, 30_000);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Local:   http://localhost:${PORT}`);
    const nets = os.networkInterfaces();
    for (const addrs of Object.values(nets)) {
      for (const addr of addrs ?? []) {
        if (addr.family === 'IPv4' && !addr.internal) {
          console.log(`Network: http://${addr.address}:${PORT}  (open this on your phone / other PC, same Wi-Fi)`);
        }
      }
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
