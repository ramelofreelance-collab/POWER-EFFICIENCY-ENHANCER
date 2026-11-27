import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ADMIN_EMAIL = 'ramelofreelance@gmail.com';
const GHL_API_BASE = 'https://services.leadconnectorhq.com';
const GHL_API_VERSION = '2021-07-28';

const ALLOWED_GHL_WEBHOOK_HOSTS = new Set([
  'services.leadconnectorhq.com',
  'hooks.leadconnectorhq.com',
  'api.leadconnectorhq.com',
  'rest.gohighlevel.com',
]);

const ALLOWED_PRODUCTS = new Set([
  'Residential Package',
  'Commercial Package',
  'Industrial Package',
  'Business Opportunities',
]);

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadProjectId(): string {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf8');
  const parsed = JSON.parse(raw) as FirebaseAppletConfig;
  if (!parsed.projectId || parsed.projectId === 'remixed-project-id') {
    throw new Error('Firebase projectId is not configured in firebase-applet-config.json');
  }
  return parsed.projectId;
}

// Initialize Firebase Admin Auth strictly with projectId (verifyIdToken requires no IAM roles)
const projectId = loadProjectId();
const adminApp = getApps().length > 0 ? getApp() : initializeApp({ projectId });
const adminAuth = getAuth(adminApp);

interface GhlConfigState {
  mode: 'api_v2' | 'webhook' | 'unconfigured';
  webhookSource: 'env' | 'session' | 'none';
  apiKey: string;
  locationId: string;
  webhookUrl: string;
}

// In-memory runtime webhook configured by a verified admin (never written to disk or exposed to clients)
let runtimeGhlWebhookUrl = '';

function validateGhlWebhookUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim().replace(/^["']|["']$/g, '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_GHL_WEBHOOK_HOSTS.has(host)) return null;
    if (!parsed.pathname || parsed.pathname === '/') return null;
    if (host === 'services.leadconnectorhq.com' && !parsed.pathname.startsWith('/hooks/')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function getGhlConfig(): GhlConfigState {
  const apiKey = (process.env.GHL_API_KEY || '').trim();
  const locationId = (process.env.GHL_LOCATION_ID || '').trim();
  const envWebhook = validateGhlWebhookUrl(process.env.GHL_WEBHOOK_URL || '');
  const sessionWebhook = validateGhlWebhookUrl(runtimeGhlWebhookUrl);

  if (apiKey && locationId) {
    return {
      mode: 'api_v2',
      webhookSource: envWebhook ? 'env' : sessionWebhook ? 'session' : 'none',
      apiKey,
      locationId,
      webhookUrl: envWebhook || sessionWebhook || '',
    };
  }
  if (envWebhook) {
    return {
      mode: 'webhook',
      webhookSource: 'env',
      apiKey: '',
      locationId: '',
      webhookUrl: envWebhook,
    };
  }
  if (sessionWebhook) {
    return {
      mode: 'webhook',
      webhookSource: 'session',
      apiKey: '',
      locationId: '',
      webhookUrl: sessionWebhook,
    };
  }
  return {
    mode: 'unconfigured',
    webhookSource: 'none',
    apiKey: '',
    locationId: '',
    webhookUrl: '',
  };
}

interface LeadPayload {
  referenceId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  productInterest: string;
  message: string;
  status?: string;
}

function sanitizeLeadPayload(body: unknown): { data?: LeadPayload; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request body.' };
  }
  const b = body as Record<string, unknown>;
  const referenceId = typeof b.referenceId === 'string' ? b.referenceId.trim() : '';
  const firstName = typeof b.firstName === 'string' ? b.firstName.trim() : '';
  const lastName = typeof b.lastName === 'string' ? b.lastName.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim() : '';
  const phone = typeof b.phone === 'string' ? b.phone.trim() : '';
  const company = typeof b.company === 'string' ? b.company.trim() : '';
  const productInterest = typeof b.productInterest === 'string' ? b.productInterest.trim() : '';
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  const status = typeof b.status === 'string' ? b.status.trim() : 'new';

  if (!/^SPL-[0-9]{6}$/.test(referenceId)) {
    return { error: 'Invalid reference ID format.' };
  }
  if (firstName.length < 2 || firstName.length > 60) {
    return { error: 'First name must be 2 to 60 characters.' };
  }
  if (lastName.length < 2 || lastName.length > 60) {
    return { error: 'Last name must be 2 to 60 characters.' };
  }
  if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { error: 'Invalid email address.' };
  }
  if (phone.length > 30 || (phone.length > 0 && !/^\+?[0-9\s().-]+$/.test(phone))) {
    return { error: 'Invalid phone number.' };
  }
  if (company.length > 100) {
    return { error: 'Company name exceeds limit.' };
  }
  if (!ALLOWED_PRODUCTS.has(productInterest)) {
    return { error: 'Invalid product interest.' };
  }
  if (message.length > 1000) {
    return { error: 'Message exceeds limit.' };
  }

  return {
    data: {
      referenceId,
      firstName,
      lastName,
      email,
      phone,
      company,
      productInterest,
      message,
      status,
    },
  };
}

