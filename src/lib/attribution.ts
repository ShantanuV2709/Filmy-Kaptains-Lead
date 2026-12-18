import type { AttributionData } from '../types/funnel';

const ATTRIBUTION_KEY = 'fk_attribution_v1';

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'campaign_id',
  'adset_id',
  'ad_id',
] as const;

export function captureAttribution(landingVariant: string): AttributionData {
  const params = new URLSearchParams(window.location.search);
  const currentTouch: Record<string, string> = {};

  for (const key of UTM_KEYS) {
    const val = params.get(key);
    if (val) currentTouch[key] = val;
  }

  let storedFirstTouch: Record<string, string> | null = null;
  try {
    const raw = localStorage.getItem(ATTRIBUTION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { first_touch?: Record<string, string> };
      storedFirstTouch = parsed.first_touch ?? null;
    }
  } catch {
    storedFirstTouch = null;
  }

  const firstTouch = storedFirstTouch ?? {
    ...currentTouch,
    captured_at: new Date().toISOString(),
  };

  const data: AttributionData = {
    utm_source: currentTouch.utm_source ?? firstTouch.utm_source,
    utm_medium: currentTouch.utm_medium ?? firstTouch.utm_medium,
    utm_campaign: currentTouch.utm_campaign ?? firstTouch.utm_campaign,
    utm_content: currentTouch.utm_content ?? firstTouch.utm_content,
    utm_term: currentTouch.utm_term ?? firstTouch.utm_term,
    campaign_id: currentTouch.campaign_id ?? firstTouch.campaign_id,
    adset_id: currentTouch.adset_id ?? firstTouch.adset_id,
    ad_id: currentTouch.ad_id ?? firstTouch.ad_id,
    landing_variant: params.get('variant') ?? landingVariant,
    first_touch: firstTouch,
    last_touch: {
      ...currentTouch,
      captured_at: new Date().toISOString(),
    },
  };

  try {
    localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify({ first_touch: firstTouch }));
  } catch {
    // Ignore storage quota errors
  }

  return data;
}
