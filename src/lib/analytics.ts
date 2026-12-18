/**
 * Meta Pixel + Conversions API-ready analytics module.
 * - Uses shared event_id for browser/server deduplication.
 * - Honours consent before firing marketing/lead events.
 * - NEVER transmits financial_readiness, motivation, or personal scores.
 * - Supports local debug logging (?debug_analytics=1 or VITE_ANALYTICS_DEBUG=true).
 */

export type FunnelEventName =
  | 'PageView'
  | 'AssessmentStarted'
  | 'Lead'
  | 'ProgrammeFeesViewed'
  | 'AssessmentCompleted'
  | 'QualifiedLead'
  | 'Schedule'
  | 'ApplicationFeePaid' // Placeholder for optional deposit test
  | 'Purchase'; // Placeholder for admission payment

const STANDARD_META_EVENTS = new Set<FunnelEventName>([
  'PageView',
  'Lead',
  'Schedule',
  'Purchase',
]);

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    __fkAnalyticsLog?: Array<{
      eventName: FunnelEventName;
      eventId: string;
      params: Record<string, unknown>;
      timestamp: string;
    }>;
  }
}

function isDebugEnabled(): boolean {
  if (import.meta.env.VITE_ANALYTICS_DEBUG === 'true') return true;
  if (typeof window !== 'undefined') {
    return new URLSearchParams(window.location.search).get('debug_analytics') === '1';
  }
  return false;
}

export function trackFunnelEvent(
  eventName: FunnelEventName,
  options: {
    eventId: string;
    consentGranted?: boolean;
    params?: Record<string, string | number | boolean | undefined>;
  }
): void {
  const { eventId, consentGranted = true, params = {} } = options;

  // Strip any accidental sensitive keys
  const safeParams: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (
      k.includes('financial') ||
      k.includes('motivation') ||
      k.includes('score') ||
      k.includes('email') ||
      k.includes('phone')
    ) {
      continue;
    }
    if (v !== undefined) safeParams[k] = v;
  }

  if (typeof window !== 'undefined') {
    window.__fkAnalyticsLog = window.__fkAnalyticsLog ?? [];
    window.__fkAnalyticsLog.push({
      eventName,
      eventId,
      params: safeParams,
      timestamp: new Date().toISOString(),
    });
  }

  if (isDebugEnabled()) {
    console.info('[FK_ANALYTICS_DEBUG]', {
      eventName,
      eventId,
      consentGranted,
      params: safeParams,
    });
  }

  // Require consent for user-linked events beyond anonymous PageView/AssessmentStarted
  if (!consentGranted && eventName !== 'PageView' && eventName !== 'AssessmentStarted') {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    const method = STANDARD_META_EVENTS.has(eventName) ? 'track' : 'trackCustom';
    window.fbq(method, eventName, safeParams, { eventID: eventId });
  }
}
