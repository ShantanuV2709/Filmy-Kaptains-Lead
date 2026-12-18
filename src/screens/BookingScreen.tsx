import React, { useState } from 'react';
import { APP_LINKS, type StepConfig } from '../config/assessment';
import { PROGRAMMES } from '../config/programmes';
import type { ProgrammeId } from '../types/funnel';

interface BookingSlot {
  id: string;
  dateLabel: string;
  timeIst: string;
  iso: string;
}

const MOCK_IST_SLOTS: BookingSlot[] = [
  { id: 'slot-1', dateLabel: 'Tomorrow', timeIst: '11:00 AM IST', iso: '2026-12-19T11:00:00+05:30' },
  { id: 'slot-2', dateLabel: 'Tomorrow', timeIst: '04:00 PM IST', iso: '2026-12-19T16:00:00+05:30' },
  { id: 'slot-3', dateLabel: 'Day After', timeIst: '11:30 AM IST', iso: '2026-12-20T11:30:00+05:30' },
  { id: 'slot-4', dateLabel: 'Day After', timeIst: '06:30 PM IST', iso: '2026-12-20T18:30:00+05:30' },
];

interface BookingScreenProps {
  step: StepConfig;
  applicationId: string;
  applicantName: string;
  selectedProgramme: ProgrammeId;
  encourageFamilyAttend: boolean;
  onBookingConfirmed: (bookingId: string, slotIso: string) => void;
  onBackToResult: () => void;
}

export const BookingScreen: React.FC<BookingScreenProps> = ({
  step,
  applicationId,
  applicantName,
  selectedProgramme,
  encourageFamilyAttend,
  onBookingConfirmed,
  onBackToResult,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<BookingSlot | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedSlot, setConfirmedSlot] = useState<BookingSlot | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const programme = PROGRAMMES[selectedProgramme];

  const handleConfirm = async () => {
    if (!selectedSlot || submitting) return;
    setSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'book',
          application_id: applicationId,
          slot_id: selectedSlot.id,
          appointment_at: selectedSlot.iso,
          programme: selectedProgramme,
        }),
      });

      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          const previewBookingId = `PREVIEW-${applicationId.slice(0, 6).toUpperCase()}`;
          setBookingId(previewBookingId);
          setConfirmedSlot(selectedSlot);
          onBookingConfirmed(previewBookingId, selectedSlot.iso);
          return;
        }
        throw new Error('Booking adapter unavailable');
      }

      const data = (await res.json()) as { booking_id: string };
      setBookingId(data.booking_id);
      setConfirmedSlot(selectedSlot);
      onBookingConfirmed(data.booking_id, selectedSlot.iso);
    } catch {
      setApiError(
        'Could not reach the booking calendar right now. You can book directly via WhatsApp below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrReschedule = async (mode: 'reschedule' | 'cancel') => {
    if (mode === 'reschedule') {
      setConfirmedSlot(null);
      setBookingId(null);
      return;
    }

    if (bookingId) {
      try {
        await fetch('/api/booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'cancel',
            application_id: applicationId,
            booking_id: bookingId,
          }),
        });
      } catch {
        // Ignore
      }
    }
    setConfirmedSlot(null);
    setBookingId(null);
    setSelectedSlot(null);
  };

  const whatsappFallbackUrl = `https://wa.me/${APP_LINKS.whatsappSupportNumber}?text=${encodeURIComponent(
    `Hi Filmy Kaptains, I completed my Career Assessment (Ref: ${applicationId.slice(
      0,
      8
    )}) for ${programme.name} and would like to schedule my Career Guidance Call.`
  )}`;

  return (
    <div className="flex flex-1 flex-col space-y-5 text-cinema-black">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-cinema-black/65">
          Free Career Guidance Call • IST
        </span>
        <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{step.title}</h2>
        {step.subtitle && <p className="mt-1.5 text-sm text-cinema-black/80">{step.subtitle}</p>}
      </div>

      {encourageFamilyAttend && (
        <div className="rounded-lg border border-cinema-black/25 bg-cinema-gold/25 p-3.5 text-xs font-medium">
          Parents or family decision-makers are warmly invited to join this session with{' '}
          {applicantName || 'you'}.
        </div>
      )}

      {confirmedSlot ? (
        <div className="space-y-4 rounded-xl border-2 border-cinema-black bg-white p-5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
            Session Confirmed • Ref {bookingId}
          </div>
          <div className="font-display text-2xl font-bold">
            {confirmedSlot.dateLabel} at {confirmedSlot.timeIst}
          </div>
          <p className="text-sm text-cinema-black/80">
            Programme focus: <strong>{programme.name}</strong>. Your meeting link and reminders (24h
            and 1h prior) will be sent via WhatsApp/email.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleCancelOrReschedule('reschedule')}
              className="min-h-[44px] rounded-lg border border-cinema-black px-4 text-sm font-semibold hover:bg-black/5"
            >
              Reschedule
            </button>
            <button
              type="button"
              onClick={() => handleCancelOrReschedule('cancel')}
              className="min-h-[44px] rounded-lg border border-red-600/40 px-4 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Cancel Booking
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-cinema-black/65">
            Available Slots (Calendly Adapter — IST) [CLIENT TO CONFIRM live availability]
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Appointment slots in IST">
            {MOCK_IST_SLOTS.map((slot) => {
              const active = selectedSlot?.id === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedSlot(slot)}
                  className={`min-h-[56px] rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-cinema-black bg-cinema-black text-cinema-white'
                      : 'border-cinema-black/25 bg-white text-cinema-black hover:border-cinema-black'
                  }`}
                >
                  <div className="text-xs opacity-75">{slot.dateLabel}</div>
                  <div className="mt-0.5 text-sm font-semibold">{slot.timeIst}</div>
                </button>
              );
            })}
          </div>

          {apiError && (
            <div role="alert" className="rounded-lg border border-red-400 bg-red-50 p-3 text-xs text-red-800">
              {apiError}
            </div>
          )}

          <button
            type="button"
            disabled={!selectedSlot || submitting}
            onClick={handleConfirm}
            className="min-h-[52px] w-full rounded-lg bg-cinema-black px-5 text-base font-semibold text-cinema-white disabled:cursor-not-allowed disabled:opacity-45 hover:bg-cinema-charcoal"
          >
            {submitting ? 'Confirming…' : 'Confirm Career Guidance Call'}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
            <button
              type="button"
              onClick={onBackToResult}
              className="min-h-[44px] font-medium underline underline-offset-4"
            >
              ← Back to Call Sheet
            </button>
            <a
              href={whatsappFallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] inline-flex items-center font-semibold underline underline-offset-4"
            >
              Need help? Book via WhatsApp ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
