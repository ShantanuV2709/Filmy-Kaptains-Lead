import { sendCapiEvent } from './adapters/capi';
import type { ApiRequest, ApiResponse } from './application';

interface BookingBody {
  action?: 'book' | 'cancel';
  application_id?: string;
  slot_id?: string;
  appointment_at?: string;
  programme?: string;
  booking_id?: string;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (req.body ?? {}) as BookingBody;
  if (!body.application_id) {
    res.status(400).json({ error: 'Missing application_id' });
    return;
  }

  if (body.action === 'cancel') {
    res.status(200).json({
      ok: true,
      booking_status: 'cancelled',
      booking_id: body.booking_id ?? null,
    });
    return;
  }

  const bookingId = `CAL-${body.application_id.slice(0, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;

  await sendCapiEvent({
    eventName: 'Schedule',
    eventId: `schedule_${body.application_id}`,
  });

  res.status(200).json({
    ok: true,
    booking_status: 'confirmed',
    booking_id: bookingId,
    appointment_at: body.appointment_at,
    provider: process.env.BOOKING_PROVIDER ?? 'calendly_stub',
  });
}
