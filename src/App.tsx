import React, { useEffect, useMemo, useState } from 'react';
import { FunnelShell } from './components/shell/FunnelShell';
import {
  APP_LINKS,
  DEFAULT_VARIANT_CONFIG,
  POLICY_VERSION,
  getActiveSteps,
} from './config/assessment';
import { FEE_VERSION, PROGRAMMES } from './config/programmes';
import { resolveSelectedProgramme } from './engine/recommender';
import { trackFunnelEvent } from './lib/analytics';
import { captureAttribution } from './lib/attribution';
import { isValidEmail, normalisePhoneE164 } from './lib/phone';
import {
  buildResumeUrl,
  generateUuid,
  loadPersistedState,
  savePersistedState,
} from './lib/storage';
import { BookingScreen } from './screens/BookingScreen';
import { CallSheetResultScreen } from './screens/CallSheetResultScreen';
import { ChoiceQuestionScreen } from './screens/ChoiceQuestionScreen';
import { ContactScreen } from './screens/ContactScreen';
import { FounderVideoScreen } from './screens/FounderVideoScreen';
import { MotivationScreen } from './screens/MotivationScreen';
import { ProgrammeScreen } from './screens/ProgrammeScreen';
import { DepositStubScreen, GrantStubScreen } from './screens/StubScreens';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type {
  ApplicationPayload,
  AssessmentAnswers,
  ClientResultPayload,
  ContactDetails,
  ProgrammeId,
  ScreenId,
  VariantConfig,
} from './types/funnel';

function resolveVariantsFromUrl(): VariantConfig {
  const params = new URLSearchParams(window.location.search);
  return {
    ...DEFAULT_VARIANT_CONFIG,
    assessmentLength:
      params.get('length') === 'short' ? 'short' : DEFAULT_VARIANT_CONFIG.assessmentLength,
    videoDurationVariant:
      params.get('video') === '60_90' ? '60_90' : DEFAULT_VARIANT_CONFIG.videoDurationVariant,
    motivationRequired:
      params.get('motivation') === 'optional'
        ? false
        : DEFAULT_VARIANT_CONFIG.motivationRequired,
    grantScreenEnabled: params.get('grant') === '1' || DEFAULT_VARIANT_CONFIG.grantScreenEnabled,
  };
}

