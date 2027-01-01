import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EndpointNotice } from '../components/EndpointNotice';
import { useToast } from '../components/Toast';
import { extractTextReply, postToService, ServiceRequestError } from '../lib/serviceClient';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

const SEAT_OPTIONS = ['Window', 'Aisle', 'Middle', 'No Preference'] as const;
type SeatPref = (typeof SEAT_OPTIONS)[number];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  usePageMeta(
    'Customer Registration Service — Falcon Wings Airways',
    'Register your Falcon Wings Airways passenger profile and save your preferred cabin seat position.',
  );

  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [address, setAddress] = useState('');
  const [preferredSeat, setPreferredSeat] = useState<SeatPref>('Window');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!contact.trim() || contact.trim().length < 7) {
      next.contact = 'Please enter a valid phone or contact number.';
    }
    if (!address.trim() || address.trim().length < 8) {
      next.address = 'Please enter your full residential or mailing address.';
    }
    if (!preferredSeat) {
      next.preferredSeat = 'Please choose a seat preference.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSubmitError(null);
    setConfirmation(null);

    try {
      const data = await postToService('REGISTER_WEBHOOK_URL', {
        name: name.trim(),
        email: email.trim(),
        contact: contact.trim(),
        address: address.trim(),
        preferredSeat,
      });

      const msg = extractTextReply(
        data,
        `Thank you, ${name.trim()}. Your profile and ${preferredSeat} seat preference have been recorded.`,
      );
      setConfirmation(msg);
      showToast({
        type: 'success',
        title: 'Registration submitted',
        message: 'Your passenger profile has been saved to our Google Sheet.',
      });
      setName('');
      setEmail('');
      setContact('');
      setAddress('');
      setPreferredSeat('Window');
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to submit your registration right now.';
      setSubmitError(msg);
      showToast({ type: 'error', title: 'Registration failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ServiceHero
        kicker="Customer Registration Service"
        title="Register Your Passenger Profile"
        description="Save your contact details and preferred seat position so our reservation team can personalize upcoming Falcon Wings Airways itineraries."
        image={MEDIA_ASSETS.dubai}
        imageAlt="Dubai skyline glowing at golden twilight"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8">
          <EndpointNotice serviceKey="REGISTER_WEBHOOK_URL" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <Card padding="lg" className="lg:col-span-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nadia Al-Mansoor"
                    autoComplete="name"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-[#B3261E]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-[#B3261E]">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="reg-contact" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Contact Number
                  </label>
                  <input
                    id="reg-contact"
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. +966 50 000 0000"
                    autoComplete="tel"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] tabular-nums placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.contact && <p className="mt-1.5 text-xs text-[#B3261E]">{errors.contact}</p>}
                </div>

                <div>
                  <label htmlFor="reg-address" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Mailing Address
                  </label>
                  <textarea
                    id="reg-address"
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street address, city, postal code, and country"
                    autoComplete="street-address"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none resize-none"
                  />
                  {errors.address && (
                    <p className="mt-1.5 text-xs text-[#B3261E]">{errors.address}</p>
                  )}
                </div>

                <fieldset>
                  <legend className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-3">
                    Preferred Seat
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {SEAT_OPTIONS.map((option) => {
                      const active = preferredSeat === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPreferredSeat(option)}
                          className={`px-3.5 py-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0A1F44] text-white border-[#0A1F44] shadow-sm'
                              : 'bg-[#FAF7F0]/60 text-[#0A1F44] border-[#0A1F44]/14 hover:border-[#C9A24B]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {errors.preferredSeat && (
                    <p className="mt-1.5 text-xs text-[#B3261E]">{errors.preferredSeat}</p>
                  )}
                </fieldset>

                {submitError && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#B3261E]/30 bg-[#B3261E]/5 p-4 text-sm text-[#B3261E]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{submitError}</p>
                  </div>
                )}

                {confirmation && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#1F8A5B]/35 bg-[#1F8A5B]/6 p-4 text-sm text-[#0A1F44]">
                    <CheckCircle2 className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#1F8A5B]">Registration confirmed</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#5B6478]">{confirmation}</p>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-[#0A1F44]/8 flex justify-end">
                  <Button type="submit" variant="gold" size="lg" isLoading={loading}>
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    Submit Registration
                  </Button>
                </div>
              </form>
            </Card>

            <aside className="lg:col-span-4 space-y-6">
              <Card tone="navy">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                  Passenger Benefits
                </p>
                <h2 className="mt-2 text-2xl font-medium text-white">Why register ahead</h2>
                <div className="gold-hairline-left w-20 my-5" aria-hidden="true" />
                <ul className="space-y-4 text-sm text-white/80 leading-relaxed">
                  <li>Your preferred seat position is kept on file for reservation requests.</li>
                  <li>Faster follow-up from our reservation manager during peak travel seasons.</li>
                  <li>Clean record synced directly to the Falcon Wings customer sheet service.</li>
                </ul>
              </Card>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
