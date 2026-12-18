import React from 'react';
import type { StepConfig } from '../config/assessment';
import { PROGRAMMES, SELECTABLE_PROGRAMMES } from '../config/programmes';
import type { ProgrammeId } from '../types/funnel';

interface ProgrammeScreenProps {
  step: StepConfig;
  recommendedProgramme: ProgrammeId;
  selectedProgramme: ProgrammeId;
  onSelectProgramme: (id: ProgrammeId) => void;
}

export const ProgrammeScreen: React.FC<ProgrammeScreenProps> = ({
  step,
  recommendedProgramme,
  selectedProgramme,
  onSelectProgramme,
}) => {
  const active = PROGRAMMES[selectedProgramme];
  const isGuidance = selectedProgramme === 'guidance';

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase tracking-[0.14em] text-cinema-gold">
          {recommendedProgramme === selectedProgramme
            ? 'Recommended Pathway'
            : 'Selected Pathway (Custom Override)'}
        </span>
        <h2 className="font-display text-2xl font-semibold leading-snug text-cinema-white sm:text-3xl">
          {step.title}
        </h2>
        {step.subtitle && (
          <p className="text-sm leading-relaxed text-cinema-white/75">{step.subtitle}</p>
        )}
      </div>

      {/* Main Recommendation / Guidance Card */}
      <div className="mt-5 rounded-xl border border-cinema-gold/50 bg-cinema-charcoal/80 p-5 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded bg-cinema-gold/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cinema-gold">
              {active.modeLabel}
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-cinema-white">
              {active.name}
            </h3>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs uppercase tracking-wider text-cinema-white/60">
              Proposed Fee
            </div>
            <div className="font-display text-2xl font-bold text-cinema-gold">
              {active.displayedFee}
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-cinema-white/85">{active.summary}</p>

        {/* Fee, Tax & EMI Disclosure BEFORE financial questions */}
        <div className="mt-4 space-y-1.5 rounded-lg border border-cinema-charcoal-light bg-cinema-black/60 p-3.5 text-xs text-cinema-white/80">
          <p>
            <strong className="text-cinema-white">Taxes & Fee Terms:</strong> {active.taxNote}
          </p>
          <p>
            <strong className="text-cinema-white">EMI / Instalments:</strong> {active.emiTerms}
          </p>
          <p>
            <strong className="text-cinema-white">Cohort Schedule:</strong> {active.batchDatesLabel}
          </p>
        </div>

        {/* Inclusions */}
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-cinema-white/70">
            What’s Included
          </div>
          <ul className="mt-2 space-y-1.5 text-sm text-cinema-white/85">
            {active.inclusions.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 text-cinema-gold" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Programme Override Selector */}
      <div className="mt-6 space-y-2.5">
        <div className="text-xs font-medium uppercase tracking-wider text-cinema-white/65">
          {isGuidance
            ? 'Or choose a specific programme to evaluate:'
            : 'Prefer a different programme? You can switch below:'}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {SELECTABLE_PROGRAMMES.map((id) => {
            const prog = PROGRAMMES[id];
            const isSelected = selectedProgramme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectProgramme(id)}
                className={`min-h-[48px] rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-cinema-gold bg-cinema-gold/15 text-cinema-white'
                    : 'border-cinema-charcoal-light bg-cinema-charcoal/40 text-cinema-white/80 hover:border-cinema-gold/50'
                }`}
              >
                <div className="text-sm font-semibold">{prog.name}</div>
                <div className="mt-0.5 text-xs text-cinema-gold">{prog.displayedFee}</div>
                <div className="text-[11px] text-cinema-white/60">{prog.modeLabel}</div>
              </button>
            );
          })}
        </div>
        {recommendedProgramme === 'guidance' && selectedProgramme !== 'guidance' && (
          <button
            type="button"
            onClick={() => onSelectProgramme('guidance')}
            className="text-xs text-cinema-gold underline underline-offset-4"
          >
            Switch back to Personalised Career Guidance
          </button>
        )}
      </div>
    </div>
  );
};