export const App: React.FC = () => {
  const variants = useMemo(() => resolveVariantsFromUrl(), []);
  const attribution = useMemo(
    () => captureAttribution(`${variants.assessmentLength}_${variants.videoDurationVariant}`),
    [variants.assessmentLength, variants.videoDurationVariant]
  );

  const [applicationId, setApplicationId] = useState<string>(() => generateUuid());
  const [currentStepId, setCurrentStepId] = useState<ScreenId>('S01');
  const [maxReachedIndex, setMaxReachedIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [contact, setContact] = useState<Partial<ContactDetails>>({
    country_code: '+91',
    contact_consent: false,
    marketing_consent: false,
  });
  const [result, setResult] = useState<ClientResultPayload | null>(null);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { recommended, selected } = useMemo(
    () => resolveSelectedProgramme(answers),
    [answers]
  );

  const activeSteps = useMemo(
    () => getActiveSteps(answers, selected, variants),
    [answers, selected, variants]
  );

  const currentIndex = Math.max(
    0,
    activeSteps.findIndex((s) => s.id === currentStepId)
  );
  const currentStep = activeSteps[currentIndex] ?? activeSteps[0];

  // Initial PageView & resume check
  useEffect(() => {
    trackFunnelEvent('PageView', {
      eventId: `pv_${applicationId}`,
      consentGranted: true,
      params: { landing_variant: attribution.landing_variant },
    });

    const params = new URLSearchParams(window.location.search);
    const resumeId = params.get('resume');
    const saved = loadPersistedState();

    if (resumeId) {
      fetch(`/api/application?resume=${encodeURIComponent(resumeId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.application_id) {
            setApplicationId(data.application_id);
            setAnswers(data.answers ?? {});
            setContact(data.contact ?? { country_code: '+91' });
            setCurrentStepId('S10');
          } else if (saved && saved.application_id === resumeId) {
            setApplicationId(saved.application_id);
            setAnswers(saved.answers);
            setContact(saved.contact);
            setCurrentStepId(saved.current_step_id);
            if (saved.result) setResult(saved.result);
          }
        })
        .catch(() => {
          if (saved) {
            setApplicationId(saved.application_id);
            setAnswers(saved.answers);
            setContact(saved.contact);
            setCurrentStepId(saved.current_step_id);
          }
        });
    } else if (saved && saved.current_step_id !== 'S01') {
      setHasSavedProgress(true);
    }
  }, []);

  // Persist progress locally on state changes
  useEffect(() => {
    if (currentStepId === 'S01' && Object.keys(answers).length === 0) return;
    savePersistedState({
      application_id: applicationId,
      current_step_id: currentStepId,
      answers,
      contact,
      result: result ?? undefined,
      updated_at: new Date().toISOString(),
    });
  }, [applicationId, currentStepId, answers, contact, result]);

  // Fire ProgrammeFeesViewed when S10 opens
  useEffect(() => {
    if (currentStep.id === 'S10') {
      trackFunnelEvent('ProgrammeFeesViewed', {
        eventId: `fees_${applicationId}`,
        consentGranted: Boolean(contact.contact_consent),
        params: { programme: selected },
      });
    }
  }, [currentStep.id, applicationId, contact.contact_consent, selected]);

  const handleResumeSaved = () => {
    const saved = loadPersistedState();
    if (!saved) return;
    setApplicationId(saved.application_id);
    setAnswers(saved.answers);
    setContact(saved.contact);
    setCurrentStepId(saved.current_step_id);
    if (saved.result) setResult(saved.result);
    setHasSavedProgress(false);
  };

  const syncStageToServer = async (
    stage: ApplicationPayload['stage'],
    nextAnswers: AssessmentAnswers = answers,
    nextContact: Partial<ContactDetails> = contact
  ): Promise<ClientResultPayload | null> => {
    const prog = PROGRAMMES[resolveSelectedProgramme(nextAnswers).selected];
    const payload: ApplicationPayload = {
      application_id: applicationId,
      variant: variants.assessmentLength,
      stage,
      contact: nextContact,
      answers: {
        ...nextAnswers,
        recommended_programme: resolveSelectedProgramme(nextAnswers).recommended,
        selected_programme: prog.id,
      },
      fee_version: FEE_VERSION,
      displayed_fee: prog.displayedFee,
      batch_id: prog.batchId,
      attribution,
      idempotency_key: `${applicationId}_${stage}_${Date.now()}`,
    };

    const res = await fetch('/api/application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      // On static-only hosts (e.g. GitHub Pages return 404 or 405 on POST /api/*),
      // return a UI preview result without exposing server-side scoring weights.
      if (res.status === 404 || res.status === 405) {
        const previewTemplate =
          nextAnswers.schedule_fit === 'Not compatible' ||
          (prog.requiresMumbaiBootcamp && nextAnswers.bootcamp_availability === 'Online only')
            ? 'alternative'
            : nextAnswers.financial_readiness === 'Free learning only'
            ? 'C_free_learning'
            : nextAnswers.financial_readiness === 'Interested but not financially ready'
            ? 'B_warm_nurture'
            : 'A_hot';

        return {
          application_id: applicationId,
          result_template: previewTemplate,
          recommended_programme: resolveSelectedProgramme(nextAnswers).recommended,
          selected_programme: prog.id,
          show_counselling_cta: previewTemplate === 'A_hot' || previewTemplate === 'B_warm_nurture',
          show_updates_cta: previewTemplate === 'B_warm_nurture',
          show_free_lessons_cta: previewTemplate === 'C_free_learning',
          show_guidance_cta: previewTemplate === 'alternative',
          encourage_family_attend:
            nextAnswers.decision_maker === 'Parents / family' ||
            nextAnswers.decision_maker === 'Joint decision',
          resume_url: buildResumeUrl(applicationId),
        };
      }

      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error ?? 'Failed to save assessment');
    }

    const data = (await res.json()) as { result: ClientResultPayload };
    return data.result;
  };

  const goNext = () => {
    setValidationError(null);
    setApiError(null);
    const nextIdx = currentIndex + 1;
    const next = activeSteps[nextIdx];
    if (next) {
      setMaxReachedIndex((prev) => Math.max(prev, nextIdx));
      setCurrentStepId(next.id);
      document.getElementById('fk-main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goBack = () => {
    setValidationError(null);
    setContactErrors({});
    setApiError(null);
    const prev = activeSteps[currentIndex - 1];
    if (prev) {
      setCurrentStepId(prev.id);
      document.getElementById('fk-main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goHome = () => {
    setValidationError(null);
    setContactErrors({});
    setApiError(null);
    setCurrentStepId('S01');
    document.getElementById('fk-main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwipeStep = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      goBack();
    } else if (currentIndex < maxReachedIndex) {
      goNext();
    }
  };

  const handlePrimaryCta = async () => {
    if (isSubmitting) return;
    setValidationError(null);
    setApiError(null);

    // 1. Validate choice steps
    if (currentStep.kind === 'single_choice' && currentStep.field) {
      const val = answers[currentStep.field];
      if (currentStep.required && (!val || (typeof val === 'string' && !val.trim()))) {
        setValidationError('Please select an option to continue.');
        return;
      }
      goNext();
      return;
    }

    if (currentStep.kind === 'multi_choice' && currentStep.field) {
      const val = answers[currentStep.field];
      if (currentStep.required && (!Array.isArray(val) || val.length === 0)) {
        setValidationError('Please select at least one option (up to two).');
        return;
      }
      goNext();
      return;
    }

    // 2. Validate & save Contact Capture (S06)
    if (currentStep.kind === 'contact') {
      const errs: Record<string, string> = {};
      if (!contact.full_name?.trim()) errs.full_name = 'Please enter your full name.';
      const phone = normalisePhoneE164(
        contact.country_code ?? '+91',
        contact.whatsapp_raw ?? ''
      );
      if (!phone) {
        errs.whatsapp_raw = 'Please enter a valid WhatsApp number with country code.';
      }
      if (!contact.email || !isValidEmail(contact.email)) {
        errs.email = 'Please enter a valid email address.';
      }
      if (!contact.city?.trim()) errs.city = 'Please enter your current city.';
      if (!contact.occupation) errs.occupation = 'Please select your occupation.';
      if (!contact.contact_consent) {
        errs.contact_consent = 'Consent is required so we can share your assessment results.';
      }

      if (Object.keys(errs).length > 0) {
        setContactErrors(errs);
        return;
      }

      setContactErrors({});
      const stampedContact: Partial<ContactDetails> = {
        ...contact,
        phone_e164: phone!,
        consent_at: new Date().toISOString(),
        policy_version: POLICY_VERSION,
      };
      setContact(stampedContact);

      setIsSubmitting(true);
      try {
        await syncStageToServer('contact_captured', answers, stampedContact);
        trackFunnelEvent('Lead', {
          eventId: `lead_${applicationId}`,
          consentGranted: true,
          params: { landing_variant: attribution.landing_variant },
        });
        goNext();
      } catch (err) {
        setApiError(
          err instanceof Error
            ? err.message
            : 'Could not save your contact details. Please try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // 3. Motivation & Final Submission (S17)
    if (currentStep.kind === 'free_text') {
      const text = (answers.motivation ?? '').trim();
      const minLen = currentStep.minLength ?? 15;
      if (variants.motivationRequired && text.length < minLen) {
        setValidationError(
          `Please write at least ${minLen} characters (2–3 meaningful sentences in English or Hindi).`
        );
        return;
      }

      setIsSubmitting(true);
      try {
        const evaluated = await syncStageToServer('completed', answers, contact);
        if (evaluated) {
          setResult({
            ...evaluated,
            resume_url: buildResumeUrl(applicationId),
          });
          trackFunnelEvent('AssessmentCompleted', {
            eventId: `completed_${applicationId}`,
            consentGranted: Boolean(contact.contact_consent),
            params: { programme: evaluated.selected_programme },
          });
          if (evaluated.result_template === 'A_hot') {
            trackFunnelEvent('QualifiedLead', {
              eventId: `qualified_${applicationId}`,
              consentGranted: Boolean(contact.contact_consent),
              params: { programme: evaluated.selected_programme },
            });
          }
        }
        goNext();
      } catch {
        setApiError(
          'We could not submit your assessment right now. Your answers are saved locally—please retry or contact us on WhatsApp.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Default advance for video / programme screens
    goNext();
  };

  const isPaperTheme =
    currentStep.kind === 'result' ||
    currentStep.kind === 'booking' ||
    currentStep.kind === 'grant_stub' ||
    currentStep.kind === 'deposit_stub';

  const showFooterCta =
    currentStep.kind !== 'welcome' &&
    currentStep.kind !== 'result' &&
    currentStep.kind !== 'booking' &&
    currentStep.kind !== 'grant_stub' &&
    currentStep.kind !== 'deposit_stub';

  return (
    <FunnelShell
      currentAct={currentStep.act}
      stepIndex={currentIndex}
      maxReachedIndex={Math.max(maxReachedIndex, currentIndex)}
      totalSteps={activeSteps.length}
      stepKey={currentStep.id}
      paperTheme={isPaperTheme}
      canGoBack={currentIndex > 0}
      onBack={goBack}
      onLogoClick={goHome}
      onSwipeStep={handleSwipeStep}
      primaryCtaLabel={currentStep.ctaLabel}
      onPrimaryCta={handlePrimaryCta}
      primaryLoading={isSubmitting}
      showFooterCta={showFooterCta}
    >
      {apiError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-400/60 bg-red-950/60 p-3.5 text-sm text-red-200"
        >
          <p>{apiError}</p>
          <a
            href={`https://wa.me/${APP_LINKS.whatsappSupportNumber}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1.5 inline-block text-xs font-semibold text-cinema-gold underline underline-offset-4"
          >
            Reach Filmy Kaptains on WhatsApp ↗
          </a>
        </div>
      )}

      {currentStep.kind === 'welcome' && (
        <WelcomeScreen
          step={currentStep}
          variant={variants.assessmentLength}
          hasSavedProgress={hasSavedProgress}
          onResume={handleResumeSaved}
          onBegin={() => {
            trackFunnelEvent('AssessmentStarted', {
              eventId: `start_${applicationId}`,
              consentGranted: true,
              params: { variant: variants.assessmentLength },
            });
            goNext();
          }}
        />
      )}

      {(currentStep.kind === 'single_choice' || currentStep.kind === 'multi_choice') &&
        currentStep.field && (
          <ChoiceQuestionScreen
            step={currentStep}
            value={answers[currentStep.field] as string | string[] | undefined}
            onChange={(val) => {
              setValidationError(null);
              setAnswers((prev) => ({ ...prev, [currentStep.field!]: val }));
            }}
            validationError={validationError}
          />
        )}

      {currentStep.kind === 'contact' && (
        <ContactScreen
          step={currentStep}
          contact={contact}
          onChange={(patch) => setContact((prev) => ({ ...prev, ...patch }))}
          errors={contactErrors}
        />
      )}

      {currentStep.kind === 'video' && (
        <FounderVideoScreen
          step={currentStep}
          variants={variants}
          onVideoEvent={() => {
            // Non-blocking video engagement hook
          }}
        />
      )}

      {currentStep.kind === 'programme_recommendation' && (
        <ProgrammeScreen
          step={currentStep}
          recommendedProgramme={recommended}
          selectedProgramme={selected}
          onSelectProgramme={(id: ProgrammeId) =>
            setAnswers((prev) => ({ ...prev, selected_programme: id }))
          }
        />
      )}

      {currentStep.kind === 'free_text' && (
        <MotivationScreen
          step={currentStep}
          motivation={answers.motivation ?? ''}
          portfolioUrl={answers.portfolio_url ?? ''}
          variants={variants}
          onChangeMotivation={(val) => {
            setValidationError(null);
            setAnswers((prev) => ({ ...prev, motivation: val }));
          }}
          onChangePortfolio={(val) =>
            setAnswers((prev) => ({ ...prev, portfolio_url: val }))
          }
          error={validationError}
        />
      )}

      {currentStep.kind === 'result' && result && (
        <CallSheetResultScreen
          applicantName={contact.full_name ?? ''}
          city={contact.city ?? ''}
          result={result}
          variants={variants}
          onBookCall={() => setCurrentStepId('S19')}
          onOpenGrantStub={() => setCurrentStepId('S20')}
          onExploreAlternative={() => setCurrentStepId('S10')}
        />
      )}

      {currentStep.kind === 'booking' && (
        <BookingScreen
          step={currentStep}
          applicationId={applicationId}
          applicantName={contact.full_name ?? ''}
          selectedProgramme={selected}
          encourageFamilyAttend={Boolean(result?.encourage_family_attend)}
          onBookingConfirmed={() => {
            trackFunnelEvent('Schedule', {
              eventId: `schedule_${applicationId}`,
              consentGranted: Boolean(contact.contact_consent),
              params: { programme: selected },
            });
          }}
          onBackToResult={() => setCurrentStepId('S18')}
        />
      )}

      {currentStep.kind === 'grant_stub' && (
        <GrantStubScreen
          step={currentStep}
          onSubmitGrant={(grantData) => {
            const nextAnswers = { ...answers, ...grantData };
            setAnswers(nextAnswers);
            void syncStageToServer('partial', nextAnswers, contact);
          }}
          onBack={() => setCurrentStepId('S18')}
        />
      )}

      {currentStep.kind === 'deposit_stub' && (
        <DepositStubScreen onBack={() => setCurrentStepId('S18')} />
      )}
    </FunnelShell>
  );
};

export default App;
