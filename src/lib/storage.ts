import type {
  AssessmentAnswers,
  ClientResultPayload,
  ContactDetails,
  ScreenId,
} from '../types/funnel';

const STATE_KEY = 'fk_assessment_state_v1';

export interface PersistedFunnelState {
  application_id: string;
  current_step_id: ScreenId;
  answers: AssessmentAnswers;
  contact: Partial<ContactDetails>;
  result?: ClientResultPayload;
  updated_at: string;
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function loadPersistedState(): PersistedFunnelState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedFunnelState;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedFunnelState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearPersistedState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Builds a clean resume URL containing ONLY the opaque application_id UUID.
 * Never puts personal data or scores in URLs.
 */
export function buildResumeUrl(applicationId: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('resume', applicationId);
  return url.toString();
}
