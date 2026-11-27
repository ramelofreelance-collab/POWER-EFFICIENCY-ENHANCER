import { auth } from './firebase';

export interface GhlStatusResponse {
  configured: boolean;
  mode: 'api_v2' | 'webhook' | 'unconfigured';
  webhookSource?: 'env' | 'session' | 'none';
  webhookHost?: string;
  hasApiKey: boolean;
  hasLocationId: boolean;
  hasValidWebhookUrl: boolean;
}

export interface GhlLeadInput {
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

async function getAdminAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google first.');
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function fetchGhlStatus(): Promise<GhlStatusResponse> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch('/api/ghl/status', { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || 'Could not check GoHighLevel connection status.');
  }
  return res.json();
}

export async function connectGhlWebhook(
  webhookUrl: string,
  sendTest = true
): Promise<{
  ok: boolean;
  mode: 'webhook';
  webhookSource: 'session';
  webhookHost: string;
  message: string;
}> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch('/api/ghl/webhook-config', {
    method: 'POST',
    headers,
    body: JSON.stringify({ webhookUrl, sendTest }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Could not connect that GoHighLevel webhook URL.');
  }
  return data;
}

export async function disconnectRuntimeGhlWebhook(): Promise<void> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch('/api/ghl/webhook-config', {
    method: 'DELETE',
    headers,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || 'Could not disconnect the webhook.');
  }
}

export async function testGhlConnection(): Promise<{
  ok: boolean;
  mode?: string;
  locationName?: string;
  message?: string;
  error?: string;
}> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch('/api/ghl/test', { method: 'POST', headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'GoHighLevel connection test failed.');
  }
  return data;
}

export async function syncLeadToGhl(lead: GhlLeadInput): Promise<{
  ok: boolean;
  mode: 'api_v2' | 'webhook';
  contactId: string;
}> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch('/api/ghl/sync-lead', {
    method: 'POST',
    headers,
    body: JSON.stringify(lead),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to sync lead to GoHighLevel.');
  }
  return data;
}

/**
 * Best-effort automatic capture to GoHighLevel immediately after a public visitor
 * submits the consultation form (never blocks or fails the Firestore save).
 */
export async function captureLeadToGhl(
  lead: GhlLeadInput
): Promise<{ ok: boolean; contactId?: string }> {
  try {
    const res = await fetch('/api/ghl/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      contactId?: string;
    };
    return { ok: Boolean(data?.ok), contactId: data?.contactId };
  } catch {
    return { ok: false };
  }
}
