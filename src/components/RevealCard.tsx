import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { RevealContent } from '../config/assessment';
import { PROGRAMMES } from '../config/programmes';

interface RevealCardProps {
  items: RevealContent[];
  onDismiss: () => void;
  variant?: 'inline' | 'docked';
}

export const RevealCard: React.FC<RevealCardProps> = ({
  items,
  onDismiss,
  variant = 'inline',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (items.length > 0 && variant === 'inline' && cardRef.current) {
      cardRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }, [items, variant, prefersReducedMotion]);

  return (
    <div
      aria-live="polite"
      className={
        variant === 'docked'
          ? 'sticky bottom-2 z-10 mt-4'
          : 'mt-2.5'
      }
    >
      <AnimatePresence>
        {items.length > 0 && (
          <motion.aside
            ref={cardRef}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className={`rounded-xl border-2 border-cinema-gold bg-cinema-gold p-4 text-cinema-black shadow-[4px_4px_0px_rgba(232,187,101,0.3)] ${
              variant === 'docked' ? 'max-h-44 overflow-y-auto' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="space-y-2.5">
                {items.map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-cinema-black">
                        {item.title}
                      </span>
                      {item.mappedProgramme && (
                        <span className="rounded bg-cinema-black px-2 py-0.5 text-[10px] font-semibold text-cinema-gold">
                          Maps to: {PROGRAMMES[item.mappedProgramme].name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium leading-relaxed text-cinema-black/90 sm:text-sm">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss insight"
                className="min-h-[32px] min-w-[32px] shrink-0 rounded-md text-xs font-bold text-cinema-black/70 hover:bg-cinema-black/10 hover:text-cinema-black"
              >
                ✕
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};