function slugifyTag(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildGhlWebhookPayload(
  lead: LeadPayload,
  event: 'consultation_inquiry' | 'test_connection'
): Record<string, unknown> {
  const fullName = `${lead.firstName} ${lead.lastName}`.trim();
  const tags = [
    'smart-power-living',
    event === 'test_connection' ? 'webhook-test' : 'website-inquiry',
    slugifyTag(lead.productInterest),
  ].filter(Boolean);
  const submittedAt = new Date().toISOString();

  return {
    event,
    source: 'SMART Power Living Website',
    reference_id: lead.referenceId,
    referenceId: lead.referenceId,
    first_name: lead.firstName,
    firstName: lead.firstName,
    last_name: lead.lastName,
    lastName: lead.lastName,
    full_name: fullName,
    fullName,
    name: fullName,
    email: lead.email,
    phone: lead.phone,
    company_name: lead.company,
    companyName: lead.company,
    product_interest: lead.productInterest,
    productInterest: lead.productInterest,
    message: lead.message,
    status: lead.status || 'new',
    tags,
    tags_csv: tags.join(','),
    submitted_at: submittedAt,
    submittedAt,
  };
}

async function postToGhlWebhook(
  webhookUrl: string,
  payload: Record<string, unknown>
): Promise<{ status: number; trackingId: string }> {
  const webhookRes = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify(payload),
  });

  if (!webhookRes.ok) {
    throw new Error(`GoHighLevel webhook returned HTTP ${webhookRes.status}.`);
  }

  let trackingId = '';
  try {
    const json = (await webhookRes.json()) as { id?: string; traceId?: string };
    if (typeof json.id === 'string' && json.id.trim()) {
      trackingId = json.id.trim();
    } else if (typeof json.traceId === 'string' && json.traceId.trim()) {
      trackingId = json.traceId.trim();
    }
  } catch {
    // Non-JSON 2xx responses are valid for GHL webhook triggers
  }

  return { status: webhookRes.status, trackingId };
}

