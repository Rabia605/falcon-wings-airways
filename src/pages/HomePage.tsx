import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowRightLeft, Calendar, MapPin, Plane, Quote } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Reveal } from '../components/Reveal';
import { MEDIA_ASSETS } from '../lib/media';
import { SERVICE_ITEMS } from '../lib/navigation';
import { usePageMeta } from '../lib/usePageMeta';

const DESTINATIONS = [
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    code: 'DXB',
    frequency: '3 daily flights',
    fare: 'From $680',
    image: MEDIA_ASSETS.dubai,
    alt: 'Dubai architectural skyline reflecting across calm water at golden twilight',
  },
  {
    city: 'London',
    country: 'United Kingdom',
    code: 'LHR',
    frequency: '2 daily flights',
    fare: 'From $920',
    image: MEDIA_ASSETS.london,
    alt: 'London Tower Bridge and River Thames illuminated at blue hour',
  },
  {
    city: 'Tokyo',
    country: 'Japan',
    code: 'HND',
    frequency: 'Daily direct',
    fare: 'From $1,180',
    image: MEDIA_ASSETS.tokyo,
    alt: 'Tokyo skyline with Mount Fuji silhouette on the dusk horizon',
  },
  {
    city: 'Paris',
    country: 'France',
    code: 'CDG',
    frequency: '2 daily flights',
    fare: 'From $890',
    image: MEDIA_ASSETS.paris,
    alt: 'Paris Eiffel Tower and Seine bridges glowing in warm gold at twilight',
  },
];

const OFFERS = [
  {
    label: 'First Class Privilege',
    route: 'Dubai — London Heathrow',
    details: 'Chauffeur transfer · 50 kg checked allowance · Private suite dining',
    price: '$3,450 round-trip',
  },
  {
    label: 'Business Horizon',
    route: 'Dubai — Tokyo Haneda',
    details: 'Lie-flat suite · Lounge access · Flexible date change',
    price: '$2,180 round-trip',
  },
  {
    label: 'Autumn Escape',
    route: 'London — Paris Charles de Gaulle',
    details: 'Priority boarding · Complimentary hot meal · 30 kg bag',
    price: '$410 round-trip',
  },
];

const PILLARS = [
  {
    num: '01.',
    title: 'Calm, spacious cabins',
    body: 'Every aircraft in our long-haul fleet features wide seat pitch, circadian mood lighting, and quiet acoustic insulation designed around rest.',
  },
  {
    num: '02.',
    title: 'Thoughtful hospitality',
    body: 'From regional chef-curated dining to attentive cabin crew trained in multi-language service, every flight is paced to feel unhurried.',
  },
  {
    num: '03.',
    title: 'Dedicated digital desk',
    body: 'Check flight status, estimate baggage fees, review policies, reserve seats, or chat with SkyAssist — each on its own clear, focused page.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Crossing from London to Tokyo felt noticeably calmer than my usual routes. The cabin stayed quiet, dinner arrived on schedule, and my seat preference was ready before I asked.',
    author: 'Nadia Al-Mansoor',
    role: 'Managing Partner',
    org: 'Meridian Capital Advisory',
  },
  {
    quote:
      'Having baggage fees, flight status, and seat confirmation separated cleanly online saved our travel coordinator hours before a six-person conference trip to Dubai.',
    author: 'Thomas Lindholm',
    role: 'Head of Operations',
    org: 'Nordic Maritime Group',
  },
  {
    quote:
      'The twilight arrival into Paris and the personal follow-up from the reservation desk made our anniversary journey effortless from check-in to landing.',
    author: 'Priya Deshmukh',
    role: 'Architectural Director',
    org: 'Atelier South',
  },
];

