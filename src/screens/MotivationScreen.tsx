import React from 'react';
import type { StepConfig } from '../config/assessment';
import type { VariantConfig } from '../types/funnel';

interface MotivationScreenProps {
  step: StepConfig;
  motivation: string;
  portfolioUrl: string;
  variants: VariantConfig;
  onChangeMotivation: (val: string) => void;
  onChangePortfolio: (val: string) => void;
  error?: string | null;
}

export const MotivationScreen: React.FC<MotivationScreenProps> = ({
  step,
  motivation,
  portfolioUrl,
  variants,
  onChangeMotivation,
  onChangePortfolio,
  error,
}) => {
  const isRequired = variants.motivationRequired;
  const minChars = step.minLength ?? 15;
  const charCount = motivation.trim().length;

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-2.5">
        <h2 className="font-display text-2xl font-semibold leading-snug text-cinema-white sm:text-4xl">
          {step.title}
        </h2>
        <div className="fk-divider" aria-hidden="true" />
        {step.subtitle && (
          <p className="pt-0.5 text-sm leading-relaxed text-cinema-white/75">{step.subtitle}</p>
        )}
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <label htmlFor="fk-motivation" className="sr-only">
            {step.title}
          </label>
          <textarea
            id="fk-motivation"
            rows={4}
            value={motivation}
            onChange={(e) => onChangeMotivation(e.target.value)}
            placeholder="What do you want to create, learn, or direct in the next 12 months?"
            className="w-full rounded-xl border border-cinema-charcoal-light bg-cinema-charcoal/70 p-3.5 text-base leading-relaxed text-cinema-white placeholder:text-cinema-white/35 focus:border-cinema-gold focus:outline-none"
          />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-cinema-white/55">
            <span>{isRequired ? `At least ${minChars} characters` : 'Optional'}</span>
            <span className="shrink-0 whitespace-nowrap font-mono">
              {charCount} chars
            </span>
          </div>
          {error && (
            <p role="alert" className="mt-1.5 text-sm font-medium text-red-400">
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="fk-portfolio"
            className="block text-sm font-medium text-cinema-white/85"
          >
            Portfolio or showreel link{' '}
            <span className="text-xs font-normal text-cinema-white/50">(optional)</span>
          </label>
          <input
            id="fk-portfolio"
            type="url"
            inputMode="url"
            value={portfolioUrl}
            onChange={(e) => onChangePortfolio(e.target.value)}
            placeholder="https://..."
            className="mt-1.5 min-h-[48px] w-full rounded-lg border border-cinema-charcoal-light bg-cinema-charcoal/70 px-3.5 text-base text-cinema-white placeholder:text-cinema-white/35 focus:border-cinema-gold focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};
