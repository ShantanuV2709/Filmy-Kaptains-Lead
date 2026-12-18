import React from 'react';
import type { StepConfig } from '../config/assessment';
import type { AssessmentVariant } from '../types/funnel';

interface WelcomeScreenProps {
  step: StepConfig;
  variant: AssessmentVariant;
  hasSavedProgress: boolean;
  onResume: () => void;
  onBegin: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  step,
  variant,
  hasSavedProgress,
  onResume,
  onBegin,
}) => {
  const estimatedTime = variant === 'short' ? '2–4 minutes' : '4–6 minutes';

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div className="space-y-6">
        <div className="space-y-3">
          <span className="fk-eyebrow">Filmmaker Career Assessment</span>
          <h1 className="font-display text-3xl font-semibold leading-tight text-cinema-white sm:text-5xl">
            {step.title}
          </h1>
          <div className="fk-divider" aria-hidden="true" />
        </div>

        <p className="text-base leading-relaxed text-cinema-white/85 sm:text-lg">
          {step.subtitle}
        </p>

        {/* Screening room visual placeholder (marked for real set asset) */}
        <div className="rounded-xl border border-cinema-charcoal-light bg-cinema-charcoal/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cinema-white/70">
            <span>Led by filmmaker Gautam Sharma</span>
            <span className="font-mono text-cinema-gold">Est. {estimatedTime}</span>
          </div>
          <p className="mt-2 text-xs text-cinema-white/55">
            [CLIENT TO CONFIRM: Replace with genuine Filmy Kaptains behind-the-scenes set still]
          </p>
        </div>

        {hasSavedProgress && (
          <div className="rounded-xl border border-cinema-gold/40 bg-cinema-gold/10 p-4">
            <p className="text-sm font-medium text-cinema-white">
              You have a saved assessment in progress.
            </p>
            <button
              type="button"
              onClick={onResume}
              className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-cinema-gold underline underline-offset-4 hover:brightness-110"
            >
              Resume where you left off →
            </button>
          </div>
        )}
      </div>

      <div className="mt-8">
        <button
          type="button"
          onClick={onBegin}
          className="fk-btn-primary min-h-[52px] w-full px-6 text-sm"
        >
          {step.ctaLabel} →
        </button>
      </div>
    </div>
  );
};
