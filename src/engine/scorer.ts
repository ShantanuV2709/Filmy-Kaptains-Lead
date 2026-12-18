/**
 * SERVER-SIDE ONLY: Lead scoring & routing engine.
 * Never import into client bundles.
 */

import { PROGRAMMES } from '../config/programmes';
import { ROUTING_THRESHOLDS, SCORE_VERSION, SCORING_WEIGHTS } from '../config/scoring';
import type {
  AssessmentAnswers,
  ProgrammeId,
  ResultTemplateKey,
  ScoreComponents,
  ServerQualificationRecord,
} from '../types/funnel';
import { resolveSelectedProgramme } from './recommender';

export interface ScoringEvaluation {
  qualification: ServerQualificationRecord;
  resultTemplate: ResultTemplateKey;
  recommendedProgramme: ProgrammeId;
  selectedProgramme: ProgrammeId;
  encourageFamilyAttend: boolean;
}

function getMissingRequiredFields(
  answers: AssessmentAnswers,
  selectedProgramme: ProgrammeId
): string[] {
  const missing: string[] = [];
  if (!answers.career_commitment) missing.push('career_commitment');
  if (!answers.financial_readiness) missing.push('financial_readiness');
  if (!answers.decision_maker) missing.push('decision_maker');
  if (!answers.decision_readiness) missing.push('decision_readiness');
  if (!answers.joining_timeline) missing.push('joining_timeline');
  if (!answers.schedule_fit) missing.push('schedule_fit');

  const programme = PROGRAMMES[selectedProgramme];
  if (programme?.requiresMumbaiBootcamp && !answers.bootcamp_availability) {
    missing.push('bootcamp_availability');
  }
  return missing;
}

function computeCompatibility(
  answers: AssessmentAnswers,
  selectedProgramme: ProgrammeId
): number {
  const programme = PROGRAMMES[selectedProgramme];
  const scheduleFit = answers.schedule_fit;
  const bootcamp = answers.bootcamp_availability;

  if (scheduleFit === 'Not compatible') {
    return SCORING_WEIGHTS.compatibility.incompatible;
  }

  if (programme?.requiresMumbaiBootcamp && bootcamp === 'Online only') {
    return SCORING_WEIGHTS.compatibility.incompatible;
  }

  if (
    scheduleFit === 'Need to confirm' ||
    (programme?.requiresMumbaiBootcamp &&
      (bootcamp === 'Need to confirm' || bootcamp === 'Need accommodation support'))
  ) {
    return SCORING_WEIGHTS.compatibility.needs_confirmation;
  }

  return SCORING_WEIGHTS.compatibility.available_suitable;
}

function computeDecisionReadiness(answers: AssessmentAnswers): number {
  const val = answers.decision_readiness;
  if (val === 'ready') return SCORING_WEIGHTS.decisionReadiness.ready;
  if (val === 'pending') return SCORING_WEIGHTS.decisionReadiness.pending;
  return SCORING_WEIGHTS.decisionReadiness.unavailable;
}

export function evaluateApplication(answers: AssessmentAnswers): ScoringEvaluation {
  const { recommended, selected } = resolveSelectedProgramme(answers);
  const encourageFamilyAttend =
    answers.decision_maker === 'Parents / family' ||
    answers.decision_maker === 'Joint decision';

  const missingFields = getMissingRequiredFields(answers, selected);

  // Missing required answers remain incomplete, never zero-scored.
  if (missingFields.length > 0) {
    return {
      qualification: {
        score_total: null,
        score_components: {},
        score_version: SCORE_VERSION,
        lead_category: 'incomplete',
        eligibility_reason: `Incomplete: missing ${missingFields.join(', ')}`,
        incomplete_fields: missingFields,
      },
      resultTemplate: 'B_warm_nurture',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  const financial = SCORING_WEIGHTS.financial[answers.financial_readiness!] ?? 0;
  const timeline = SCORING_WEIGHTS.timeline[answers.joining_timeline!] ?? 0;
  const commitment = SCORING_WEIGHTS.commitment[answers.career_commitment!] ?? 0;
  const compatibility = computeCompatibility(answers, selected);
  const decision_readiness = computeDecisionReadiness(answers);

  const components: ScoreComponents = {
    financial,
    timeline,
    commitment,
    compatibility,
    decision_readiness,
  };

  const total =
    financial + timeline + commitment + compatibility + decision_readiness;

  // Routing order: FIRST MATCH WINS (PDF p.7)
  if (compatibility === 0) {
    return {
      qualification: {
        score_total: total,
        score_components: components,
        score_version: SCORE_VERSION,
        lead_category: 'alternative',
        eligibility_reason: 'Compatibility = 0: Alternative programme / manual guidance',
      },
      resultTemplate: 'alternative',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  if (financial <= ROUTING_THRESHOLDS.financeLongTermNurtureMax) {
    return {
      qualification: {
        score_total: total,
        score_components: components,
        score_version: SCORE_VERSION,
        lead_category: 'nurture',
        eligibility_reason: 'Financial score <= 5: Long-term nurture; no priority call',
      },
      resultTemplate: financial === 0 ? 'C_free_learning' : 'B_warm_nurture',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  if (
    total >= ROUTING_THRESHOLDS.hotTotalMin &&
    financial >= ROUTING_THRESHOLDS.hotFinanceMin &&
    timeline >= ROUTING_THRESHOLDS.hotTimelineMin
  ) {
    return {
      qualification: {
        score_total: total,
        score_components: components,
        score_version: SCORE_VERSION,
        lead_category: 'hot',
        eligibility_reason: 'Total >= 80 with finance >= 20 and timeline >= 20: Hot; priority booking',
      },
      resultTemplate: 'A_hot',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  if (total >= ROUTING_THRESHOLDS.warmTotalMin) {
    return {
      qualification: {
        score_total: total,
        score_components: components,
        score_version: SCORE_VERSION,
        lead_category: 'warm',
        eligibility_reason: 'Total >= 60 (including 80+ failing hot gates): Warm; clarify outstanding constraints',
      },
      resultTemplate: 'B_warm_nurture',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  if (total >= ROUTING_THRESHOLDS.nurtureTotalMin) {
    return {
      qualification: {
        score_total: total,
        score_components: components,
        score_version: SCORE_VERSION,
        lead_category: 'nurture',
        eligibility_reason: 'Total >= 40: Nurture; programme information',
      },
      resultTemplate: 'B_warm_nurture',
      recommendedProgramme: recommended,
      selectedProgramme: selected,
      encourageFamilyAttend,
    };
  }

  return {
    qualification: {
      score_total: total,
      score_components: components,
      score_version: SCORE_VERSION,
      lead_category: 'free_only',
      eligibility_reason: 'Total < 40: Low immediate intent; free resources',
    },
    resultTemplate: 'C_free_learning',
    recommendedProgramme: recommended,
    selectedProgramme: selected,
    encourageFamilyAttend,
  };
}