async function pushLeadToGoHighLevel(
  lead: LeadPayload,
  cfg: GhlConfigState
): Promise<{ contactId: string; mode: 'api_v2' | 'webhook' }> {
  if (cfg.mode === 'api_v2') {
    const tags = ['smart-power-living', 'website-inquiry', slugifyTag(lead.productInterest)];

    const contactBody: Record<string, unknown> = {
      locationId: cfg.locationId,
      firstName: lead.firstName,
      lastName: lead.lastName,
      name: `${lead.firstName} ${lead.lastName}`,
      email: lead.email,
      source: 'SMART Power Living Website',
      tags,
    };

    if (lead.phone) contactBody.phone = lead.phone;
    if (lead.company) contactBody.companyName = lead.company;

    const upsertRes = await fetch(`${GHL_API_BASE}/contacts/upsert`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        Version: GHL_API_VERSION,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify(contactBody),
    });

    if (!upsertRes.ok) {
      const errText = await upsertRes.text();
      let detail = `GoHighLevel API returned HTTP ${upsertRes.status}.`;
      try {
        const parsed = JSON.parse(errText) as { message?: string | string[] };
        if (Array.isArray(parsed.message)) {
          detail = parsed.message.join('; ');
        } else if (typeof parsed.message === 'string') {
          detail = parsed.message;
        }
      } catch {
        // Keep generic HTTP error
      }
      throw new Error(detail);
    }

    const upsertJson = (await upsertRes.json()) as {
      contact?: { id?: string };
      id?: string;
    };
    const contactId = upsertJson.contact?.id || upsertJson.id || `ghl-${lead.referenceId}`;

    // Append inquiry details & reference ID as a contact note in GoHighLevel
    if (contactId && !contactId.startsWith('ghl-')) {
      const noteLines = [
        `SMART Power Living Consultation Inquiry (${lead.referenceId})`,
        `Product Interest: ${lead.productInterest}`,
        lead.company ? `Company: ${lead.company}` : '',
        lead.message ? `Message: ${lead.message}` : '',
      ].filter(Boolean);

      try {
        await fetch(
          `${GHL_API_BASE}/contacts/${encodeURIComponent(contactId)}/notes`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${cfg.apiKey}`,
              Version: GHL_API_VERSION,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            redirect: 'error',
            signal: AbortSignal.timeout(10000),
            body: JSON.stringify({ body: noteLines.join('\n') }),
          }
        );
      } catch {
        // Non-fatal: contact itself was already upserted cleanly
      }
    }

    return { contactId: contactId.slice(0, 128), mode: 'api_v2' };
  }

  if (cfg.mode === 'webhook') {
    const payload = buildGhlWebhookPayload(lead, 'consultation_inquiry');
    const result = await postToGhlWebhook(cfg.webhookUrl, payload);
    const contactId = result.trackingId
      ? `webhook-${result.trackingId}`
      : `webhook-${lead.referenceId}`;
    return { contactId: contactId.slice(0, 128), mode: 'webhook' };
  }

  throw new Error('GoHighLevel credentials are not configured on the server.');
}

async function requireVerifiedAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (decoded.email_verified !== true || decoded.email !== ADMIN_EMAIL) {
      res.status(403).json({ error: 'Verified administrator access required.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

// Lightweight per-IP rate limiter for public lead auto-sync endpoint
const captureBuckets = new Map<string, { count: number; resetAt: number }>();
const CAPTURE_WINDOW_MS = 10 * 60 * 1000;
const CAPTURE_MAX_REQUESTS = 8;

function checkCaptureRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = captureBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    captureBuckets.set(ip, { count: 1, resetAt: now + CAPTURE_WINDOW_MS });
    return true;
  }
  if (entry.count >= CAPTURE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  const SAMPLE_TEST_LEAD: LeadPayload = {
    referenceId: 'SPL-000001',
    firstName: 'Sample',
    lastName: 'Lead',
    email: 'sample.lead@smartpowerliving.com',
    phone: '+63 917 000 0000',
    company: 'SMART Power Living Test Facility',
    productInterest: 'Commercial Package',
    message:
      'Sample webhook payload from SMART Power Living Admin Lead Inbox for field mapping.',
    status: 'new',
  };

  // Admin: inspect whether GoHighLevel is configured (never exposes secret values or full webhook URL)
  app.get('/api/ghl/status', requireVerifiedAdmin, (_req: Request, res: Response) => {
    const cfg = getGhlConfig();
    let webhookHost = '';
    if (cfg.webhookUrl) {
      try {
        webhookHost = new URL(cfg.webhookUrl).hostname;
      } catch {
        webhookHost = '';
      }
    }
    res.json({
      configured: cfg.mode !== 'unconfigured',
      mode: cfg.mode,
      webhookSource: cfg.webhookSource,
      webhookHost,
      hasApiKey: Boolean(process.env.GHL_API_KEY?.trim()),
      hasLocationId: Boolean(process.env.GHL_LOCATION_ID?.trim()),
      hasValidWebhookUrl: Boolean(cfg.webhookUrl),
    });
  });

  // Admin: connect a validated GoHighLevel Inbound Webhook URL in server memory and send an immediate test payload
  app.post(
    '/api/ghl/webhook-config',
    requireVerifiedAdmin,
    async (req: Request, res: Response) => {
      const body = req.body as { webhookUrl?: unknown; sendTest?: unknown };
      const rawUrl = typeof body?.webhookUrl === 'string' ? body.webhookUrl : '';
      const validUrl = validateGhlWebhookUrl(rawUrl);

      if (!validUrl) {
        res.status(400).json({
          ok: false,
          error:
            'Invalid GoHighLevel webhook URL. Please paste the full HTTPS LeadConnector inbound webhook URL (for example, https://services.leadconnectorhq.com/hooks/...).',
        });
        return;
      }

      const sendTest = body?.sendTest !== false;
      const webhookHost = new URL(validUrl).hostname;

      if (sendTest) {
        try {
          const result = await postToGhlWebhook(
            validUrl,
            buildGhlWebhookPayload(SAMPLE_TEST_LEAD, 'test_connection')
          );
          runtimeGhlWebhookUrl = validUrl;
          res.json({
            ok: true,
            mode: 'webhook',
            webhookSource: 'session',
            webhookHost,
            message: `Webhook connected and test payload delivered (HTTP ${result.status}). In GoHighLevel, click "Check for new requests" under Mapping Reference to select the sample payload.`,
          });
          return;
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Could not deliver test request to that GoHighLevel webhook URL.';
          res.status(502).json({ ok: false, error: message });
          return;
        }
      }

      runtimeGhlWebhookUrl = validUrl;
      res.json({
        ok: true,
        mode: 'webhook',
        webhookSource: 'session',
        webhookHost,
        message: 'GoHighLevel inbound webhook connected for this server session.',
      });
    }
  );

  // Admin: clear runtime session webhook URL
  app.delete('/api/ghl/webhook-config', requireVerifiedAdmin, (_req: Request, res: Response) => {
    runtimeGhlWebhookUrl = '';
    res.json({ ok: true });
  });

  // Admin: test live connectivity to GoHighLevel
  app.post('/api/ghl/test', requireVerifiedAdmin, async (_req: Request, res: Response) => {
    const cfg = getGhlConfig();
    if (cfg.mode === 'unconfigured') {
      res.status(400).json({
        ok: false,
        error:
          'GoHighLevel is not configured yet. Connect your Inbound Webhook URL below or add GHL_WEBHOOK_URL in Settings → Secrets.',
      });
      return;
    }

    if (cfg.mode === 'webhook') {
      try {
        const result = await postToGhlWebhook(
          cfg.webhookUrl,
          buildGhlWebhookPayload(SAMPLE_TEST_LEAD, 'test_connection')
        );
        res.json({
          ok: true,
          mode: 'webhook',
          message: `Test lead payload delivered to GoHighLevel webhook (HTTP ${result.status}). In GoHighLevel, click "Check for new requests" under Mapping Reference to select the payload.`,
        });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Could not reach the configured GoHighLevel webhook URL.';
        res.status(502).json({ ok: false, error: message });
      }
      return;
    }

    try {
      const locRes = await fetch(
        `${GHL_API_BASE}/locations/${encodeURIComponent(cfg.locationId)}`,
        {
          headers: {
            Authorization: `Bearer ${cfg.apiKey}`,
            Version: GHL_API_VERSION,
            Accept: 'application/json',
          },
          redirect: 'error',
          signal: AbortSignal.timeout(10000),
        }
      );

      if (!locRes.ok) {
        res.status(502).json({
          ok: false,
          error: `GoHighLevel rejected the credentials (HTTP ${locRes.status}). Check GHL_API_KEY scopes and GHL_LOCATION_ID.`,
        });
        return;
      }

      const locData = (await locRes.json()) as { location?: { name?: string } };
      res.json({
        ok: true,
        mode: 'api_v2',
        locationName: locData.location?.name || 'Connected Sub-Account',
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Could not reach GoHighLevel servers. Please retry in a moment.',
      });
    }
  });

  // Admin: sync a saved inquiry from Firestore into GoHighLevel CRM
  app.post('/api/ghl/sync-lead', requireVerifiedAdmin, async (req: Request, res: Response) => {
    const cfg = getGhlConfig();
    if (cfg.mode === 'unconfigured') {
      res.status(400).json({
        ok: false,
        error:
          'GoHighLevel is not configured yet. Add GHL_API_KEY and GHL_LOCATION_ID (or GHL_WEBHOOK_URL) in Settings → Secrets.',
      });
      return;
    }

    const parsed = sanitizeLeadPayload(req.body);
    if (!parsed.data) {
      res.status(400).json({ ok: false, error: parsed.error || 'Invalid lead payload.' });
      return;
    }

    try {
      const result = await pushLeadToGoHighLevel(parsed.data, cfg);
      res.json({ ok: true, mode: result.mode, contactId: result.contactId });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to sync lead to GoHighLevel.';
      res.status(502).json({ ok: false, error: message });
    }
  });

  // Public: non-blocking automatic GoHighLevel capture immediately after Firestore submission
  app.post('/api/ghl/capture', async (req: Request, res: Response) => {
    const cfg = getGhlConfig();
    if (cfg.mode === 'unconfigured') {
      res.json({ ok: false, configured: false });
      return;
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkCaptureRateLimit(ip)) {
      res.status(429).json({ ok: false, error: 'Too many requests.' });
      return;
    }

    const parsed = sanitizeLeadPayload(req.body);
    if (!parsed.data) {
      res.status(400).json({ ok: false, error: parsed.error || 'Invalid lead payload.' });
      return;
    }

    try {
      const result = await pushLeadToGoHighLevel(parsed.data, cfg);
      res.json({ ok: true, configured: true, mode: result.mode, contactId: result.contactId });
    } catch {
      res.status(502).json({ ok: false, configured: true, error: 'GHL auto-sync deferred.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Power Living server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
