import { describe, expect, it } from 'vitest';
import type { AssessmentAnswers } from '../../types/funnel';
import { recommendProgramme, resolveSelectedProgramme } from '../recommender';
import { evaluateApplication } from '../scorer';

const basePoFAnswers: AssessmentAnswers = {
  career_interest: 'Film Director',
  career_commitment: 'Full-time professional career', // 15
  financial_readiness: 'Full fee', // 35
  decision_maker: 'Self',
  decision_readiness: 'ready', // 10
  joining_timeline: 'Immediately', // 25
  schedule_fit: 'Confirmed', // 15
};

describe('Programme Recommender', () => {
  it('recommends PoF for Director, AD, and Producer', () => {
    expect(recommendProgramme({ career_interest: 'Film Director' })).toBe('pof');
    expect(recommendProgramme({ career_interest: 'Assistant Director' })).toBe('pof');
    expect(recommendProgramme({ career_interest: 'Producer / Film Production' })).toBe('pof');
  });

  it('recommends Cinematography for DOP', () => {
    expect(recommendProgramme({ career_interest: 'Cinematographer / DOP' })).toBe('cinematography');
  });

  it('recommends Advance for Independent Filmmaker / Content Creator', () => {
    expect(
      recommendProgramme({ career_interest: 'Independent Filmmaker / Content Creator' })
    ).toBe('advance');
  });

  it('recommends Guidance for Screenwriter, Editor, and Still exploring', () => {
    expect(recommendProgramme({ career_interest: 'Screenwriter' })).toBe('guidance');
    expect(recommendProgramme({ career_interest: 'Editor' })).toBe('guidance');
    expect(recommendProgramme({ career_interest: 'Still exploring' })).toBe('guidance');
  });

  it('respects user programme override', () => {
    const res = resolveSelectedProgramme({
      career_interest: 'Screenwriter',
      selected_programme: 'pof',
    });
    expect(res.recommended).toBe('guidance');
    expect(res.selected).toBe('pof');
    expect(res.isOverridden).toBe(true);
  });
});

