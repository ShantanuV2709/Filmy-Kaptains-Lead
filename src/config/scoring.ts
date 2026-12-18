/**
 * SERVER-SIDE ONLY: Scoring weights, thresholds, and routing rules.
 * Never import this module into client-side React components or browser bundles.
 * Source of truth: Filmy_Kaptains_Web_Developer_Funnel_Brief.pdf (pp. 7–8).
 */

export const SCORE_VERSION = '2026-12-v1';

export const SCORING_WEIGHTS = {
  financial: {
    'Full fee': 35,
    'Instalment / EMI': 30,
    'Discuss with family': 20,
    'Need financial assistance / scholarship': 10,
    'Interested but not financially ready': 5,
    'Free learning only': 0,
  } as Record<string, number>,

  timeline: {
    Immediately: 25,
    'Within 30 days': 20,
    '1–3 months': 12,
    '3–6 months': 5,
    'Only gathering information': 0,
  } as Record<string, number>,

  commitment: {
    'Full-time professional career': 15,
    'Transition from current career': 15,
    'Upgrade existing skills': 15,
    'Independent filmmaker': 12,
    Hobby: 5,
    'Just exploring': 2,
  } as Record<string, number>,

  decisionReadiness: {
    ready: 10,
    pending: 6,
    unavailable: 2,
  },

  compatibility: {
    available_suitable: 15,
    needs_confirmation: 8,
    incompatible: 0,
  },
} as const;

export const ROUTING_THRESHOLDS = {
  hotTotalMin: 80,
  hotFinanceMin: 20,
  hotTimelineMin: 20,
  warmTotalMin: 60,
  nurtureTotalMin: 40,
  financeLongTermNurtureMax: 5,
} as const;
