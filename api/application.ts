import { POLICY_VERSION } from '../src/config/assessment';
import { evaluateApplication } from '../src/engine/scorer';
import { isValidEmail, normalisePhoneE164 } from '../src/lib/phone';
import type { ApplicationPayload, ClientResultPayload } from '../src/types/funnel';
import { sendCapiEvent } from './adapters/capi';
import { findApplicationByPhone, getStoredApplication, syncToCrm } from './adapters/crm';

export interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'GET') {
    const resumeId = typeof req.query?.resume === 'string' ? req.query.resume : '';
    if (!resumeId) {
      res.status(400).json({ error: 'Missing resume parameter' });
      return;
    }
    const existing = getStoredApplication(resumeId);
    if (!existing) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    // Return only non-sensitive answers/contact metadata for resumption, never internal score
    res.status(200).json({
      application_id: existing.application_id,
      answers: existing.payload.answers,
      contact: existing.payload.contact,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const payload = req.body as ApplicationPayload | undefined;
  if (!payload || !payload.application_id || !payload.idempotency_key) {
    res.status(400).json({ error: 'Invalid application payload' });
    return;
  }

  let normalisedPhone: string | undefined;

  if (payload.stage === 'contact_captured' || payload.stage === 'completed') {
    const c = payload.contact;
    if (!c?.full_name?.trim()) {
      res.status(400).json({ error: 'Full name is required' });
      return;
    }
    if (!c.email || !isValidEmail(c.email)) {
      res.status(400).json({ error: 'Valid email is required' });
      return;
    }
    if (!c.city?.trim()) {
      res.status(400).json({ error: 'City is required' });
      return;
    }
    if (!c.occupation?.trim()) {
      res.status(400).json({ error: 'Occupation is required' });
      return;
    }
    if (c.contact_consent !== true) {
      res.status(400).json({ error: 'Contact consent is required' });
      return;
    }

    const phone = normalisePhoneE164(c.country_code ?? '+91', c.whatsapp_raw ?? '');
    if (!phone) {
      res.status(400).json({ error: 'Valid WhatsApp number with country code is required' });
      return;
    }
    normalisedPhone = phone;

    // Server-side stamp of policy version & consent timestamp
    payload.contact = {
      ...c,
      phone_e164: phone,
      policy_version: c.policy_version || POLICY_VERSION,
      consent_at: c.consent_at || new Date().toISOString(),
    };
  }

  const existingByPhone = normalisedPhone ? findApplicationByPhone(normalisedPhone) : undefined;
  const evaluation = evaluateApplication(payload.answers ?? {});

  const syncResult = await syncToCrm(
    {
      application_id: payload.application_id,
      phone_e164: normalisedPhone,
      stage: payload.stage,
      payload,
      qualification: payload.stage === 'completed' ? evaluation.qualification : undefined,
      updated_at: new Date().toISOString(),
    },
    payload.idempotency_key
  );

  // Fire CAPI events on key milestones (no financial/motivation data)
  if (payload.stage === 'contact_captured') {
    await sendCapiEvent({
      eventName: 'Lead',
      eventId: `lead_${payload.application_id}`,
    });
  }

  if (payload.stage === 'completed') {
    await sendCapiEvent({
      eventName: 'AssessmentCompleted',
      eventId: `completed_${payload.application_id}`,
    });
    if (evaluation.qualification.lead_category === 'hot') {
      await sendCapiEvent({
        eventName: 'QualifiedLead',
        eventId: `qualified_${payload.application_id}`,
      });
    }
  }

  const clientResult: ClientResultPayload = {
    application_id: payload.application_id,
    result_template: evaluation.resultTemplate,
    recommended_programme: evaluation.recommendedProgramme,
    selected_programme: evaluation.selectedProgramme,
    show_counselling_cta:
      evaluation.qualification.lead_category === 'hot' ||
      evaluation.qualification.lead_category === 'warm',
    show_updates_cta:
      evaluation.qualification.lead_category === 'warm' ||
      evaluation.qualification.lead_category === 'nurture',
    show_free_lessons_cta: evaluation.resultTemplate === 'C_free_learning',
    show_guidance_cta: evaluation.resultTemplate === 'alternative',
    encourage_family_attend: evaluation.encourageFamilyAttend,
    incomplete_fields: evaluation.qualification.incomplete_fields,
    resume_url: `?resume=${encodeURIComponent(payload.application_id)}`,
  };

  res.status(200).json({
    ok: true,
    deduped: syncResult.deduped || Boolean(existingByPhone && existingByPhone !== payload.application_id),
    crm_synced: syncResult.synced,
    result: clientResult,
  });
}
