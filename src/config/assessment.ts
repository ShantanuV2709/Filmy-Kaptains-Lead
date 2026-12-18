import type {
  ActId,
  AssessmentAnswers,
  ProgrammeId,
  ScreenId,
  VariantConfig,
} from '../types/funnel';

export const POLICY_VERSION = '2026-12-v1';

export const DEFAULT_VARIANT_CONFIG: VariantConfig = {
  assessmentLength: 'detailed',
  videoDurationVariant: '90_120',
  motivationRequired: true,
  bookingMode: 'free',
  grantScreenEnabled: false,
  depositFeatureEnabled: false,
};

export const APP_LINKS = {
  privacyNoticeUrl: '#privacy-notice', // [CLIENT TO CONFIRM: live privacy policy URL]
  freeLessonsUrl: 'https://www.youtube.com/@FilmyKaptains', // [CLIENT TO CONFIRM: 1000 Filmmaking Lessons URL]
  whatsappSupportNumber: '919999999999', // [CLIENT TO CONFIRM: official WhatsApp support number]
  calendlyUrl: 'https://calendly.com/filmy-kaptains/career-guidance', // [CLIENT TO CONFIRM: live Calendly URL]
  founderVideo: {
    '90_120': {
      videoUrl: '', // [CLIENT TO CONFIRM: MP4/HLS or unlisted YouTube embed URL]
      posterUrl: '', // [CLIENT TO CONFIRM: original set footage poster]
      captionsUrl: '', // [CLIENT TO CONFIRM: WebVTT captions file]
      durationLabel: '90–120 sec',
    },
    '60_90': {
      videoUrl: '', // [CLIENT TO CONFIRM: 60-90s A/B test video URL]
      posterUrl: '',
      captionsUrl: '',
      durationLabel: '60–90 sec',
    },
  },
};

export interface RevealContent {
  title: string;
  body: string;
  mappedProgramme?: ProgrammeId;
  tone?: 'info' | 'guidance' | 'clarification';
}

export interface OptionConfig {
  value: string;
  label: string;
  reveal?: RevealContent;
}

export type StepKind =
  | 'welcome'
  | 'single_choice'
  | 'multi_choice'
  | 'contact'
  | 'video'
  | 'programme_recommendation'
  | 'free_text'
  | 'result'
  | 'booking'
  | 'grant_stub'
  | 'deposit_stub';

export interface StepConfig {
  id: ScreenId;
  act: ActId;
  kind: StepKind;
  field?: keyof AssessmentAnswers;
  title: string;
  subtitle?: string;
  required: boolean;
  maxSelections?: number;
  minLength?: number;
  includeInShort: boolean;
  condition?: (answers: AssessmentAnswers, selectedProgramme: ProgrammeId, variants: VariantConfig) => boolean;
  options?: OptionConfig[];
  ctaLabel: string;
}

export const ACTS_META: Record<ActId, { label: string; order: number }> = {
  pre_production: { label: 'Pre-production', order: 1 },
  production: { label: 'Production', order: 2 },
  post: { label: 'Post', order: 3 },
};

export const OCCUPATION_OPTIONS = [
  'Student',
  'Working professional',
  'Freelancer',
  'Business owner',
  'Film industry',
  'Exploring opportunities',
] as const;

export const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+61', label: 'Australia (+61)' },
] as const;

export const VIDEO_CHAPTERS = [
  { time: '0–10s', seconds: 0, label: 'Career hook' },
  { time: '10–25s', seconds: 10, label: 'Aspiring filmmaker problems' },
  { time: '25–40s', seconds: 25, label: 'Founder introduction & credibility' },
  { time: '40–65s', seconds: 40, label: 'Learning methodology' },
  { time: '65–90s', seconds: 65, label: 'Mentors, equipment & bootcamps' },
  { time: '90–120s', seconds: 90, label: 'Expectations & invitation' },
] as const;

