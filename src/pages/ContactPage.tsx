import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useToast } from '../components/Toast';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const OFFICES = [
  {
    city: 'Dubai (Global Hub)',
    address: 'Falcon Wings Tower, Aviation Boulevard, Terminal 1 District',
    phone: '+971 4 800 3252',
    hours: 'Daily, 06:00 – 23:00 GST',
  },
  {
    city: 'London Heathrow',
    address: 'Suite 14, Executive Concourse, Terminal 4, Hounslow TW6',
    phone: '+44 20 7946 0321',
    hours: 'Daily, 07:00 – 21:00 GMT',
  },
  {
    city: 'Tokyo Haneda',
    address: 'International Passenger Building 5F, Ota City, Tokyo',
    phone: '+81 3 5555 0148',
    hours: 'Daily, 08:00 – 20:00 JST',
  },
];

export function ContactPage() {
  usePageMeta(
    'Contact Falcon Wings Airways — Global Offices & Care Desk',
    'Reach Falcon Wings Airways regional offices, customer care lines, or submit an inquiry to our guest relations desk.',
  );

  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please enter your name.';
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!message.trim() || message.trim().length < 12) {
      next.message = 'Please include at least a short message (12+ characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    showToast({
      type: 'success',
      title: 'Message prepared',
      message: 'Thank you for contacting Falcon Wings Airways.',
    });
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div>
      <ServiceHero
        kicker="Contact Desk"
        title="Speak with Our Global Offices"
        description="Whether you are arranging corporate travel, following up on a reservation, or reaching a regional desk, our teams across Dubai, London, and Tokyo are ready to help."
        image={MEDIA_ASSETS.paris}
        imageAlt="Paris twilight skyline overlooking the Seine"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Card padding="lg" className="lg:col-span-7">
            <h2 className="text-2xl font-medium text-[#0A1F44]">Send an inquiry</h2>
            <p className="mt-1.5 text-sm text-[#5B6478]">
              Share your itinerary details or question and our guest relations team will respond promptly.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-name" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Your Name
                  </label>
                  <input
                    id="ct-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#B3261E]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="ct-email" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Email Address
                  </label>
                  <input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#B3261E]">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="ct-subject" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                  Topic
                </label>
                <select
                  id="ct-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                >
                  <option>General Inquiry</option>
                  <option>Reservations & Seating</option>
                  <option>Baggage & Special Cargo</option>
                  <option>Corporate & Group Travel</option>
                  <option>Feedback & Compliments</option>
                </select>
              </div>

              <div>
                <label htmlFor="ct-msg" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                  Message
                </label>
                <textarea
                  id="ct-msg"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our guest relations desk assist you?"
                  className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] focus:border-[#C9A24B] focus:bg-white focus:outline-none resize-none"
                />
                {errors.message && <p className="mt-1 text-xs text-[#B3261E]">{errors.message}</p>}
              </div>

              {submitted && (
                <div className="flex items-start gap-3 rounded-xl border border-[#1F8A5B]/35 bg-[#1F8A5B]/6 p-4 text-sm text-[#0A1F44]">
                  <CheckCircle2 className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-[#5B6478]">
                    Your inquiry has been logged locally. For immediate live assistance with bookings or policies, use SkyAssist or call our Dubai hub directly.
                  </p>
                </div>
              )}

              <Button type="submit" variant="gold" size="lg">
                <Send className="w-4 h-4" aria-hidden="true" />
                Send Message
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-5 space-y-6">
            <Card tone="navy">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                Direct Concierge
              </p>
              <div className="mt-4 space-y-3 text-sm text-white/85">
                <p className="flex items-center gap-3 tabular-nums">
                  <Phone className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                  +971 4 800 3252
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                  concierge@falconwings.aero
                </p>
              </div>
            </Card>

            <Card>
              <h2 className="text-xl font-medium text-[#0A1F44] mb-5">Regional Offices</h2>
              <div className="divide-y divide-[#0A1F44]/10">
                {OFFICES.map((office) => (
                  <div key={office.city} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <h3 className="text-sm font-semibold text-[#0A1F44]">{office.city}</h3>
                    <p className="flex items-start gap-2 text-xs text-[#5B6478]">
                      <MapPin className="w-3.5 h-3.5 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{office.address}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-[#5B6478] tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" aria-hidden="true" />
                      <span>{office.phone}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-[#5B6478]">
                      <Clock className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" aria-hidden="true" />
                      <span>{office.hours}</span>
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
