import type { AssessmentAnswers, ProgrammeId } from '../types/funnel';

const CAREER_TO_PROGRAMME: Record<string, ProgrammeId> = {
  'Film Director': 'pof',
  'Assistant Director': 'pof',
  'Producer / Film Production': 'pof',
  'Cinematographer / DOP': 'cinematography',
  'Independent Filmmaker / Content Creator': 'advance',
  Screenwriter: 'guidance',
  Editor: 'guidance',
  'Still exploring': 'guidance',
};

export function recommendProgramme(answers: AssessmentAnswers): ProgrammeId {
  const interest = answers.career_interest ?? '';
  return CAREER_TO_PROGRAMME[interest] ?? 'guidance';
}

export function resolveSelectedProgramme(answers: AssessmentAnswers): {
  recommended: ProgrammeId;
  selected: ProgrammeId;
  isOverridden: boolean;
} {
  const recommended = recommendProgramme(answers);
  const selected = answers.selected_programme ?? recommended;
  return {
    recommended,
    selected,
    isOverridden: selected !== recommended,
  };
}
