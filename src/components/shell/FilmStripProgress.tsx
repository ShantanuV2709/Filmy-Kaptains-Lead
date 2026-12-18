import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ACTS_META } from '../../config/assessment';
import type { ActId } from '../../types/funnel';

interface FilmStripProgressProps {
  currentAct: ActId;
  stepIndex: number;
  maxReachedIndex: number;
  totalSteps: number;
  paperTheme?: boolean;
  onLogoClick?: () => void;
  onSwipeStep?: (direction: 'prev' | 'next') => void;
}

export const FilmStripProgress: React.FC<FilmStripProgressProps> = ({
  currentAct,
  stepIndex,
  maxReachedIndex,
  totalSteps,
  paperTheme = false,
  onLogoClick,
  onSwipeStep,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const pointerStartX = React.useRef<number | null>(null);
  const currentActLabel = ACTS_META[currentAct].label;
  const percent = totalSteps > 1 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null || !onSwipeStep) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;

    if (Math.abs(deltaX) < 36) return;
    if (deltaX > 0 && stepIndex > 0) {
      // Swipe right -> go back to previous filled section
      onSwipeStep('prev');
    } else if (deltaX < 0 && stepIndex < maxReachedIndex) {
      // Swipe left -> go forward only up to furthest unlocked section
      onSwipeStep('next');
    }
  };

  // Advance sprocket perforations continuously in one direction without wrapping back
  const sprocketShift = -(stepIndex * 48);
  const reelRotation = stepIndex * 60;

  const sprocketSvgDataUri = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='10' viewBox='0 0 24 10'%3E%3Crect x='2' y='2' width='10' height='6' rx='1.5' fill='%23F5F2EC' fill-opacity='0.32'/%3E%3C/svg%3E")`;

  const sprocketTrack = (
    <div
      className={`w-full overflow-hidden py-1.5 ${paperTheme ? 'bg-[#18181B]' : 'bg-[#08080A]'}`}
      aria-hidden="true"
    >
      <div
        className="h-[10px] w-full bg-repeat-x"
        style={{
          backgroundImage: sprocketSvgDataUri,
          backgroundPositionX: `${sprocketShift}px`,
          transition: prefersReducedMotion
            ? 'none'
            : 'background-position-x 0.42s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
      />
    </div>
  );

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStartX.current = null;
      }}
      className={`w-full select-none overflow-hidden border-b transition-colors duration-300 touch-pan-y cursor-grab active:cursor-grabbing ${paperTheme
        ? 'border-cinema-black/25 bg-[#EAE4D8] text-cinema-black'
        : 'border-cinema-gold/25 bg-[#121215] text-cinema-white'
        }`}
      aria-label="Assessment header and progress (swipe left or right to navigate visited steps)"
    >
      {/* Top 35mm film sprocket rail spanning full width */}
      {sprocketTrack}

      {/* Film body spanning the whole header section */}
      <div
        className={`relative overflow-hidden border-y ${paperTheme ? 'border-cinema-black/15' : 'border-white/10'
          }`}
      >
        {/* Subtle vertical film-frame dividers spanning full width */}
        <div
          className="pointer-events-none absolute inset-0 flex justify-between opacity-20"
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-full w-px ${paperTheme ? 'bg-cinema-black/30' : 'bg-white/25'
                }`}
            />
          ))}
        </div>

        <div className="relative mx-auto flex max-w-2xl items-stretch justify-between pl-4 pr-14 sm:px-4">
          {/* Left: Font logo, Current Act, and Progress Bar */}
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 py-3">
            <div>
              <button
                type="button"
                onClick={onLogoClick}
                aria-label="Return to welcome screen"
                className="block text-left font-display text-2xl font-bold leading-none tracking-wide transition-opacity hover:opacity-85 sm:text-[26px]"
              >
                Filmy{' '}
                <span
                  className={
                    paperTheme
                      ? 'underline decoration-cinema-black/40'
                      : 'text-cinema-gold'
                  }
                >
                  Kaptains
                </span>
              </button>
              <span
                className={`mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${paperTheme ? 'text-cinema-black' : 'text-cinema-gold'
                  }`}
              >
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${paperTheme ? 'bg-cinema-black' : 'bg-cinema-gold'
                    }`}
                  aria-hidden="true"
                />
                {currentActLabel}
              </span>
            </div>

            {/* Thin progress bar */}
            <div
              className={`h-1 w-full overflow-hidden rounded-full ${paperTheme ? 'bg-cinema-black/15' : 'bg-cinema-charcoal'
                }`}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${currentActLabel} — step ${stepIndex + 1} of ${totalSteps}`}
            >
              <div
                className={`h-full transition-all duration-300 ${paperTheme ? 'bg-cinema-black' : 'bg-cinema-gold'
                  }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right viewport corner: Half-clipped 6-spoke vintage film reel spanning full film-body height */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 flex w-[44px] items-center overflow-hidden sm:w-[48px]"
          aria-hidden="true"
        >
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotate: reelRotation }}
              transition={{ duration: 0.48, ease: 'easeOut' }}
              className="h-[88px] w-[88px] shrink-0 sm:h-[96px] sm:w-[96px]"
            >
              <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
                <defs>
                  <mask id="fk-reel-cutouts">
                    <rect width="120" height="120" fill="white" />
                    <circle cx="60" cy="24" r="11.5" fill="black" />
                    <circle cx="91.2" cy="42" r="11.5" fill="black" />
                    <circle cx="91.2" cy="78" r="11.5" fill="black" />
                    <circle cx="60" cy="96" r="11.5" fill="black" />
                    <circle cx="28.8" cy="78" r="11.5" fill="black" />
                    <circle cx="28.8" cy="42" r="11.5" fill="black" />
                  </mask>
                </defs>

                {/* Inner wound film roll grooves (neutral dark steel, no gold aura) */}
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill={paperTheme ? '#3D3B38' : '#18181B'}
                  stroke="#52525B"
                  strokeWidth="0.8"
                />
                <circle cx="60" cy="60" r="36" stroke="#3F3F46" strokeWidth="0.7" />
                <circle cx="60" cy="60" r="30" stroke="#3F3F46" strokeWidth="0.7" />
                <circle cx="60" cy="60" r="24" stroke="#3F3F46" strokeWidth="0.7" />

                {/* Main brushed-gunmetal reel plate with 6 circular cutouts */}
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill={paperTheme ? '#2C2A27' : '#26262A'}
                  stroke="#71717A"
                  strokeWidth="2"
                  mask="url(#fk-reel-cutouts)"
                />

                {/* Outer metallic bevel ring */}
                <circle cx="60" cy="60" r="51.5" stroke="#52525B" strokeWidth="1" />

                {/* 6 radial spokes */}
                {[0, 60, 120, 180, 240, 300].map((angle) => (
                  <line
                    key={angle}
                    x1="60"
                    y1="17"
                    x2="60"
                    y2="52"
                    stroke="#71717A"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    transform={`rotate(${angle} 60 60)`}
                  />
                ))}

                {/* Center hub ring & slotted spindle */}
                <circle
                  cx="60"
                  cy="60"
                  r="15"
                  fill={paperTheme ? '#EAE4D8' : '#18181B'}
                  stroke="#71717A"
                  strokeWidth="1.6"
                />
                <circle cx="60" cy="60" r="4.5" fill="#71717A" />
                <line
                  x1="57"
                  y1="57"
                  x2="63"
                  y2="63"
                  stroke={paperTheme ? '#EAE4D8' : '#121215'}
                  strokeWidth="1.5"
                />
              </svg>
            </motion.div>
        </div>
      </div>

      {/* Bottom 35mm film sprocket rail spanning full width */}
      {sprocketTrack}
    </div>
  );
};
