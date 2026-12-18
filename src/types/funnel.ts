export type ActId = 'pre_production' | 'production' | 'post';

export type ScreenId =
  | 'S01'
  | 'S02'
  | 'S03'
  | 'S04'
  | 'S05'
  | 'S06'
  | 'S07'
  | 'S08'
  | 'S09'
  | 'S10'
  | 'S11'
  | 'S12'
  | 'S13'
  | 'S14'
  | 'S15'
  | 'S16'
  | 'S17'
  | 'S18'
  | 'S19'
  | 'S20'
  | 'S21';

export type ProgrammeId = 'pof' | 'cinematography' | 'advance' | 'guidance';

export type AssessmentVariant = 'detailed' | 'short';

export interface VariantConfig {
  assessmentLength: AssessmentVariant;
  videoDurationVariant: '60_90' | '90_120';
  motivationRequired: boolean;
  bookingMode: 'free' | 'deposit';
  grantScreenEnabled: boolean;
  depositFeatureEnabled: boolean;
}

export type LeadCategory =
  | 'hot'
  | 'warm'
  | 'nurture'
  | 'free_only'
  | 'alternative'
  | 'incomplete';

export type ResultTemplateKey = 'A_hot' | 'B_warm_nurture' | 'C_free_learning' | 'alternative';

export interface ContactDetails {
  full_name: string;
  country_code: string;
  whatsapp_raw: string;
  phone_e164: string;
  email: string;
  city: string;
  occupation: string;
  contact_consent: boolean;
  marketing_consent: boolean;
  consent_at: string;
  policy_version: string;
  opt_out_at?: string | null;
}

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  campaign_id?: string;
  adset_id?: string;
  ad_id?: string;
  landing_variant: string;
  first_touch: Record<string, string>;
  last_touch: Record<string, string>;
}

export interface AssessmentAnswers {
  career_interest?: string;
  experience?: string;
  pain_points?: string[];
  career_commitment?: string;
  educational_quiz?: string;
  expectations?: string;
  recommended_programme?: ProgrammeId;
  selected_programme?: ProgrammeId;
  financial_readiness?: string;
  decision_maker?: string;
  decision_readiness?: string;
  joining_timeline?: string;
  bootcamp_availability?: string;
  schedule_fit?: string;
  motivation?: string;
  portfolio_url?: string;
  grant_reason?: string;
  grant_ambitions?: string;
  grant_work_url?: string;
  grant_arrangeable_amount?: string;
}

export interface ApplicationPayload {
  application_id: string;
  variant: AssessmentVariant;
  stage: 'started' | 'contact_captured' | 'partial' | 'completed';
  contact?: Partial<ContactDetails>;
  answers: AssessmentAnswers;
  fee_version?: string;
  displayed_fee?: string;
  batch_id?: string;
  attribution: AttributionData;
  idempotency_key: string;
}

/**
 * Returned to the browser after server-side evaluation.
 * NEVER includes numeric scores or internal routing weights.
 */
export interface ClientResultPayload {
  application_id: string;
  result_template: ResultTemplateKey;
  recommended_programme: ProgrammeId;
  selected_programme: ProgrammeId;
  show_counselling_cta: boolean;
  show_updates_cta: boolean;
  show_free_lessons_cta: boolean;
  show_guidance_cta: boolean;
  encourage_family_attend: boolean;
  incomplete_fields?: string[];
  resume_url: string;
}

export interface ScoreComponents {
  financial: number;
  timeline: number;
  commitment: number;
  compatibility: number;
  decision_readiness: number;
}

/**
 * Server-side only qualification record forwarded to CRM.
 */
export interface ServerQualificationRecord {
  score_total: number | null;
  score_components: Partial<ScoreComponents>;
  score_version: string;
  lead_category: LeadCategory;
  eligibility_reason: string;
  incomplete_fields?: string[];
}
