import { describe, expect, it } from 'vitest';
import applicationHandler from '../api/application';
import { normalisePhoneE164 } from '../src/lib/phone';

function createMockRes() {
  let statusCode = 200;
  let body: unknown = null;
  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
    },
  };
  return {
    res,
    getStatus: () => statusCode,
    getBody: () => body as Record<string, unknown>,
  };
}

describe('Phone E.164 Normalisation', () => {
  it('normalises Indian 10-digit and 0-prefixed numbers', () => {
    expect(normalisePhoneE164('+91', '9876543210')).toBe('+919876543210');
    expect(normalisePhoneE164('+91', '098765-43210')).toBe('+919876543210');
    expect(normalisePhoneE164('+91', '919876543210')).toBe('+919876543210');
  });

  it('rejects invalid numbers', () => {
    expect(normalisePhoneE164('+91', '12345')).toBeNull();
  });
});

describe('/api/application Handler', () => {
  it('rejects contact capture without consent', async () => {
    const mock = createMockRes();
    await applicationHandler(
      {
        method: 'POST',
        body: {
          application_id: 'app-1',
          variant: 'detailed',
          stage: 'contact_captured',
          idempotency_key: 'idem-1',
          contact: {
            full_name: 'Aarav',
            country_code: '+91',
            whatsapp_raw: '9876543210',
            email: 'aarav@example.com',
            city: 'Mumbai',
            occupation: 'Student',
            contact_consent: false,
          },
          answers: {},
          attribution: { landing_variant: 'detailed', first_touch: {}, last_touch: {} },
        },
      },
      mock.res
    );
    expect(mock.getStatus()).toBe(400);
  });

  it('saves completed application, returns Call Sheet template, and never leaks score_total', async () => {
    const mock = createMockRes();
    await applicationHandler(
      {
        method: 'POST',
        body: {
          application_id: 'app-2',
          variant: 'detailed',
          stage: 'completed',
          idempotency_key: 'idem-2',
          contact: {
            full_name: 'Riya Sharma',
            country_code: '+91',
            whatsapp_raw: '9876543210',
            email: 'riya@example.com',
            city: 'Mumbai',
            occupation: 'Working professional',
            contact_consent: true,
            marketing_consent: false,
          },
          answers: {
            career_interest: 'Film Director',
            career_commitment: 'Full-time professional career',
            financial_readiness: 'Full fee',
            decision_maker: 'Self',
            decision_readiness: 'ready',
            joining_timeline: 'Immediately',
            schedule_fit: 'Confirmed',
            motivation: 'I want to direct my first short film within a year.',
          },
          attribution: { landing_variant: 'detailed', first_touch: {}, last_touch: {} },
        },
      },
      mock.res
    );
    expect(mock.getStatus()).toBe(200);
    const body = mock.getBody();
    const rawJson = JSON.stringify(body);
    expect(rawJson).not.toContain('score_total');
    expect(rawJson).not.toContain('score_components');
    expect((body.result as { result_template: string }).result_template).toBe('A_hot');

    // Verify resume GET works
    const resumeMock = createMockRes();
    await applicationHandler(
      { method: 'GET', query: { resume: 'app-2' } },
      resumeMock.res
    );
    expect(resumeMock.getStatus()).toBe(200);
    expect(JSON.stringify(resumeMock.getBody())).not.toContain('score_total');
  });
});