describe('Server Scoring & Routing Engine', () => {
  it('routes a 100/100 applicant to hot with Result A', () => {
    const res = evaluateApplication(basePoFAnswers);
    expect(res.qualification.score_total).toBe(100);
    expect(res.qualification.lead_category).toBe('hot');
    expect(res.resultTemplate).toBe('A_hot');
  });

  it('handles 79 vs 80 boundary with hot gates met', () => {
    // 30 (EMI) + 20 (30d) + 15 (pro) + 8 (schedule confirm) + 6 (pending) = 79 -> warm
    const score79 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Instalment / EMI', // 30
      joining_timeline: 'Within 30 days', // 20
      schedule_fit: 'Need to confirm', // 8
      decision_readiness: 'pending', // 6
      // 30 + 20 + 15 + 8 + 6 = 79
    });
    expect(score79.qualification.score_total).toBe(79);
    expect(score79.qualification.lead_category).toBe('warm');

    // Change decision_readiness to ready (+4 -> 83) -> hot
    const score83 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Instalment / EMI', // 30
      joining_timeline: 'Within 30 days', // 20
      schedule_fit: 'Need to confirm', // 8
      decision_readiness: 'ready', // 10
      // 30 + 20 + 15 + 8 + 10 = 83
    });
    expect(score83.qualification.score_total).toBe(83);
    expect(score83.qualification.lead_category).toBe('hot');

    // Exact 80: 35 + 20 + 15 + 8 + 2 = 80
    const score80 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Full fee', // 35
      joining_timeline: 'Within 30 days', // 20
      career_commitment: 'Full-time professional career', // 15
      schedule_fit: 'Need to confirm', // 8
      decision_readiness: 'unavailable', // 2
    });
    expect(score80.qualification.score_total).toBe(80);
    expect(score80.qualification.lead_category).toBe('hot');
  });

  it('routes 80+ failing hot gates (timeline < 20 or finance < 20) to warm', () => {
    // 35 (Full fee) + 12 (1-3m, <20!) + 15 (pro) + 15 (confirmed) + 10 (ready) = 87
    const res = evaluateApplication({
      ...basePoFAnswers,
      joining_timeline: '1–3 months',
    });
    expect(res.qualification.score_total).toBe(87);
    expect(res.qualification.lead_category).toBe('warm');
    expect(res.resultTemplate).toBe('B_warm_nurture');
  });

  it('handles 59 vs 60 boundary', () => {
    // 20 (family) + 12 (1-3m) + 15 (pro) + 8 (confirm) + 6 (pending) = 61
    // 20 (family) + 12 (1-3m) + 12 (indep) + 8 (confirm) + 6 (pending) = 58
    // 20 (family) + 12 (1-3m) + 5 (hobby) + 15 (confirmed) + 6 (pending) = 58
    // 30 (EMI) + 12 (1-3m) + 5 (hobby) + 8 (confirm) + 2 (unavail) = 57
    // 20 (family) + 5 (3-6m) + 15 (pro) + 15 (confirmed) + 6 (pending) = 61
    // Exact 60: 20 (family) + 5 (3-6m) + 15 (pro) + 15 (confirmed) + 2 (unavail) = 57
    // Exact 60: 30 (EMI) + 5 (3-6m) + 15 (pro) + 8 (confirm) + 2 (unavail) = 60
    const score60 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Instalment / EMI', // 30
      joining_timeline: '3–6 months', // 5
      career_commitment: 'Full-time professional career', // 15
      schedule_fit: 'Need to confirm', // 8
      decision_readiness: 'unavailable', // 2
    });
    expect(score60.qualification.score_total).toBe(60);
    expect(score60.qualification.lead_category).toBe('warm');

    // 59: 10 (scholarship) + 20 (30d) + 12 (indep) + 15 (confirmed) + 2 (unavail) = 59
    const score59 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Need financial assistance / scholarship', // 10
      joining_timeline: 'Within 30 days', // 20
      career_commitment: 'Independent filmmaker', // 12
      schedule_fit: 'Confirmed', // 15
      decision_readiness: 'unavailable', // 2
    });
    expect(score59.qualification.score_total).toBe(59);
    expect(score59.qualification.lead_category).toBe('nurture');
  });

  it('handles 39 vs 40 boundary', () => {
    // 10 (scholarship) + 5 (3-6m) + 15 (pro) + 8 (confirm) + 2 (unavail) = 40
    const score40 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Need financial assistance / scholarship', // 10
      joining_timeline: '3–6 months', // 5
      career_commitment: 'Full-time professional career', // 15
      schedule_fit: 'Need to confirm', // 8
      decision_readiness: 'unavailable', // 2
    });
    expect(score40.qualification.score_total).toBe(40);
    expect(score40.qualification.lead_category).toBe('nurture');

    // 39: 10 (scholarship) + 0 (info) + 12 (indep) + 15 (confirmed) + 2 (unavail) = 39
    const score39 = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Need financial assistance / scholarship', // 10
      joining_timeline: 'Only gathering information', // 0
      career_commitment: 'Independent filmmaker', // 12
      schedule_fit: 'Confirmed', // 15
      decision_readiness: 'unavailable', // 2
    });
    expect(score39.qualification.score_total).toBe(39);
    expect(score39.qualification.lead_category).toBe('free_only');
    expect(score39.resultTemplate).toBe('C_free_learning');
  });

  it('applies finance <= 5 override even when total >= 40', () => {
    // 5 (not ready) + 25 (Immediate) + 15 (pro) + 15 (confirmed) + 10 (ready) = 70
    const res = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Interested but not financially ready', // 5
    });
    expect(res.qualification.score_total).toBe(70);
    expect(res.qualification.lead_category).toBe('nurture');
    expect(res.resultTemplate).toBe('B_warm_nurture');

    const freeOnly = evaluateApplication({
      ...basePoFAnswers,
      financial_readiness: 'Free learning only', // 0
    });
    expect(freeOnly.qualification.lead_category).toBe('nurture');
    expect(freeOnly.resultTemplate).toBe('C_free_learning');
  });

  it('applies hybrid incompatibility override over high total score', () => {
    // Cinematography (hybrid) with Online only -> compatibility = 0 -> alternative
    const res = evaluateApplication({
      ...basePoFAnswers,
      career_interest: 'Cinematographer / DOP',
      bootcamp_availability: 'Online only',
    });
    expect(res.qualification.score_components.compatibility).toBe(0);
    expect(res.qualification.score_total).toBe(85);
    expect(res.qualification.lead_category).toBe('alternative');
    expect(res.resultTemplate).toBe('alternative');
  });

  it('marks missing required answers as incomplete rather than zero-scored', () => {
    const res = evaluateApplication({
      career_interest: 'Cinematographer / DOP',
      financial_readiness: 'Full fee',
    });
    expect(res.qualification.lead_category).toBe('incomplete');
    expect(res.qualification.score_total).toBeNull();
    expect(res.qualification.incomplete_fields).toContain('bootcamp_availability');
  });
});
