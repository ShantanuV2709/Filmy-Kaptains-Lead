import type { ApplicationPayload, ServerQualificationRecord } from '../../src/types/funnel';

export interface CrmSyncRecord {
  application_id: string;
  phone_e164?: string;
  stage: ApplicationPayload['stage'];
  payload: ApplicationPayload;
  qualification?: ServerQualificationRecord;
  updated_at: string;
}

// In-memory store for local dev / single-instance deduplication & resume lookup
const applicationStore = new Map<string, CrmSyncRecord>();
const phoneIndex = new Map<string, string>();
const processedIdempotencyKeys = new Set<string>();

export function getStoredApplication(applicationId: string): CrmSyncRecord | undefined {
  return applicationStore.get(applicationId);
}

export function findApplicationByPhone(phoneE164: string): string | undefined {
  return phoneIndex.get(phoneE164);
}

async function postWithRetry(
  url: string,
  body: unknown,
  headers: Record<string, string>,
  retries = 2
): Promise<{ ok: boolean; status: number }> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
      });
      if (res.ok) return { ok: true, status: res.status };
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
    }
  }
  console.error('[CRM_SYNC_FAILURE]', { url, error: String(lastError) });
  return { ok: false, status: 502 };
}

async function alertStaffOnFailure(applicationId: string, reason: string): Promise<void> {
  const alertUrl = process.env.ALERT_WEBHOOK_URL;
  console.error('[STAFF_ALERT_HOOK]', { applicationId, reason, alertConfigured: Boolean(alertUrl) });
  if (!alertUrl) return;
  try {
    await fetch(alertUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `Filmy Kaptains CRM sync failed for application ${applicationId}: ${reason}`,
      }),
    });
  } catch {
    // Do not throw from alert hook
  }
}

export async function syncToCrm(record: CrmSyncRecord, idempotencyKey: string): Promise<{
  deduped: boolean;
  synced: boolean;
}> {
  if (processedIdempotencyKeys.has(idempotencyKey)) {
    return { deduped: true, synced: true };
  }

  applicationStore.set(record.application_id, record);
  if (record.phone_e164) {
    phoneIndex.set(record.phone_e164, record.application_id);
  }
  processedIdempotencyKeys.add(idempotencyKey);

  const webhookUrl = process.env.CRM_WEBHOOK_URL;
  if (!webhookUrl) {
    // Stubbed mode when CRM_WEBHOOK_URL is not configured
    return { deduped: false, synced: true };
  }

  const secret = process.env.CRM_WEBHOOK_SECRET ?? '';
  const result = await postWithRetry(
    webhookUrl,
    {
      ...record,
      idempotency_key: idempotencyKey,
    },
    secret ? { 'x-fk-webhook-secret': secret } : {}
  );

  if (!result.ok) {
    await alertStaffOnFailure(record.application_id, `Webhook returned ${result.status}`);
    return { deduped: false, synced: false };
  }

  return { deduped: false, synced: true };
}
