import React, { useEffect, useState } from 'react';
import { RevealCard } from '../components/RevealCard';
import type { OptionConfig, RevealContent, StepConfig } from '../config/assessment';

interface ChoiceQuestionScreenProps {
  step: StepConfig;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  validationError?: string | null;
}

export const ChoiceQuestionScreen: React.FC<ChoiceQuestionScreenProps> = ({
  step,
  value,
  onChange,
  validationError,
}) => {
  const isMulti = step.kind === 'multi_choice';
  const maxSelections = step.maxSelections ?? 2;
  const [dismissed, setDismissed] = useState(false);

  // Reset dismiss state whenever user changes step or selection
  useEffect(() => {
    setDismissed(false);
  }, [step.id, value]);

  const selectedList: string[] = isMulti
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === 'string' && value
    ? [value]
    : [];

  const handleSelect = (option: OptionConfig) => {
    if (!isMulti) {
      onChange(option.value);
      return;
    }

    const exists = selectedList.includes(option.value);
    if (exists) {
      onChange(selectedList.filter((v) => v !== option.value));
      return;
    }

    if (selectedList.length >= maxSelections) {
      // Replace the oldest selection so user doesn't feel stuck
      onChange([...selectedList.slice(1), option.value]);
      return;
    }

    onChange([...selectedList, option.value]);
  };

  const activeReveals: RevealContent[] = (step.options ?? [])
    .filter((opt) => selectedList.includes(opt.value) && opt.reveal)
    .map((opt) => opt.reveal!);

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

      <div
        className="mt-5 grid grid-cols-1 gap-2.5"
        role={isMulti ? 'group' : 'radiogroup'}
        aria-label={step.title}
      >
        {(step.options ?? []).map((option) => {
          const isSelected = selectedList.includes(option.value);
          return (
            <div key={option.value} className="flex flex-col">
              <button
                type="button"
                role={isMulti ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                onClick={() => handleSelect(option)}
                className={`group flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                  isSelected
                    ? 'border-cinema-gold bg-cinema-gold/15 text-cinema-white shadow-sm'
                    : 'border-cinema-charcoal-light bg-cinema-charcoal/50 text-cinema-white/90 hover:border-cinema-gold/50 hover:bg-cinema-charcoal'
                }`}
              >
                <span className="text-sm font-medium leading-snug sm:text-base">
                  {option.label}
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                    isSelected
                      ? 'border-cinema-gold bg-cinema-gold font-bold text-cinema-black'
                      : 'border-cinema-white/35 text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
              </button>

              {/* Inline reveal directly under the selected option for single-choice */}
              {!isMulti && isSelected && option.reveal && !dismissed && (
                <RevealCard
                  items={[option.reveal]}
                  onDismiss={() => setDismissed(true)}
                  variant="inline"
                />
              )}
            </div>
          );
        })}
      </div>

      {validationError && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-400">
          {validationError}
        </p>
      )}

      {/* Docked reveal above the sticky footer for multi-choice */}
      {isMulti && !dismissed && (
        <RevealCard
          items={activeReveals}
          onDismiss={() => setDismissed(true)}
          variant="docked"
        />
      )}
    </div>
  );
};