export const ASSESSMENT_STEPS: StepConfig[] = [
  {
    id: 'S01',
    act: 'pre_production',
    kind: 'welcome',
    title: 'Your filmmaking journey deserves a direction.',
    subtitle:
      'Filmmaking is more than creativity. It requires knowledge, practical experience, professional discipline and an understanding of how the film industry actually works. Complete this short assessment to discover which of our programmes aligns with your filmmaking ambitions.',
    required: false,
    includeInShort: true,
    ctaLabel: 'Begin My Assessment',
  },
  {
    id: 'S02',
    act: 'pre_production',
    kind: 'single_choice',
    field: 'career_interest',
    title: 'Which filmmaking profession are you most interested in pursuing?',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      {
        value: 'Film Director',
        label: 'Film Director',
        reveal: {
          title: 'On set: Film Director',
          body: 'Leads the creative vision from screenplay breakdown and visual language to guiding actors and departments through final delivery. [CLIENT TO CONFIRM] Recommended pathway: Process of Filmmaking (or Be the Captain Advance for extended hands-on projects).',
          mappedProgramme: 'pof',
        },
      },
      {
        value: 'Cinematographer / DOP',
        label: 'Cinematographer / DOP',
        reveal: {
          title: 'On set: Cinematographer / DOP',
          body: 'Designs lighting, framing, camera movement, and lens choices to translate script emotion into visual imagery. [CLIENT TO CONFIRM] Recommended pathway: Cinematography (Hybrid with Mumbai bootcamps).',
          mappedProgramme: 'cinematography',
        },
      },
      {
        value: 'Assistant Director',
        label: 'Assistant Director',
        reveal: {
          title: 'On set: Assistant Director',
          body: 'Runs set operations—script breakdowns, call sheets, scheduling, and coordinating departments so the shoot stays on time. [CLIENT TO CONFIRM] Recommended pathway: Process of Filmmaking.',
          mappedProgramme: 'pof',
        },
      },
      {
        value: 'Screenwriter',
        label: 'Screenwriter',
        reveal: {
          title: 'On set & prep: Screenwriter',
          body: 'Shapes story architecture, characters, and scene-by-scene screenplays that every department builds upon. [CLIENT TO CONFIRM] Since our core cohorts focus on direction, production, and cinematography, we will offer personalised guidance on your best next step.',
          mappedProgramme: 'guidance',
        },
      },
      {
        value: 'Producer / Film Production',
        label: 'Producer / Film Production',
        reveal: {
          title: 'On set: Producer / Film Production',
          body: 'Manages budgeting, crew assembly, logistics, schedules, and delivery from development through post-production. [CLIENT TO CONFIRM] Recommended pathway: Process of Filmmaking.',
          mappedProgramme: 'pof',
        },
      },
      {
        value: 'Editor',
        label: 'Editor',
        reveal: {
          title: 'In post: Editor',
          body: 'Builds narrative rhythm, pacing, and emotional continuity from raw dailies into the finished film. [CLIENT TO CONFIRM] We will offer personalised guidance to see whether a holistic filmmaking foundation fits your goals.',
          mappedProgramme: 'guidance',
        },
      },
      {
        value: 'Independent Filmmaker / Content Creator',
        label: 'Independent Filmmaker / Content Creator',
        reveal: {
          title: 'End-to-end: Independent Filmmaker',
          body: 'Wears multiple hats—developing concepts, directing, shooting, and delivering independent films or high-craft projects. [CLIENT TO CONFIRM] Recommended pathway: Be the Captain Advance (or Process of Filmmaking to start).',
          mappedProgramme: 'advance',
        },
      },
      {
        value: 'Still exploring',
        label: 'Still exploring',
        reveal: {
          title: 'Exploring your craft',
          body: 'Understanding how all film departments connect is the best starting point before specialising. [CLIENT TO CONFIRM] We will suggest a guidance-first pathway based on your goals.',
          mappedProgramme: 'guidance',
        },
      },
    ],
  },
  {
    id: 'S03',
    act: 'pre_production',
    kind: 'single_choice',
    field: 'experience',
    title: 'Where are you currently in your filmmaking journey?',
    required: true,
    includeInShort: false,
    ctaLabel: 'Continue',
    options: [
      {
        value: 'Complete beginner',
        label: 'Complete beginner',
        reveal: {
          title: 'Starting from scratch',
          body: 'A structured foundation like Process of Filmmaking helps you learn real workflows before investing in heavy gear or long commitments. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'YouTube / online learning',
        label: 'YouTube / online learning',
        reveal: {
          title: 'Moving beyond scattered tutorials',
          body: 'Structured industry documents, assignments, and mentor feedback bridge the gap between isolated YouTube tips and real set practice. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Made short films or independent videos',
        label: 'Made short films or independent videos',
        reveal: {
          title: 'Ready to level up your craft',
          body: 'Depending on your craft focus, Cinematography or Be the Captain Advance can sharpen your production discipline and hands-on execution. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Studying filmmaking',
        label: 'Studying filmmaking',
        reveal: {
          title: 'Bridging theory to industry practice',
          body: 'Practical bootcamps and working-professional mentorship complement academic theory with real-world set workflows. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Worked on professional sets',
        label: 'Worked on professional sets',
        reveal: {
          title: 'Specialising with intent',
          body: 'Targeted mentorship in Cinematography or Be the Captain Advance helps turn set exposure into a defined leadership role. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Working in the industry and want to grow',
        label: 'Working in the industry and want to grow',
        reveal: {
          title: 'Accelerating to the next tier',
          body: 'Focused craft mastery, grading/camera bootcamps, and career mentorship help you transition into senior creative responsibilities. [CLIENT TO CONFIRM]',
        },
      },
    ],
  },
  {
    id: 'S04',
    act: 'pre_production',
    kind: 'multi_choice',
    field: 'pain_points',
    title: 'What is currently stopping you from moving forward?',
    subtitle: 'Select up to two challenges.',
    required: true,
    maxSelections: 2,
    includeInShort: false,
    ctaLabel: 'Continue',
    options: [
      {
        value: 'Not knowing where to begin',
        label: 'Not knowing where to begin',
        reveal: {
          title: 'Structured roadmap',
          body: 'Filmy Kaptains replaces guesswork with step-by-step industry workflows from script breakdown to delivery. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Lack of practical knowledge',
        label: 'Lack of practical knowledge',
        reveal: {
          title: 'Practical assignments & bootcamps',
          body: 'Hands-on exercises, real production documents, and Mumbai practical bootcamps build applied skill. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Lack of industry connections',
        label: 'Lack of industry connections',
        reveal: {
          title: 'Active industry mentors & peers',
          body: 'Learn directly from working professionals and collaborate with a cohort of serious aspiring filmmakers. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Lack of mentorship',
        label: 'Lack of mentorship',
        reveal: {
          title: 'Direct mentor feedback',
          body: 'Receive guidance from active filmmakers rather than navigating trial-and-error alone. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Limited equipment access',
        label: 'Limited equipment access',
        reveal: {
          title: 'Bootcamp cinema gear',
          body: 'Hybrid programmes provide supervised hands-on exposure to professional cinema cameras and lenses during Mumbai bootcamps. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Lack of set opportunities',
        label: 'Lack of set opportunities',
        reveal: {
          title: 'Simulated & practical set workflows',
          body: 'Bootcamps and practical projects train you in how real sets operate so you are prepared when opportunities arise. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Career transition difficulty',
        label: 'Career transition difficulty',
        reveal: {
          title: 'Structured transition planning',
          body: 'Live online modules and clear milestones help working professionals build craft before making a full switch. [CLIENT TO CONFIRM]',
        },
      },
      {
        value: 'Financial limitations',
        label: 'Financial limitations',
        reveal: {
          title: 'Transparent pathways & free learning',
          body: 'We disclose fees upfront, discuss EMI options where applicable, and offer free 1000 Filmmaking Lessons if you are not ready to invest yet.',
        },
      },
      {
        value: 'Unsure how to reach the next level',
        label: 'Unsure how to reach the next level',
        reveal: {
          title: 'Personalised career counselling',
          body: 'Qualified applicants get a 1-on-1 session to map ambitions to concrete next steps. [CLIENT TO CONFIRM]',
        },
      },
    ],
  },
  {
    id: 'S05',
    act: 'pre_production',
    kind: 'single_choice',
    field: 'career_commitment',
    title: 'How do you see filmmaking becoming part of your future?',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'Full-time professional career', label: 'Full-time professional career' },
      { value: 'Transition from current career', label: 'Transition from current career' },
      { value: 'Independent filmmaker', label: 'Independent filmmaker' },
      { value: 'Upgrade existing skills', label: 'Upgrade existing skills' },
      { value: 'Hobby', label: 'Hobby' },
      { value: 'Just exploring', label: 'Just exploring' },
    ],
  },
  {
    id: 'S06',
    act: 'pre_production',
    kind: 'contact',
    title: 'Let’s get to know you better',
    subtitle: 'We save your progress so you can resume anytime and receive your personalised programme recommendation.',
    required: true,
    includeInShort: true,
    ctaLabel: 'Save & Continue',
  },
  {
    id: 'S07',
    act: 'pre_production',
    kind: 'video',
    title: 'A note from Gautam Sharma',
    subtitle: 'Filmmaker & Founder, Filmy Kaptains — why real workflows matter more than isolated camera tricks.',
    required: false,
    includeInShort: true,
    ctaLabel: 'Continue',
  },
  {
    id: 'S08',
    act: 'production',
    kind: 'single_choice',
    field: 'educational_quiz',
    title: 'What is the most effective way to become a professional filmmaker?',
    required: false,
    includeInShort: false,
    ctaLabel: 'Continue',
    options: [
      {
        value: 'Tutorials and camera settings alone',
        label: 'Tutorials and camera settings alone',
        reveal: {
          title: 'Craft goes beyond settings',
          body: 'A certificate alone does not make someone a filmmaker—and neither do camera settings alone. Structured knowledge + practical experience + mentorship is what builds real readiness.',
          tone: 'guidance',
        },
      },
      {
        value: 'A certificate',
        label: 'A certificate',
        reveal: {
          title: 'Beyond a piece of paper',
          body: 'A certificate alone does not make someone a filmmaker. Structured knowledge + practical experience + mentorship is what prepares you for real sets.',
          tone: 'guidance',
        },
      },
      {
        value: 'Structured knowledge + practical experience + mentorship',
        label: 'Structured knowledge + practical experience + mentorship',
        reveal: {
          title: 'Exactly right',
          body: 'A certificate alone does not make someone a filmmaker. Combining structured knowledge, practical experience, and mentorship is the foundation of our training.',
          tone: 'guidance',
        },
      },
      {
        value: 'Expensive equipment',
        label: 'Expensive equipment',
        reveal: {
          title: 'Story & craft come first',
          body: 'A certificate alone—or expensive gear—does not make someone a filmmaker. Structured knowledge + practical experience + mentorship drives real growth.',
          tone: 'guidance',
        },
      },
    ],
  },
  {
    id: 'S09',
    act: 'production',
    kind: 'single_choice',
    field: 'expectations',
    title: 'What are you expecting from Filmy Kaptains?',
    required: true,
    includeInShort: false,
    ctaLabel: 'See My Recommendation',
    options: [
      { value: 'Knowledge and guidance', label: 'Knowledge and guidance' },
      { value: 'Practical training and portfolio', label: 'Practical training and portfolio' },
      { value: 'Industry exposure and mentorship', label: 'Industry exposure and mentorship' },
      {
        value: 'Guaranteed job immediately',
        label: 'Guaranteed job immediately',
        reveal: {
          title: 'An honest clarification',
          body: 'We do not offer a job guarantee. Employment and project selection depend on your skills, performance, and industry requirements. Our focus is equipping you with real workflows, practical training, and mentorship.',
          tone: 'clarification',
        },
      },
      { value: 'Combined career development', label: 'Combined career development' },
    ],
  },
  {
    id: 'S10',
    act: 'production',
    kind: 'programme_recommendation',
    title: 'Your Recommended Pathway & Fee Transparency',
    subtitle: 'Review the full programme fee, mode, and inclusions before answering readiness questions. You can switch programmes if you prefer.',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue with This Programme',
  },
  {
    id: 'S11',
    act: 'production',
    kind: 'single_choice',
    field: 'financial_readiness',
    title: 'If this programme aligns with your goals, how comfortable are you with the investment?',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'Full fee', label: 'Full fee' },
      { value: 'Instalment / EMI', label: 'Instalment / EMI' },
      { value: 'Discuss with family', label: 'Discuss with family' },
      { value: 'Need financial assistance / scholarship', label: 'Need financial assistance / scholarship' },
      { value: 'Interested but not financially ready', label: 'Interested but not financially ready' },
      { value: 'Free learning only', label: 'Free learning only' },
    ],
  },
  {
    id: 'S12',
    act: 'production',
    kind: 'single_choice',
    field: 'decision_maker',
    title: 'Who will make the final admission decision?',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'Self', label: 'Self' },
      { value: 'Parents / family', label: 'Parents / family' },
      { value: 'Joint decision', label: 'Joint decision' },
      { value: 'Seeking financial support', label: 'Seeking financial support' },
    ],
  },
  {
    id: 'S13',
    act: 'production',
    kind: 'single_choice',
    field: 'decision_readiness',
    title: 'Is the decision-maker ready to discuss admission now?',
    subtitle: 'This helps us prepare the right counselling conversation for you.',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'ready', label: 'Yes — ready to discuss admission now' },
      { value: 'pending', label: 'Joint / family discussion still pending' },
      { value: 'unavailable', label: 'Not available right now / still seeking support' },
    ],
  },
  {
    id: 'S14',
    act: 'production',
    kind: 'single_choice',
    field: 'joining_timeline',
    title: 'When are you planning to begin training?',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'Immediately', label: 'Immediately' },
      { value: 'Within 30 days', label: 'Within 30 days' },
      { value: '1–3 months', label: '1–3 months' },
      { value: '3–6 months', label: '3–6 months' },
      { value: 'Only gathering information', label: 'Only gathering information' },
    ],
  },
  {
    id: 'S15',
    act: 'production',
    kind: 'single_choice',
    field: 'bootcamp_availability',
    title: 'Can you travel to Mumbai for practical bootcamps?',
    subtitle: 'This hybrid programme includes mandatory offline practical sessions in Mumbai.',
    required: true,
    includeInShort: true,
    condition: (_answers, selectedProgramme) =>
      selectedProgramme === 'cinematography' || selectedProgramme === 'advance',
    ctaLabel: 'Continue',
    options: [
      { value: 'Based in Mumbai', label: 'Based in Mumbai' },
      { value: 'Can travel', label: 'Can travel' },
      { value: 'Need accommodation support', label: 'Need accommodation support' },
      { value: 'Need to confirm', label: 'Need to confirm' },
      { value: 'Online only', label: 'Online only' },
    ],
  },
  {
    id: 'S16',
    act: 'production',
    kind: 'single_choice',
    field: 'schedule_fit',
    title: 'Does the upcoming cohort schedule work for you?',
    subtitle: 'Please confirm your availability for live sessions and cohort dates.',
    required: true,
    includeInShort: true,
    ctaLabel: 'Continue',
    options: [
      { value: 'Confirmed', label: 'Yes — the schedule works for me' },
      { value: 'Need to confirm', label: 'I need to confirm my schedule' },
      { value: 'Not compatible', label: 'No — these dates/timings do not work' },
    ],
  },
  {
    id: 'S17',
    act: 'production',
    kind: 'free_text',
    field: 'motivation',
    title: 'Imagine yourself one year from today. What would you like to achieve as a filmmaker?',
    subtitle: 'Share 2–3 sentences in English or Hindi.',
    required: true,
    minLength: 15,
    includeInShort: true,
    ctaLabel: 'Generate My Call Sheet',
  },
  {
    id: 'S18',
    act: 'post',
    kind: 'result',
    title: 'Your Filmmaker Call Sheet',
    required: false,
    includeInShort: true,
    ctaLabel: 'Proceed',
  },
  {
    id: 'S19',
    act: 'post',
    kind: 'booking',
    title: 'Book Your Career Guidance Call',
    subtitle: 'Select an available slot (IST). Parents or family decision-makers are welcome to attend.',
    required: false,
    includeInShort: true,
    ctaLabel: 'Confirm Booking',
  },
  {
    id: 'S20',
    act: 'post',
    kind: 'grant_stub',
    title: 'Optional Emerging Filmmaker Grant',
    subtitle: 'Manual review only — no guaranteed grant or discount. [CLIENT TO CONFIRM allocation & criteria]',
    required: false,
    includeInShort: false,
    condition: (_a, _p, variants) => variants.grantScreenEnabled,
    ctaLabel: 'Submit for Manual Review',
  },
  {
    id: 'S21',
    act: 'post',
    kind: 'deposit_stub',
    title: 'Optional ₹499 Refundable Booking Deposit',
    subtitle: 'Disabled in MVP. Enabled only after owner approval of refund/no-show policy.',
    required: false,
    includeInShort: false,
    condition: (_a, _p, variants) => variants.depositFeatureEnabled,
    ctaLabel: 'Proceed to Payment',
  },
];

export function getActiveSteps(
  answers: AssessmentAnswers,
  selectedProgramme: ProgrammeId,
  variants: VariantConfig
): StepConfig[] {
  return ASSESSMENT_STEPS.filter((step) => {
    if (variants.assessmentLength === 'short' && !step.includeInShort) {
      return false;
    }
    if (step.condition && !step.condition(answers, selectedProgramme, variants)) {
      return false;
    }
    return true;
  });
}
