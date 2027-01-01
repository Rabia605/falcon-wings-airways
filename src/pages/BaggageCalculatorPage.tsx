import { useState, type FormEvent } from 'react';
import { AlertCircle, Briefcase, Calculator } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EndpointNotice } from '../components/EndpointNotice';
import { CardSkeleton } from '../components/Skeleton';
import { MarkdownText } from '../components/MarkdownText';
import { useToast } from '../components/Toast';
import { extractTextReply, postToService, ServiceRequestError } from '../lib/serviceClient';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

const CABIN_OPTIONS = [
  { value: 'Economy', label: 'Economy', allowance: '23 kg checked · 7 kg carry-on' },
  { value: 'Business Class', label: 'Business Class', allowance: '2 × 32 kg checked · 2 × 7 kg carry-on' },
  { value: 'First Class', label: 'First Class', allowance: '3 × 32 kg checked · 2 carry-ons' },
];

const TRIP_TYPES = ['One-way', 'Round-trip'] as const;
const ROUTE_SCOPES = ['International', 'Domestic'] as const;

interface CalculationResult {
  total?: string;
  currency?: string;
  ratePerKg?: string;
  summaryText: string;
}

function parseCalculation(data: unknown): CalculationResult {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    const rawTotal = obj.totalFee ?? obj.total ?? obj.fee ?? obj.amount ?? obj.cost;
    const currency = typeof obj.currency === 'string' ? obj.currency : 'USD';
    const rawRate = obj.ratePerKg ?? obj.rate;
    const summaryText = extractTextReply(
      data,
      'Your baggage fee estimate has been calculated by our pricing service.',
    );

    return {
      total: rawTotal !== undefined && rawTotal !== null ? String(rawTotal) : undefined,
      currency,
      ratePerKg: rawRate !== undefined && rawRate !== null ? String(rawRate) : undefined,
      summaryText,
    };
  }

  return {
    summaryText: extractTextReply(data, 'Calculation complete.'),
  };
}

