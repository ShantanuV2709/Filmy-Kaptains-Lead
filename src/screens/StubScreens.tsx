import React, { useState } from 'react';
import type { StepConfig } from '../config/assessment';

interface GrantStubScreenProps {
  step: StepConfig;
  onSubmitGrant: (data: {
    grant_reason: string;
    grant_ambitions: string;
    grant_work_url: string;
    grant_arrangeable_amount: string;
  }) => void;
  onBack: () => void;
}

export const GrantStubScreen: React.FC<GrantStubScreenProps> = ({
  step,
  onSubmitGrant,
  onBack,
}) => {
  const [reason, setReason] = useState('');
  const [ambitions, setAmbitions] = useState('');
  const [workUrl, setWorkUrl] = useState('');
  const [amount, setAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitGrant({
      grant_reason: reason,
      grant_ambitions: ambitions,
      grant_work_url: workUrl,
      grant_arrangeable_amount: amount,
    });
    setSubmitted(true);
  };

  return (
    <div className="space-y-4 text-cinema-black">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-cinema-black/60">
          Manual Review Stub
        </span>
        <h2 className="mt-1 font-display text-2xl font-semibold">{step.title}</h2>
        <p className="mt-1 text-xs text-cinema-black/75">{step.subtitle}</p>
      </div>

      {submitted ? (
        <div className="rounded-xl border border-cinema-black bg-white p-4 text-sm">
          Your request has been logged for manual review. There is no guaranteed grant or discount.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold">Why assistance is needed</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-lg border border-cinema-black/25 bg-white p-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Career ambitions</label>
            <textarea
              required
              rows={2}
              value={ambitions}
              onChange={(e) => setAmbitions(e.target.value)}
              className="mt-1 w-full rounded-lg border border-cinema-black/25 bg-white p-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Optional creative work URL</label>
            <input
              type="url"
              value={workUrl}
              onChange={(e) => setWorkUrl(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-cinema-black/25 bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Amount you can arrange (INR)</label>
            <input
              type="text"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-cinema-black/25 bg-white px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-lg bg-cinema-black text-sm font-semibold text-cinema-white"
          >
            {step.ctaLabel}
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] text-xs font-medium underline underline-offset-4"
      >
        ← Back to Call Sheet
      </button>
    </div>
  );
};

export const DepositStubScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="space-y-4 text-cinema-black">
    <h2 className="font-display text-2xl font-semibold">
      ₹499 Refundable Booking Deposit (Disabled in MVP)
    </h2>
    <p className="text-sm text-cinema-black/80">
      Razorpay deposit testing is feature-flagged off until owner approval of cancellation,
      no-show, and refund policy terms.
    </p>
    <button
      type="button"
      onClick={onBack}
      className="min-h-[44px] rounded-lg border border-cinema-black px-4 text-sm font-semibold"
    >
      ← Back
    </button>
  </div>
);
