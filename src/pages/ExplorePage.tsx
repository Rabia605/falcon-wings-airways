import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Compass, ExternalLink, Search } from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EndpointNotice } from '../components/EndpointNotice';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { postToService, ServiceRequestError } from '../lib/serviceClient';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

interface ExploreResult {
  title: string;
  summary: string;
  category?: string;
  url?: string;
  source?: string;
}

function normalizeExploreResults(raw: unknown): ExploreResult[] {
  const mapItem = (item: Record<string, unknown>): ExploreResult => ({
    title: String(item.title ?? item.name ?? item.heading ?? 'Travel Insight'),
    summary: String(
      item.summary ?? item.extract ?? item.description ?? item.snippet ?? item.content ?? '',
    ),
    category: item.category ? String(item.category) : item.type ? String(item.type) : undefined,
    url: typeof item.url === 'string' ? item.url : typeof item.link === 'string' ? item.link : undefined,
    source: item.source ? String(item.source) : undefined,
  });

  if (Array.isArray(raw)) {
    return raw.filter((x) => x && typeof x === 'object').map((x) => mapItem(x as Record<string, unknown>));
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.results)) return normalizeExploreResults(obj.results);
    if (Array.isArray(obj.items)) return normalizeExploreResults(obj.items);
    if (Array.isArray(obj.data)) return normalizeExploreResults(obj.data);
    if (typeof obj.title === 'string' || typeof obj.summary === 'string' || typeof obj.extract === 'string') {
      return [mapItem(obj)];
    }
    if (typeof obj.answer === 'string' || typeof obj.output === 'string' || typeof obj.message === 'string') {
      return [
        {
          title: 'Explorer Summary',
          summary: String(obj.answer ?? obj.output ?? obj.message),
          source: 'Explorer Service',
        },
      ];
    }
  }
  return [];
}

const SUGGESTIONS = ['Tokyo Haneda', 'Singapore Airlines', 'Dubai International', 'Paris Charles de Gaulle'];

export function ExplorePage() {
  usePageMeta(
    'Travel Explorer Service — Falcon Wings Airways',
    'Research destinations, airport hubs, and international airlines powered by the Falcon Wings travel explorer service.',
  );

  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const [query, setQuery] = useState(searchParams.get('query') ?? '');
  const [filterType, setFilterType] = useState<'all' | 'destination' | 'airline'>('all');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [results, setResults] = useState<ExploreResult[] | null>(null);

  useEffect(() => {
    const q = searchParams.get('query');
    if (q) setQuery(q);
  }, [searchParams]);

  const performSearch = async (term: string, type: 'all' | 'destination' | 'airline') => {
    const trimmed = term.trim();
    if (!trimmed) {
      setValidationError('Enter a destination city, airport, or airline name to explore.');
      return;
    }

    setValidationError(null);
    setRequestError(null);
    setLoading(true);
    setResults(null);

    try {
      const data = await postToService('EXPLORE_WEBHOOK_URL', {
        query: trimmed,
        type,
      });

      const parsed = normalizeExploreResults(data);
      setResults(parsed);
      if (parsed.length > 0) {
        showToast({
          type: 'success',
          title: 'Explorer results ready',
          message: `Retrieved ${parsed.length} travel ${parsed.length === 1 ? 'entry' : 'entries'}.`,
        });
      }
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to reach the travel explorer service right now.';
      setRequestError(msg);
      showToast({ type: 'error', title: 'Explorer failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void performSearch(query, filterType);
  };

  return (
    <div>
      <ServiceHero
        kicker="Travel Explorer Service"
        title="Explore Airlines & Destinations"
        description="Search global cities, airport hubs, and international carriers through our web-search and encyclopedia service, presented as clean travel brief cards."
        image={MEDIA_ASSETS.tokyo}
        imageAlt="Tokyo skyline at sunset with Mount Fuji silhouette"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-8">
          <EndpointNotice serviceKey="EXPLORE_WEBHOOK_URL" />

          <Card padding="lg">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'destination', 'airline'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFilterType(t)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors cursor-pointer ${
                      filterType === t
                        ? 'bg-[#0A1F44] text-white'
                        : 'bg-[#FAF7F0] text-[#5B6478] hover:text-[#0A1F44]'
                    }`}
                  >
                    {t === 'all' ? 'All Topics' : `${t}s`}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5B6478] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="explore-query" className="sr-only">
                    Search destinations or airlines
                  </label>
                  <input
                    id="explore-query"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search a destination city, airport, or carrier (e.g. Tokyo, Emirates)..."
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 pl-11 pr-4 py-3.5 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="gold" size="lg" isLoading={loading}>
                  Explore Now
                </Button>
              </div>
              {validationError && <p className="text-xs text-[#B3261E]">{validationError}</p>}

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#5B6478]">
                <span>Try:</span>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setQuery(s);
                      void performSearch(s, filterType);
                    }}
                    className="underline underline-offset-4 text-[#0A1F44] hover:text-[#A68232] transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </form>
          </Card>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          )}

          {!loading && requestError && (
            <Card className="border-[#B3261E]/30">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-semibold text-[#0A1F44]">Explorer unavailable</h2>
                  <p className="mt-1 text-sm text-[#5B6478]">{requestError}</p>
                </div>
              </div>
            </Card>
          )}

          {!loading && !requestError && results === null && (
            <div className="rounded-2xl border border-dashed border-[#0A1F44]/18 bg-white/60 px-6 py-14 text-center">
              <Compass className="w-8 h-8 text-[#C9A24B] mx-auto mb-3" aria-hidden="true" />
              <h2 className="text-xl font-medium text-[#0A1F44]">Discover routes and carriers</h2>
              <p className="mt-2 text-sm text-[#5B6478] max-w-md mx-auto">
                Enter any city, airport hub, or airline above to pull clean reference cards from the explorer service.
              </p>
            </div>
          )}

          {!loading && !requestError && results !== null && results.length === 0 && (
            <div className="rounded-2xl border border-[#0A1F44]/12 bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-medium text-[#0A1F44]">No entries returned</h2>
              <p className="mt-2 text-sm text-[#5B6478]">
                Try a broader city or airline name and submit your search again.
              </p>
            </div>
          )}

          {!loading && results && results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((item, idx) => (
                <Card key={`${item.title}-${idx}`} hover className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#A68232]">
                      <span>{item.category ?? 'Travel Brief'}</span>
                      {item.source && (
                        <>
                          <span aria-hidden="true" className="text-[#0A1F44]/25">
                            ·
                          </span>
                          <span className="text-[#5B6478] normal-case tracking-normal">
                            {item.source}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-2 text-2xl font-medium text-[#0A1F44]">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#5B6478]">{item.summary}</p>
                  </div>

                  {item.url && (
                    <div className="mt-6 pt-4 border-t border-[#0A1F44]/8">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1F44] hover:text-[#A68232] transition-colors"
                      >
                        Read full reference
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