export function BaggageCalculatorPage() {
  usePageMeta(
    'Baggage Fee Calculator Service — Falcon Wings Airways',
    'Estimate excess baggage charges by cabin class, trip type, and extra kilograms before arriving at the airport.',
  );

  const { showToast } = useToast();
  const [cabinClass, setCabinClass] = useState('Economy');
  const [tripType, setTripType] = useState<(typeof TRIP_TYPES)[number]>('One-way');
  const [routeScope, setRouteScope] = useState<(typeof ROUTE_SCOPES)[number]>('International');
  const [extraKg, setExtraKg] = useState('5');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const kg = Number(extraKg);
    if (!extraKg.trim() || Number.isNaN(kg) || kg < 0 || kg > 200) {
      setValidationError('Enter an extra weight between 0 and 200 kg.');
      return;
    }

    setValidationError(null);
    setRequestError(null);
    setLoading(true);
    setResult(null);

    try {
      const data = await postToService('CALCULATOR_WEBHOOK_URL', {
        cabinClass,
        tripType,
        routeScope,
        extraKg: kg,
      });

      const parsed = parseCalculation(data);
      setResult(parsed);
      showToast({
        type: 'success',
        title: 'Estimate calculated',
        message: 'Baggage fee quote retrieved successfully.',
      });
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to calculate baggage fees right now.';
      setRequestError(msg);
      showToast({ type: 'error', title: 'Calculation failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ServiceHero
        kicker="Baggage Calculator Service"
        title="Excess Baggage Fee Calculator"
        description="Estimate excess weight charges based on your cabin class, trip type, and additional kilograms before heading to check-in."
        image={MEDIA_ASSETS.london}
        imageAlt="London Thames skyline illuminated at dusk"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8">
          <EndpointNotice serviceKey="CALCULATOR_WEBHOOK_URL" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <Card padding="lg" className="lg:col-span-7">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <fieldset>
                  <legend className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-3">
                    Cabin Class
                  </legend>
                  <div className="space-y-2.5">
                    {CABIN_OPTIONS.map((opt) => {
                      const active = cabinClass === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCabinClass(opt.value)}
                          className={`w-full flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0A1F44] text-white border-[#0A1F44] shadow-sm'
                              : 'bg-[#FAF7F0]/60 text-[#0A1F44] border-[#0A1F44]/12 hover:border-[#C9A24B]'
                          }`}
                        >
                          <span className="text-sm font-semibold">{opt.label}</span>
                          <span
                            className={`text-xs tabular-nums ${
                              active ? 'text-[#E6CF9B]' : 'text-[#5B6478]'
                            }`}
                          >
                            {opt.allowance}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-3">
                    Route Type
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {ROUTE_SCOPES.map((scope) => {
                      const active = routeScope === scope;
                      const rate = scope === 'Domestic' ? 'SAR 40/kg' : 'SAR 60/kg';
                      return (
                        <button
                          key={scope}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setRouteScope(scope)}
                          className={`px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0A1F44] text-white border-[#0A1F44] shadow-sm'
                              : 'bg-[#FAF7F0]/60 text-[#0A1F44] border-[#0A1F44]/12 hover:border-[#C9A24B]'
                          }`}
                        >
                          <span className="block text-sm font-semibold">{scope}</span>
                          <span className={`block text-xs tabular-nums ${active ? 'text-[#E6CF9B]' : 'text-[#5B6478]'}`}>
                            {rate}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-3">
                    Trip Type
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {TRIP_TYPES.map((t) => {
                      const active = tripType === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTripType(t)}
                          className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                            active
                              ? 'bg-[#C9A24B] text-[#071530] border-[#A68232] shadow-sm'
                              : 'bg-[#FAF7F0]/60 text-[#0A1F44] border-[#0A1F44]/12 hover:border-[#C9A24B]'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="bag-kg" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1F44] mb-2">
                    Extra Weight (kg)
                  </label>
                  <input
                    id="bag-kg"
                    type="number"
                    min={0}
                    max={200}
                    step={0.5}
                    value={extraKg}
                    onChange={(e) => setExtraKg(e.target.value)}
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 px-4 py-3 text-sm font-medium text-[#0A1F44] tabular-nums focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                  {validationError && (
                    <p className="mt-1.5 text-xs text-[#B3261E]">{validationError}</p>
                  )}
                </div>

                <Button type="submit" variant="gold" size="lg" isLoading={loading} className="w-full">
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  Calculate Baggage Fee
                </Button>
              </form>
            </Card>

            <div className="lg:col-span-5">
              {loading && <CardSkeleton />}

              {!loading && requestError && (
                <Card className="border-[#B3261E]/30">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h2 className="text-base font-semibold text-[#0A1F44]">Calculation error</h2>
                      <p className="mt-1 text-sm text-[#5B6478]">{requestError}</p>
                    </div>
                  </div>
                </Card>
              )}

              {!loading && !requestError && result && (
                <Card tone="navy" padding="lg">
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                    Estimated Fee
                  </p>
                  {result.total && (
                    <p className="mt-3 font-[var(--font-display)] text-4xl font-medium text-white tabular-nums">
                      {result.currency} {result.total}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-white/70 tabular-nums">
                    {cabinClass} · {tripType} · {extraKg} kg extra
                    {result.ratePerKg ? ` · ${result.currency} ${result.ratePerKg}/kg` : ''}
                  </p>
                  <div className="gold-hairline my-6 opacity-60" aria-hidden="true" />
                  <div className="rounded-xl bg-white p-4 text-[#0A1F44]">
                    <MarkdownText content={result.summaryText} />
                  </div>
                </Card>
              )}

              {!loading && !requestError && !result && (
                <Card className="text-center py-12 border-dashed border-[#0A1F44]/18 bg-white/70">
                  <Briefcase className="w-8 h-8 text-[#C9A24B] mx-auto mb-3" aria-hidden="true" />
                  <h2 className="text-xl font-medium text-[#0A1F44]">Your estimate appears here</h2>
                  <p className="mt-2 text-sm text-[#5B6478] max-w-xs mx-auto">
                    Select your cabin class, trip type, and extra weight, then run the calculator to retrieve live pricing.
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
