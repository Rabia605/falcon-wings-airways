import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MailCheck } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SeatMap, type CabinClass, type SelectedSeat } from '../components/SeatMap';
import { EndpointNotice } from '../components/EndpointNotice';
import { useToast } from '../components/Toast';
import { extractTextReply, postToService, ServiceRequestError } from '../lib/serviceClient';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseCabinParam(value: string | null): CabinClass {
  if (value === 'First Class' || value === 'Business Class' || value === 'Economy') {
    return value;
  }
  return 'Business Class';
}

export function BookingPage() {
  usePageMeta(
    'Seat Reservation Service — Falcon Wings Airways',
    'Select your preferred cabin seat on the Falcon Wings Airways visual seat map and request confirmation with our reservation manager.',
  );

  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [activeCabin, setActiveCabin] = useState<CabinClass>(
    parseCabinParam(searchParams.get('cabin')),
  );
  const [selectedSeat, setSelectedSeat] = useState<SelectedSeat | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [route, setRoute] = useState(
    searchParams.get('from') && searchParams.get('to')
      ? `${searchParams.get('from')!.toUpperCase()} — ${searchParams.get('to')!.toUpperCase()}`
      : 'DXB — LHR',
  );
  const [flightNumber, setFlightNumber] = useState('FW101');
  const [travelDate, setTravelDate] = useState(searchParams.get('date') ?? '2026-12-28');
  const [meetingSlot, setMeetingSlot] = useState('Morning (09:00 – 12:00 GST)');
  const [notes, setNotes] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!selectedSeat) {
      next.seat = 'Please select an available seat on the cabin map.';
    }
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!flightNumber.trim()) {
      next.flightNumber = 'Please enter a flight number.';
    }
    if (!travelDate) {
      next.travelDate = 'Please choose a departure date.';
    }
    if (!acknowledged) {
      next.acknowledged =
        'Please tick the acknowledgement box to request seat verification and a meeting with our Manager.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !selectedSeat) return;

    setLoading(true);
    setRequestError(null);
    setConfirmation(null);

    try {
      const data = await postToService('BOOKING_EMAIL_WEBHOOK_URL', {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        route: route.trim(),
        flightNumber: flightNumber.trim().toUpperCase(),
        travelDate,
        seatNumber: selectedSeat.seatNumber,
        cabinClass: selectedSeat.cabinClass,
        seatPosition: selectedSeat.position,
        preferredMeetingSlot: meetingSlot,
        notes: notes.trim(),
        acknowledged: true,
      });

      const msg = extractTextReply(
        data,
        `Your request for seat ${selectedSeat.seatNumber} (${selectedSeat.cabinClass}) has been emailed to our reservation desk to verify availability and schedule your meeting with the Manager.`,
      );
      setConfirmation(msg);
      showToast({
        type: 'success',
        title: 'Confirmation request sent',
        message: `Seat ${selectedSeat.seatNumber} forwarded to our reservation manager.`,
      });
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to send your booking confirmation request right now.';
      setRequestError(msg);
      showToast({ type: 'error', title: 'Request failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ServiceHero
        kicker="Seat Reservation Service"
        title="Visual Seat Selection & Confirmation"
        description="Explore our First, Business, and Economy cabin layouts, select your preferred seat, and request an availability confirmation and meeting with our Reservation Manager."
        image={MEDIA_ASSETS.cabinFirst}
        imageAlt="Falcon Wings Airways First Class suite interior"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8">
          <EndpointNotice serviceKey="BOOKING_EMAIL_WEBHOOK_URL" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Seat Map */}
            <Card padding="lg" className="lg:col-span-7">
              <SeatMap
                selectedSeat={selectedSeat}
                onSelectSeat={(seat) => {
                  setSelectedSeat(seat);
                  setErrors((prev) => ({ ...prev, seat: '' }));
                }}
                activeCabin={activeCabin}
                onCabinChange={(cabin) => {
                  setActiveCabin(cabin);
                  if (selectedSeat && selectedSeat.cabinClass !== cabin) {
                    setSelectedSeat(null);
                  }
                }}
              />
              {errors.seat && (
                <p className="mt-4 text-xs font-medium text-[#B3261E]">{errors.seat}</p>
              )}
            </Card>

            {/* Passenger Details & Confirmation */}
            <Card padding="lg" className="lg:col-span-5">
              <div className="pb-5 mb-6 border-b border-[#0A1F44]/10 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A68232]">
                    Selected Seat
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-2xl font-medium text-[#0A1F44] tabular-nums">
                    {selectedSeat ? `Seat ${selectedSeat.seatNumber}` : 'None selected'}
                  </p>
                </div>
                {selectedSeat && (
                  <div className="text-right text-xs text-[#5B6478]">
                    <p className="font-semibold text-[#0A1F44]">{selectedSeat.cabinClass}</p>
                    <p>{selectedSeat.position}</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Thomas Lindholm"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-[#B3261E]">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-email" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Email
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs text-[#B3261E]">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="bk-phone" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Phone (Optional)
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 50 000 0000"
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] tabular-nums focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-flight" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Flight Number
                    </label>
                    <input
                      id="bk-flight"
                      type="text"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm uppercase text-[#0A1F44] tabular-nums focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    />
                    {errors.flightNumber && (
                      <p className="mt-1 text-xs text-[#B3261E]">{errors.flightNumber}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="bk-date" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Travel Date
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] tabular-nums focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    />
                    {errors.travelDate && (
                      <p className="mt-1 text-xs text-[#B3261E]">{errors.travelDate}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-route" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Route
                    </label>
                    <input
                      id="bk-route"
                      type="text"
                      value={route}
                      onChange={(e) => setRoute(e.target.value)}
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-slot" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                      Manager Meeting Window
                    </label>
                    <select
                      id="bk-slot"
                      value={meetingSlot}
                      onChange={(e) => setMeetingSlot(e.target.value)}
                      className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3 py-2.5 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                    >
                      <option>Morning (09:00 – 12:00 GST)</option>
                      <option>Afternoon (13:00 – 17:00 GST)</option>
                      <option>Evening (17:00 – 20:00 GST)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-notes" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0A1F44] mb-1.5">
                    Special Notes (Optional)
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Meal preference, wheelchair assistance, or lounge request..."
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none resize-none"
                  />
                </div>

                {/* Mandatory Acknowledgement Checkbox */}
                <div className="rounded-xl bg-[#FAF7F0] border border-[#0A1F44]/12 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acknowledged}
                      onChange={(e) => {
                        setAcknowledged(e.target.checked);
                        if (e.target.checked) {
                          setErrors((prev) => ({ ...prev, acknowledged: '' }));
                        }
                      }}
                      className="mt-1 h-4 w-4 rounded accent-[#0A1F44] shrink-0"
                    />
                    <span className="text-xs leading-relaxed text-[#0A1F44]/85">
                      I acknowledge that submitting this request emails our reservation desk to verify live seat availability and arrange a confirmation meeting with the Falcon Wings Manager.
                    </span>
                  </label>
                  {errors.acknowledged && (
                    <p className="mt-2 text-xs text-[#B3261E]">{errors.acknowledged}</p>
                  )}
                </div>

                {requestError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#B3261E]/30 bg-[#B3261E]/5 p-3.5 text-xs text-[#B3261E]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{requestError}</p>
                  </div>
                )}

                {confirmation && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#1F8A5B]/35 bg-[#1F8A5B]/6 p-3.5 text-xs text-[#0A1F44]">
                    <CheckCircle2 className="w-4 h-4 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#1F8A5B]">Request emailed</p>
                      <p className="mt-1 leading-relaxed text-[#5B6478]">{confirmation}</p>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  isLoading={loading}
                  disabled={!acknowledged}
                  className="w-full"
                >
                  <MailCheck className="w-4 h-4" aria-hidden="true" />
                  Confirm Seat Request
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
