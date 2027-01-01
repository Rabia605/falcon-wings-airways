import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Clock, PlaneLanding, PlaneTakeoff, Search } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EndpointNotice } from '../components/EndpointNotice';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { postToService, ServiceRequestError } from '../lib/serviceClient';
import { usePageMeta } from '../lib/usePageMeta';

interface FlightRecord {
  flightNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  terminal?: string;
  gate?: string;
  status: string;
  aircraft?: string;
  duration?: string;
  date?: string;
  summary?: string;
  url?: string;
}

function normalizeFlights(raw: unknown, fallbackFrom: string, fallbackTo: string, fallbackNo: string): FlightRecord[] {
  const toRecord = (item: Record<string, unknown>): FlightRecord => ({
    flightNumber: String(item.flightNumber ?? item.flight ?? item.number ?? fallbackNo ?? '—'),
    from: String(item.from ?? item.origin ?? item.departureAirport ?? fallbackFrom ?? '—').toUpperCase(),
    to: String(item.to ?? item.destination ?? item.arrivalAirport ?? fallbackTo ?? '—').toUpperCase(),
    departureTime: String(item.departureTime ?? item.departure ?? item.std ?? '—'),
    arrivalTime: String(item.arrivalTime ?? item.arrival ?? item.sta ?? '—'),
    terminal: item.terminal ? String(item.terminal) : undefined,
    gate: item.gate ? String(item.gate) : undefined,
    status: String(item.status ?? item.flightStatus ?? 'Scheduled'),
    aircraft: item.aircraft ? String(item.aircraft) : undefined,
    duration: item.duration ? String(item.duration) : undefined,
    date: item.date ? String(item.date) : undefined,
    summary: item.summary ? String(item.summary) : undefined,
    url: typeof item.url === 'string' ? item.url : undefined,
  });

  if (Array.isArray(raw)) {
    return raw.filter((x) => x && typeof x === 'object').map((x) => toRecord(x as Record<string, unknown>));
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.flights)) return normalizeFlights(obj.flights, fallbackFrom, fallbackTo, fallbackNo);
    if (Array.isArray(obj.data)) return normalizeFlights(obj.data, fallbackFrom, fallbackTo, fallbackNo);
    if (Array.isArray(obj.results)) return normalizeFlights(obj.results, fallbackFrom, fallbackTo, fallbackNo);
    if (obj.flightNumber || obj.status || obj.departureTime || obj.from || obj.to) {
      return [toRecord(obj)];
    }
  }
  return [];
}

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (s.includes('cancel') || s.includes('delay')) return 'text-[#B3261E]';
  if (s.includes('on time') || s.includes('landed') || s.includes('boarding') || s.includes('departed')) {
    return 'text-[#1F8A5B]';
  }
  return 'text-[#A68232]';
}

