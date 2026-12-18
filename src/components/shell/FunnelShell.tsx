import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ActId } from '../../types/funnel';
import { FilmStripProgress } from './FilmStripProgress';

interface FunnelShellProps {
  currentAct: ActId;
  stepIndex: number;
  maxReachedIndex: number;
  totalSteps: number;
  stepKey: string;
  paperTheme?: boolean;
  canGoBack: boolean;
  onBack: () => void;
  onLogoClick?: () => void;
  onSwipeStep?: (direction: 'prev' | 'next') => void;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  showFooterCta?: boolean;
  onClapBegin?: boolean;
  children: React.ReactNode;
}

export const FunnelShell: React.FC<FunnelShellProps> = ({
  currentAct,
  stepIndex,
  maxReachedIndex,
  totalSteps,
  stepKey,
  paperTheme = false,
  canGoBack,
  onBack,
  onLogoClick,
  onSwipeStep,
  primaryCtaLabel,
  onPrimaryCta,
  primaryDisabled = false,
  primaryLoading = false,
  showFooterCta = true,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex flex-col transition-colors duration-500 ${
        paperTheme
          ? 'paper-theme bg-cinema-white text-cinema-black'
          : 'film-grain bg-cinema-black text-cinema-white'
      }`}
    >
      {/* Unified 35mm Film Header Rail (Logo + Current Act + Rotating Reel) */}
      <header className="relative z-20 shrink-0">
        <FilmStripProgress
          currentAct={currentAct}
          stepIndex={stepIndex}
          maxReachedIndex={maxReachedIndex}
          totalSteps={totalSteps}
          paperTheme={paperTheme}
          onLogoClick={onLogoClick}
          onSwipeStep={onSwipeStep}
        />
      </header>

      {/* Independent scrollable viewport so footer never gets pushed down */}
      <main
        id="fk-main-scroll"
        className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden"
      >
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepKey}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: 'easeOut' }}
              className="flex flex-1 flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Always-pinned mobile-friendly action bar */}
      {showFooterCta && primaryCtaLabel && onPrimaryCta && (
        <footer
          className={`relative z-20 shrink-0 border-t px-4 py-3.5 backdrop-blur-md ${
            paperTheme
              ? 'border-cinema-black/15 bg-cinema-white/95'
              : 'border-cinema-charcoal bg-cinema-black/95'
          }`}
        >
          <div className="mx-auto flex w-full max-w-2xl items-center gap-3">
            {canGoBack && (
              <button
                type="button"
                onClick={onBack}
                className={`min-h-[48px] rounded-lg border px-4 text-sm font-medium transition-colors ${
                  paperTheme
                    ? 'border-cinema-black/25 text-cinema-black hover:bg-cinema-black/5'
                    : 'border-cinema-charcoal-light text-cinema-white/80 hover:border-cinema-gold/50 hover:text-cinema-white'
                }`}
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={onPrimaryCta}
              disabled={primaryDisabled || primaryLoading}
              className={`min-h-[48px] flex-1 px-5 text-sm transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                paperTheme
                  ? 'rounded-lg bg-cinema-black font-semibold text-cinema-white hover:bg-cinema-charcoal'
                  : 'fk-btn-primary'
              }`}
            >
              {primaryLoading ? 'Saving…' : primaryCtaLabel}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};