export function HomePage() {
  usePageMeta(
    'Falcon Wings Airways — Fly with Pride, Arrive with Joy',
    'Experience luxury international air travel with Falcon Wings Airways. Explore destinations, check flight status, reserve seats, calculate baggage fees, and speak with SkyAssist.',
  );

  const navigate = useNavigate();
  const [searchMode, setSearchMode] = useState<'booking' | 'status'>('booking');
  const [from, setFrom] = useState('DXB');
  const [to, setTo] = useState('LHR');
  const [date, setDate] = useState('2026-12-28');
  const [cabin, setCabin] = useState('Business Class');
  const [flightNo, setFlightNo] = useState('FW101');

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleHeroSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchMode === 'status') {
      const params = new URLSearchParams({
        flightNumber: flightNo.trim() || 'FW101',
        from: from.trim().toUpperCase(),
        to: to.trim().toUpperCase(),
      });
      navigate(`/flight-status?${params.toString()}`);
      return;
    }
    const params = new URLSearchParams({
      from: from.trim().toUpperCase(),
      to: to.trim().toUpperCase(),
      date,
      cabin,
    });
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div>
      {/* 1. Full-Screen Cinematic Hero */}
      <section className="relative min-h-[100svh] flex flex-col justify-between bg-[#071530] text-white overflow-hidden pt-28 pb-12 sm:pb-16">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={MEDIA_ASSETS.heroAircraft}
            alt="Falcon Wings Airways wide-body jet soaring above clouds at dusk"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#071530]/70 via-[#0A1F44]/48 to-[#071530]/92"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#071530]/82 via-[#0A1F44]/35 to-transparent"
            aria-hidden="true"
          />

          {/* Subtle animated gold flight path arc */}
          <svg
            viewBox="0 0 1440 520"
            fill="none"
            className="hidden md:block absolute top-16 right-0 w-[68%] opacity-55 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 40 420 Q 520 90 1390 180"
              stroke="url(#falconTrail)"
              strokeWidth="1.5"
              className="animate-plane-trail"
            />
            <defs>
              <linearGradient id="falconTrail" x1="40" y1="420" x2="1390" y2="180" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E6CF9B" stopOpacity="0" />
                <stop offset="0.55" stopColor="#C9A24B" stopOpacity="0.85" />
                <stop offset="1" stopColor="#E6CF9B" stopOpacity="0.15" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 flex-1 flex flex-col justify-center py-10 sm:py-14">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#E6CF9B]">
              Falcon Wings Airways
            </p>
            <h1 className="mt-4 text-[clamp(2.45rem,5vw,4.35rem)] font-medium leading-[1.08] tracking-tight text-white">
              Fly with Pride, Arrive with Joy
            </h1>
            <div className="gold-hairline-left w-32 my-6" aria-hidden="true" />
            <p className="text-base sm:text-lg leading-relaxed text-white/85 max-w-xl">
              Refined intercontinental journeys shaped around quiet cabins, attentive service, and seamless digital passenger care.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C9A24B] px-7 py-3.5 text-sm font-semibold text-[#071530] hover:bg-[#D7B362] transition-colors whitespace-nowrap"
              >
                Reserve a Seat
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 px-6 py-3.5 text-sm font-medium text-white hover:border-[#E6CF9B] hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Ask SkyAssist
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Glassmorphism Search Card */}
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8">
          <div className="rounded-2xl bg-white/12 backdrop-blur-xl border border-white/22 shadow-[0_24px_60px_-22px_rgba(7,21,48,0.65)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-white/15">
              <div
                role="tablist"
                aria-label="Flight search mode"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#071530]/45"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'booking'}
                  onClick={() => setSearchMode('booking')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                    searchMode === 'booking'
                      ? 'bg-[#C9A24B] text-[#071530]'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  Reserve a Seat
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'status'}
                  onClick={() => setSearchMode('status')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                    searchMode === 'status'
                      ? 'bg-[#C9A24B] text-[#071530]'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  Flight Status
                </button>
              </div>
              <p className="text-xs text-white/75 hidden sm:block">
                {searchMode === 'booking'
                  ? 'Continue to our visual cabin seat map to request availability.'
                  : 'Look up scheduled departures, arrivals, and gate assignments.'}
              </p>
            </div>

            <form
              onSubmit={handleHeroSubmit}
              className={`grid grid-cols-1 gap-3 items-end ${
                searchMode === 'status'
                  ? 'md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1fr)_auto]'
                  : 'md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_165px_165px_auto]'
              }`}
            >
              {searchMode === 'status' && (
                <div>
                  <label htmlFor="hero-flight" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CF9B] mb-1.5">
                    Flight Number
                  </label>
                  <div className="relative">
                    <Plane className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="hero-flight"
                      type="text"
                      value={flightNo}
                      onChange={(e) => setFlightNo(e.target.value)}
                      placeholder="FW101"
                      className="w-full rounded-xl bg-white/95 text-[#0A1F44] placeholder:text-[#5B6478] pl-10 pr-3.5 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="hero-from" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CF9B] mb-1.5">
                  From
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="hero-from"
                    type="text"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="DXB"
                    className="w-full rounded-xl bg-white/95 text-[#0A1F44] placeholder:text-[#5B6478] pl-10 pr-3.5 py-3 text-sm font-medium uppercase focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              </div>

              <div className="hidden lg:flex justify-center pb-0.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap origin and destination"
                  className="h-11 w-11 rounded-xl border border-white/25 bg-[#071530]/45 text-[#E6CF9B] hover:bg-[#C9A24B] hover:text-[#071530] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label htmlFor="hero-to" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CF9B] mb-1.5">
                  To
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="hero-to"
                    type="text"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="LHR"
                    className="w-full rounded-xl bg-white/95 text-[#0A1F44] placeholder:text-[#5B6478] pl-10 pr-3.5 py-3 text-sm font-medium uppercase focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              </div>

              {searchMode === 'booking' && (
                <>
                  <div>
                    <label htmlFor="hero-date" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CF9B] mb-1.5">
                      Departure
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="hero-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full rounded-xl bg-white/95 text-[#0A1F44] pl-10 pr-3 py-3 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="hero-cabin" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CF9B] mb-1.5">
                      Cabin
                    </label>
                    <select
                      id="hero-cabin"
                      value={cabin}
                      onChange={(e) => setCabin(e.target.value)}
                      className="w-full rounded-xl bg-white/95 text-[#0A1F44] px-3.5 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    >
                      <option>First Class</option>
                      <option>Business Class</option>
                      <option>Economy</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <Button type="submit" variant="gold" size="lg" className="w-full lg:w-auto h-[46px] px-7">
                  {searchMode === 'status' ? 'Check Status' : 'Select Seat'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Featured Destinations */}
      <section className="py-20 sm:py-24 bg-[#FAF7F0]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
                  Featured Routes
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-medium text-[#0A1F44] leading-tight">
                  Destinations shaped around effortless arrival
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0A1F44] hover:text-[#A68232] transition-colors whitespace-nowrap"
              >
                Open Travel Explorer
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DESTINATIONS.map((dest, idx) => (
              <Reveal key={dest.code} delayMs={idx * 70}>
                <Link
                  to={`/explore?query=${encodeURIComponent(dest.city)}`}
                  className="group block rounded-2xl overflow-hidden bg-white shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-300 hover:-translate-y-1 border border-[#0A1F44]/6"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithFallback
                      src={dest.image}
                      alt={dest.alt}
                      fallbackTitle={dest.city}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#071530]/70 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-3 left-4 text-xs font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                      {dest.code}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-medium text-[#0A1F44]">{dest.city}</h3>
                    <p className="mt-1 text-xs text-[#5B6478]">
                      {dest.country} · {dest.frequency}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[#0A1F44]/8 flex items-center justify-between text-sm">
                      <span className="font-semibold text-[#0A1F44] tabular-nums">{dest.fare}</span>
                      <span className="text-xs font-medium text-[#A68232] group-hover:translate-x-0.5 transition-transform">
                        Explore →
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Signature Cabin & Offers */}
      <section className="py-20 sm:py-24 bg-[#071530] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <Reveal className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] rounded-2xl overflow-hidden shadow-[var(--shadow-luxury)]">
                <ImageWithFallback
                  src={MEDIA_ASSETS.cabinFirst}
                  alt="Falcon Wings First Class private suite with ivory leather seat and champagne gold accents"
                  fallbackTitle="First Class Suite"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#071530]/80 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E6CF9B]">
                    Boeing 787-9 Flagship Cabin
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-2xl text-white">
                    Private suites built for deep rest
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E6CF9B]">
                Seasonal Fares
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-medium text-white leading-tight">
                Curated offers across our flagship network
              </h2>
              <div className="gold-hairline-left w-28 my-6" aria-hidden="true" />

              <div className="divide-y divide-white/12">
                {OFFERS.map((offer) => (
                  <div key={offer.route} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#E6CF9B]">
                        {offer.label}
                      </p>
                      <h3 className="mt-1 text-lg font-medium text-white">{offer.route}</h3>
                      <p className="mt-1 text-xs text-white/70">{offer.details}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-base font-semibold text-[#E6CF9B] tabular-nums">
                        {offer.price}
                      </p>
                      <Link
                        to="/booking"
                        className="mt-1 inline-block text-xs font-medium text-white/85 underline underline-offset-4 hover:text-[#E6CF9B] transition-colors"
                      >
                        Request seat
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. All Dedicated Services Directory */}
      <section className="py-20 sm:py-24 bg-[#FAF7F0]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
                Passenger Services
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-medium text-[#0A1F44] leading-tight">
                Every service on its own dedicated page
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5B6478] leading-relaxed">
                Navigate directly to the tool you need — from conversational SkyAssist support to live flight status, baggage calculations, registration, and seat confirmation.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_ITEMS.map((service, idx) => {
              const Icon = service.icon;
              const isFeatured = service.featured;
              return (
                <Reveal
                  key={service.id}
                  delayMs={idx * 50}
                  className={isFeatured ? 'lg:col-span-2' : ''}
                >
                  <Link to={service.path} className="block h-full group">
                    <Card
                      hover
                      tone={isFeatured ? 'navy' : 'white'}
                      className="h-full flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              isFeatured
                                ? 'bg-[#C9A24B]/18 text-[#E6CF9B]'
                                : 'bg-[#0A1F44]/6 text-[#0A1F44] group-hover:bg-[#C9A24B]/18'
                            } transition-colors`}
                          >
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <span
                            className={`text-[11px] font-medium tracking-[0.18em] uppercase ${
                              isFeatured ? 'text-[#E6CF9B]' : 'text-[#A68232]'
                            }`}
                          >
                            {isFeatured ? 'Dedicated Concierge' : `0${idx + 1}.`}
                          </span>
                        </div>
                        <h3
                          className={`mt-6 text-xl sm:text-2xl font-medium ${
                            isFeatured ? 'text-white' : 'text-[#0A1F44]'
                          }`}
                        >
                          {service.label}
                        </h3>
                        <p
                          className={`mt-2 text-sm leading-relaxed ${
                            isFeatured ? 'text-white/78 max-w-xl' : 'text-[#5B6478]'
                          }`}
                        >
                          {service.shortDesc}
                        </p>
                      </div>

                      <div
                        className={`mt-6 pt-4 border-t flex items-center justify-between text-xs font-semibold tracking-wider uppercase ${
                          isFeatured
                            ? 'border-white/12 text-[#E6CF9B]'
                            : 'border-[#0A1F44]/8 text-[#0A1F44] group-hover:text-[#A68232]'
                        }`}
                      >
                        <span>Open Service</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </Card>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Why Fly With Us */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#0A1F44]/8">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4">
                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
                  The Falcon Standard
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-medium text-[#0A1F44] leading-tight">
                  Why travelers stay with Falcon Wings
                </h2>
                <div className="gold-hairline-left w-24 my-5" aria-hidden="true" />
                <p className="text-sm leading-relaxed text-[#5B6478]">
                  Precision operations paired with warm, quiet service at 38,000 feet and clear digital support on the ground.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-[#0A1F44]/10">
                {PILLARS.map((pillar) => (
                  <div key={pillar.num} className="py-7 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-4 sm:gap-8">
                    <span className="font-[var(--font-display)] text-2xl text-[#C9A24B] tabular-nums shrink-0 w-12">
                      {pillar.num}
                    </span>
                    <div>
                      <h3 className="text-xl font-medium text-[#0A1F44]">{pillar.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#5B6478] max-w-xl">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="py-20 sm:py-24 bg-[#FAF7F0]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="max-w-xl mb-12">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
                Passenger Voices
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-medium text-[#0A1F44] leading-tight">
                Notes from frequent flyers
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.author} delayMs={idx * 80}>
                <Card className="h-full flex flex-col justify-between">
                  <div>
                    <Quote className="w-6 h-6 text-[#C9A24B] mb-5" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-[#0A1F44]/85">“{item.quote}”</p>
                  </div>
                  <div className="mt-8 pt-5 border-t border-[#0A1F44]/8">
                    <p className="text-sm font-semibold text-[#0A1F44]">{item.author}</p>
                    <p className="text-xs text-[#5B6478] mt-0.5">
                      {item.role} · {item.org}
                    </p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Closing CTA Band */}
      <section className="bg-[#0A1F44] text-white py-16 sm:py-20 border-t border-[#C9A24B]/20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 text-center">
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E6CF9B]">
            Ready for Departure
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-medium text-white leading-tight">
            Plan your next flight with personal guidance
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/75 max-w-xl mx-auto leading-relaxed">
            Register your seat preferences, confirm availability with our reservation manager, or open a dedicated conversation with SkyAssist.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A24B] px-7 py-3.5 text-sm font-semibold text-[#071530] hover:bg-[#D7B362] transition-colors"
            >
              Reserve a Seat
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-7 py-3.5 text-sm font-medium text-white hover:border-[#E6CF9B] hover:bg-white/10 transition-colors"
            >
              Register Passenger Profile
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