export function FlightStatusPage() {
  usePageMeta(
    'Flight Status Service — Falcon Wings Airways',
    'Look up live flight status, departure and arrival times, terminals, and gates for Falcon Wings Airways flights.',
  );

  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [flightNumber, setFlightNumber] = useState(searchParams.get('flightNumber') ?? '');
  const [from, setFrom] = useState(searchParams.get('from') ?? '');
  const [to, setTo] = useState(searchParams.get('to') ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<FlightRecord[] | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    const fn = searchParams.get('flightNumber');
    const fr = searchParams.get('from');
    const dest = searchParams.get('to');
    if (fn) setFlightNumber(fn);
    if (fr) setFrom(fr);
    if (dest) setTo(dest);
  }, [searchParams]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!flightNumber.trim() && (!from.trim() || !to.trim())) {
      next.flightNumber = 'Enter a flight number, or provide both origin and destination codes.';
    }
    if ((from.trim() && !to.trim()) || (!from.trim() && to.trim())) {
      next.route = 'Please enter both From and To airport codes when searching by route.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setRequestError(null);
    setResults(null);

    const payload = {
      flightNumber: flightNumber.trim().toUpperCase(),
      from: from.trim().toUpperCase(),
      to: to.trim().toUpperCase(),
    };

    try {
      const data = await postToService('FLIGHT_STATUS_WEBHOOK_URL', payload);
      const flights = normalizeFlights(data, payload.from, payload.to, payload.flightNumber);
      setResults(flights);
      if (flights.length > 0) {
        showToast({
          type: 'success',
          title: 'Flight status retrieved',
          message: `Found ${flights.length} matching flight ${flights.length === 1 ? 'record' : 'records'}.`,
        });
      }
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to retrieve flight status right now.';
      setRequestError(msg);
      showToast({ type: 'error', title: 'Lookup failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ServiceHero
        kicker="Flight Status Service"
        title="Live Flight Status Lookup"
        description="Search by flight number or city pair to view scheduled times, terminals, boarding gates, and operational status displayed as boarding-pass cards."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8">
          <EndpointNotice serviceKey="FLIGHT_STATUS_WEBHOOK_URL" />

          <Card padding="lg">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="fs-number" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Flight Number
                  </label>
                  <input
                    id="fs-number"
                    type="text"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="e.g. FW101"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] uppercase placeholder:normal-case placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {errors.flightNumber && (
                    <p className="mt-1.5 text-xs text-[#B3261E]">{errors.flightNumber}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="fs-from" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    From (Airport Code)
                  </label>
                  <input
                    id="fs-from"
                    type="text"
                    maxLength={4}
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="e.g. DXB"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] uppercase placeholder:normal-case placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="fs-to" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    To (Airport Code)
                  </label>
                  <input
                    id="fs-to"
                    type="text"
                    maxLength={4}
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="e.g. LHR"
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm text-[#0A1F44] uppercase placeholder:normal-case placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {errors.route && <p className="text-xs text-[#B3261E]">{errors.route}</p>}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#0A1F44]/8">
                <p className="text-xs text-[#5B6478]">
                  Tip: Try searching by flight number alone, or enter a full airport pair such as DXB to LHR.
                </p>
                <Button type="submit" variant="gold" size="lg" isLoading={loading}>
                  <Search className="w-4 h-4" aria-hidden="true" />
                  Check Flight Status
                </Button>
              </div>
            </form>
          </Card>

          {/* Loading State */}
          {loading && (
            <div className="space-y-4">
              <CardSkeleton />
            </div>
          )}

          {/* Error State */}
          {!loading && requestError && (
            <Card className="border-[#B3261E]/30 bg-white">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-semibold text-[#0A1F44]">Unable to load flight status</h2>
                  <p className="mt-1 text-sm text-[#5B6478] leading-relaxed">{requestError}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Empty State before search */}
          {!loading && !requestError && results === null && (
            <div className="rounded-2xl border border-dashed border-[#0A1F44]/18 bg-white/60 px-6 py-14 text-center">
              <PlaneTakeoff className="w-8 h-8 text-[#C9A24B] mx-auto mb-3" aria-hidden="true" />
              <h2 className="text-xl font-medium text-[#0A1F44]">Ready to track a flight</h2>
              <p className="mt-2 text-sm text-[#5B6478] max-w-md mx-auto">
                Enter your flight number or departure and arrival codes above to retrieve live boarding-pass status cards.
              </p>
            </div>
          )}

          {/* Empty Results after search */}
          {!loading && !requestError && results !== null && results.length === 0 && (
            <div className="rounded-2xl border border-[#0A1F44]/12 bg-white px-6 py-14 text-center">
              <Clock className="w-8 h-8 text-[#5B6478] mx-auto mb-3" aria-hidden="true" />
              <h2 className="text-xl font-medium text-[#0A1F44]">No matching flights found</h2>
              <p className="mt-2 text-sm text-[#5B6478] max-w-md mx-auto">
                Please double-check the flight number and airport codes and submit another search.
              </p>
            </div>
          )}

          {/* Boarding-Pass Style Result Cards */}
          {!loading && results && results.length > 0 && (
            <div className="space-y-6">
              {results.map((flight, index) => (
                <article
                  key={`${flight.flightNumber}-${index}`}
                  className="rounded-2xl bg-white shadow-[var(--shadow-luxury)] border border-[#0A1F44]/10 overflow-hidden"
                >
                  <div className="bg-[#071530] text-white px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                        Boarding Pass Status
                      </span>
                      <span aria-hidden="true" className="text-white/25">
                        ·
                      </span>
                      <span className="font-[var(--font-display)] text-lg text-white tabular-nums">
                        {flight.flightNumber}
                      </span>
                    </div>
                    <span className="text-xs text-white/75 tabular-nums">
                      {flight.date ?? 'Current Schedule'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-8 p-6 sm:p-8">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#5B6478]">
                            Departure
                          </p>
                          <p className="mt-1 font-[var(--font-display)] text-3xl sm:text-4xl font-medium text-[#0A1F44]">
                            {flight.from}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#0A1F44] tabular-nums">
                            {flight.departureTime}
                          </p>
                        </div>

                        <div className="flex-1 flex flex-col items-center px-2">
                          <span className="text-[11px] text-[#5B6478] mb-2 tabular-nums">
                            {flight.duration ?? 'Direct Flight'}
                          </span>
                          <div className="w-full flex items-center gap-2">
                            <PlaneTakeoff className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                            <div className="flex-1 border-t border-dashed border-[#C9A24B]" />
                            <ArrowRight className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                            <PlaneLanding className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#5B6478]">
                            Arrival
                          </p>
                          <p className="mt-1 font-[var(--font-display)] text-3xl sm:text-4xl font-medium text-[#0A1F44]">
                            {flight.to}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#0A1F44] tabular-nums">
                            {flight.arrivalTime}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-[#0A1F44]/18 bg-[#FAF7F0]/70 p-6 sm:p-8 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5B6478]">
                          Operational Status
                        </p>
                        <p className={`mt-1 text-xl font-semibold ${statusTone(flight.status)}`}>
                          {flight.status}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <p className="uppercase tracking-[0.14em] text-[#5B6478]">Terminal</p>
                          <p className="mt-1 text-sm font-semibold text-[#0A1F44] tabular-nums">
                            {flight.terminal ?? 'TBD'}
                          </p>
                        </div>
                        <div>
                          <p className="uppercase tracking-[0.14em] text-[#5B6478]">Gate</p>
                          <p className="mt-1 text-sm font-semibold text-[#0A1F44] tabular-nums">
                            {flight.gate ?? 'TBD'}
                          </p>
                        </div>
                        {flight.aircraft && (
                          <div className="col-span-2">
                            <p className="uppercase tracking-[0.14em] text-[#5B6478]">Aircraft</p>
                            <p className="mt-1 text-sm font-medium text-[#0A1F44]">
                              {flight.aircraft}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {(flight.summary || flight.url) && (
                    <div className="border-t border-[#0A1F44]/8 bg-white px-6 sm:px-8 py-4 text-xs text-[#5B6478] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {flight.summary && <p className="leading-relaxed">{flight.summary}</p>}
                      {flight.url && (
                        <a
                          href={flight.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#0A1F44] hover:text-[#A68232] whitespace-nowrap shrink-0 underline underline-offset-4"
                        >
                          Open source →
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
