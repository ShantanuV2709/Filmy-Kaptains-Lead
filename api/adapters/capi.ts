/**
 * Server-side Meta Conversions API (CAPI) adapter.
 * Uses shared event_id for browser/server deduplication.
 * NEVER transmits financial_readiness, motivation, or personal scores.
 */

export interface CapiEventInput {
  eventName: 'Lead' | 'AssessmentCompleted' | 'QualifiedLead' | 'Schedule';
  eventId: string;
  eventSourceUrl?: string;
  email?: string;
  phoneE164?: string;
}

export async function sendCapiEvent(input: CapiEventInput): Promise<{ sent: boolean; stubbed: boolean }> {
  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_TOKEN;

  if (!pixelId || !accessToken) {
    return { sent: false, stubbed: true };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: [
            {
              event_name: input.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: input.eventId,
              action_source: 'website',
              event_source_url: input.eventSourceUrl,
              user_data: {},
            },
          ],
        }),
      }
    );
    return { sent: res.ok, stubbed: false };
  } catch (err) {
    console.error('[CAPI_ERROR]', err);
    return { sent: false, stubbed: false };
  }
}
