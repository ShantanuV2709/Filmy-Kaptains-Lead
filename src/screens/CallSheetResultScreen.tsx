import React, { useState } from 'react';
import { APP_LINKS } from '../config/assessment';
import { PROGRAMMES } from '../config/programmes';
import { RESULT_COPY } from '../config/resultCopy';
import type { ClientResultPayload, VariantConfig } from '../types/funnel';

interface CallSheetResultScreenProps {
  applicantName: string;
  city: string;
  result: ClientResultPayload;
  variants: VariantConfig;
  onBookCall: () => void;
  onOpenGrantStub?: () => void;
  onExploreAlternative: () => void;
}

function downloadCallSheetPng(
  applicantName: string,
  city: string,
  programmeName: string,
  fee: string,
  mode: string,
  stampLabel: string,
  applicationId: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm paper background
  ctx.fillStyle = '#F5F2EC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer border
  ctx.strokeStyle = '#101010';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Header bar
  ctx.fillStyle = '#101010';
  ctx.fillRect(36, 36, canvas.width - 72, 110);

  ctx.fillStyle = '#E8BB65';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('FILMY KAPTAINS • PRODUCTION CALL SHEET', 64, 82);

  ctx.fillStyle = '#F5F2EC';
  ctx.font = '16px monospace';
  ctx.fillText(`REF: ${applicationId.slice(0, 8).toUpperCase()}`, 64, 116);

  // Applicant block
  ctx.fillStyle = '#101010';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(applicantName || 'Aspiring Filmmaker', 64, 210);

  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#292929';
  ctx.fillText(`LOCATION: ${city || 'India'}`, 64, 245);

  // Divider
  ctx.strokeStyle = '#101010';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 275);
  ctx.lineTo(canvas.width - 64, 275);
  ctx.stroke();

  // Programme details
  ctx.fillStyle = '#292929';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('RECOMMENDED PROGRAMME', 64, 325);

  ctx.fillStyle = '#101010';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(programmeName, 64, 368);

  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#292929';
  ctx.fillText(`MODE: ${mode}`, 64, 412);
  ctx.fillText(`PROPOSED FEE: ${fee}`, 64, 446);

  // Stamp box
  ctx.save();
  ctx.translate(620, 320);
  ctx.rotate(-0.08);
  ctx.strokeStyle = '#101010';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 220, 66);
  ctx.fillStyle = '#101010';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(stampLabel, 110, 40);
  ctx.restore();

  // Footer note
  ctx.fillStyle = '#292929';
  ctx.font = '16px monospace';
  ctx.fillText('FILMY KAPTAINS • GAUTAM SHARMA', 64, 1020);
  ctx.fillText('Save this call sheet for your career guidance session.', 64, 1050);

  const link = document.createElement('a');
  link.download = `Filmy-Kaptains-Call-Sheet-${applicationId.slice(0, 8)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const CallSheetResultScreen: React.FC<CallSheetResultScreenProps> = ({
  applicantName,
  city,
  result,
  variants,
  onBookCall,
  onOpenGrantStub,
  onExploreAlternative,
}) => {
  const [updatesRequested, setUpdatesRequested] = useState(false);
  const [copiedResume, setCopiedResume] = useState(false);

  const copy = RESULT_COPY[result.result_template];
  const programme = PROGRAMMES[result.selected_programme];

  const handleCopyResume = async () => {
    try {
      await navigator.clipboard.writeText(result.resume_url);
      setCopiedResume(true);
      window.setTimeout(() => setCopiedResume(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="flex flex-1 flex-col space-y-6">
      {/* Call Sheet Document */}
      <article className="relative overflow-hidden rounded-xl border-2 border-cinema-black bg-cinema-white shadow-md">
        {/* Call Sheet Header Block */}
        <div className="bg-cinema-black px-5 py-4 text-cinema-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-cinema-gold">
              Production Call Sheet
            </span>
            <span className="font-mono text-xs text-cinema-white/75">
              REF #{result.application_id.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">
            {copy.heading}
          </h1>
        </div>

        <div className="space-y-5 p-5 text-cinema-black">
          {/* Top Metadata Grid + Stamp */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cinema-black/20 pb-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] uppercase tracking-wider text-cinema-black/60">
                Applicant
              </div>
              <div className="font-display text-2xl font-bold">
                {applicantName || 'Aspiring Filmmaker'}
              </div>
              <div className="text-xs font-medium text-cinema-black/75">
                City: {city || 'India'}
              </div>
            </div>

            {/* Call Sheet Stamp */}
            <div
              className="-rotate-2 rounded border-2 border-cinema-black px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-cinema-black"
              aria-label={`Status: ${copy.stampLabel}`}
            >
              {copy.stampLabel}
            </div>
          </div>

          {/* Exact PDF Result Message */}
          <p className="text-sm leading-relaxed text-cinema-black/90 sm:text-base">
            {copy.body}
          </p>

          {/* Programme Summary Box */}
          <div className="rounded-lg border border-cinema-black/20 bg-black/[0.03] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cinema-black/60">
                  Programme
                </div>
                <div className="mt-0.5 font-semibold text-cinema-black">{programme.name}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cinema-black/60">
                  Proposed Fee
                </div>
                <div className="mt-0.5 font-semibold text-cinema-black">
                  {programme.displayedFee}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cinema-black/60">
                  Format / Mode
                </div>
                <div className="mt-0.5 text-sm font-medium text-cinema-black">
                  {programme.modeLabel}
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-cinema-black/15 pt-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-cinema-black/60">
                What’s Included
              </div>
              <ul className="mt-1.5 space-y-1 text-xs text-cinema-black/85">
                {programme.inclusions.map((inc) => (
                  <li key={inc}>• {inc}</li>
                ))}
              </ul>
            </div>
          </div>

          {result.encourage_family_attend && (
            <div className="rounded-lg border border-cinema-black/25 bg-cinema-gold/25 p-3 text-xs font-medium text-cinema-black">
              Since admission is a joint/family decision, you are welcome to invite your parents or
              family members to your counselling session so everyone’s questions can be addressed
              together.
            </div>
          )}

          {/* Primary & Secondary CTAs */}
          <div className="space-y-2.5 pt-2">
            {result.result_template === 'A_hot' && (
              <button
                type="button"
                onClick={onBookCall}
                className="min-h-[52px] w-full rounded-lg bg-cinema-black px-5 text-base font-semibold text-cinema-white transition-colors hover:bg-cinema-charcoal"
              >
                {copy.primaryCta}
              </button>
            )}

            {result.result_template === 'B_warm_nurture' && (
              <>
                <button
                  type="button"
                  onClick={() => setUpdatesRequested(true)}
                  className="min-h-[52px] w-full rounded-lg bg-cinema-black px-5 text-base font-semibold text-cinema-white transition-colors hover:bg-cinema-charcoal"
                >
                  {updatesRequested ? 'Programme Updates Requested ✓' : copy.primaryCta}
                </button>
                {result.show_counselling_cta && (
                  <button
                    type="button"
                    onClick={onBookCall}
                    className="min-h-[48px] w-full rounded-lg border border-cinema-black px-5 text-sm font-semibold text-cinema-black hover:bg-black/5"
                  >
                    {copy.secondaryCta}
                  </button>
                )}
              </>
            )}

            {result.result_template === 'C_free_learning' && (
              <a
                href={APP_LINKS.freeLessonsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[52px] w-full items-center justify-center rounded-lg bg-cinema-black px-5 text-base font-semibold text-cinema-white transition-colors hover:bg-cinema-charcoal"
              >
                {copy.primaryCta} ↗
              </a>
            )}

            {result.result_template === 'alternative' && (
              <>
                <button
                  type="button"
                  onClick={onExploreAlternative}
                  className="min-h-[52px] w-full rounded-lg bg-cinema-black px-5 text-base font-semibold text-cinema-white transition-colors hover:bg-cinema-charcoal"
                >
                  {copy.primaryCta}
                </button>
                <button
                  type="button"
                  onClick={onBookCall}
                  className="min-h-[48px] w-full rounded-lg border border-cinema-black px-5 text-sm font-semibold text-cinema-black hover:bg-black/5"
                >
                  {copy.secondaryCta}
                </button>
              </>
            )}

            {variants.grantScreenEnabled && onOpenGrantStub && (
              <button
                type="button"
                onClick={onOpenGrantStub}
                className="min-h-[44px] w-full text-xs font-medium text-cinema-black/75 underline underline-offset-4 hover:text-cinema-black"
              >
                Apply for Optional Emerging Filmmaker Grant (Manual Review)
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Utility actions: Download PNG Call Sheet & Copy Resume Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-cinema-black/75">
        <button
          type="button"
          onClick={() =>
            downloadCallSheetPng(
              applicantName,
              city,
              programme.name,
              programme.displayedFee,
              programme.modeLabel,
              copy.stampLabel,
              result.application_id
            )
          }
          className="min-h-[44px] rounded-lg border border-cinema-black/25 px-4 font-semibold text-cinema-black hover:bg-black/5"
        >
          Download Call Sheet (PNG)
        </button>

        <button
          type="button"
          onClick={handleCopyResume}
          className="min-h-[44px] rounded-lg border border-cinema-black/25 px-4 font-medium text-cinema-black hover:bg-black/5"
        >
          {copiedResume ? 'Resume Link Copied ✓' : 'Copy Save & Resume Link'}
        </button>
      </div>
    </div>
  );
};
