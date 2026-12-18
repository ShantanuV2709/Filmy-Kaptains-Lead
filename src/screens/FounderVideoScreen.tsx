import React, { useRef, useState } from 'react';
import {
  APP_LINKS,
  VIDEO_CHAPTERS,
  type StepConfig,
} from '../config/assessment';
import type { VariantConfig } from '../types/funnel';

interface FounderVideoScreenProps {
  step: StepConfig;
  variants: VariantConfig;
  onVideoEvent: (event: 'started' | 'completed') => void;
}

export const FounderVideoScreen: React.FC<FounderVideoScreenProps> = ({
  step,
  variants,
  onVideoEvent,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [hasTrackedStart, setHasTrackedStart] = useState(false);
  const [hasTrackedComplete, setHasTrackedComplete] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const videoConfig = APP_LINKS.founderVideo[variants.videoDurationVariant];
  const hasRealVideo = Boolean(videoConfig.videoUrl);

  const handlePlay = () => {
    if (!hasTrackedStart) {
      setHasTrackedStart(true);
      try {
        onVideoEvent('started');
      } catch {
        // Never block progress if tracking fails
      }
    }
  };

  const handleEnded = () => {
    if (!hasTrackedComplete) {
      setHasTrackedComplete(true);
      try {
        onVideoEvent('completed');
      } catch {
        // Never block progress if tracking fails
      }
    }
  };

  const jumpToChapter = (idx: number, seconds: number) => {
    setActiveChapter(idx);
    if (videoRef.current) {
      try {
        videoRef.current.currentTime = seconds;
        void videoRef.current.play();
      } catch {
        // Ignore seek/play errors
      }
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-cinema-gold">
            Founder Briefing • {videoConfig.durationLabel}
          </span>
        </div>
        <h2 className="font-display text-2xl font-semibold leading-snug text-cinema-white sm:text-3xl">
          {step.title}
        </h2>
        {step.subtitle && (
          <p className="text-sm leading-relaxed text-cinema-white/75">{step.subtitle}</p>
        )}
      </div>

      {/* Video Player or Placeholder */}
      <div className="mt-5 overflow-hidden rounded-xl border border-cinema-charcoal-light bg-cinema-charcoal">
        {hasRealVideo ? (
          <video
            ref={videoRef}
            controls
            playsInline
            preload="metadata"
            poster={videoConfig.posterUrl || undefined}
            onPlay={handlePlay}
            onEnded={handleEnded}
            className="aspect-video w-full bg-black object-cover"
          >
            <source src={videoConfig.videoUrl} type="video/mp4" />
            {videoConfig.captionsUrl && (
              <track
                kind="captions"
                src={videoConfig.captionsUrl}
                srcLang="en"
                label="English"
                default
              />
            )}
          </video>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-b from-cinema-charcoal to-cinema-black p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cinema-gold/50 bg-cinema-gold/10 text-cinema-gold">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-cinema-white">
              Founder Introduction Video ({videoConfig.durationLabel})
            </p>
            <p className="mt-1 max-w-sm text-xs text-cinema-white/60">
              [CLIENT TO CONFIRM: Insert original Gautam Sharma set/bootcamp video URL, poster image, and .vtt captions]
            </p>
          </div>
        )}

        {/* Chapter dots matching PDF script beats */}
        <div className="border-t border-cinema-charcoal-light bg-cinema-black/60 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {VIDEO_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.time}
                type="button"
                onClick={() => jumpToChapter(idx, ch.seconds)}
                className={`rounded-md px-2.5 py-1 text-left text-[11px] transition-colors ${
                  activeChapter === idx
                    ? 'bg-cinema-gold text-cinema-black font-semibold'
                    : 'bg-cinema-charcoal text-cinema-white/75 hover:text-cinema-white'
                }`}
              >
                <span className="font-mono opacity-80">{ch.time}</span> · {ch.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collapsible script / captions fallback */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="text-xs font-medium text-cinema-gold underline underline-offset-4 hover:brightness-110"
        >
          {showTranscript ? 'Hide founder message transcript' : 'Read founder message transcript'}
        </button>

        {showTranscript && (
          <div className="mt-3 space-y-2.5 rounded-xl border border-cinema-charcoal-light bg-cinema-charcoal/50 p-4 text-xs leading-relaxed text-cinema-white/80">
            <p>
              “Imagine someone gives you a screenplay and asks you to make a film. Would you know
              where to begin? How to break down the screenplay, plan the budget, design the visual
              language, build your crew, schedule the shoot and eventually deliver the film?”
            </p>
            <p>
              “Hi, I am Gautam Sharma, a filmmaker and the founder of Filmy Kaptains. Having spent
              more than a decade working in the film industry, I have realised that one of the
              biggest challenges aspiring filmmakers face is the gap between learning filmmaking and
              actually practising it.”
            </p>
            <p>
              “Our programmes are designed around real industry workflows, professional filmmaking
              documents, practical assignments and mentorship from professionals who actively work
              in the film industry.”
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
