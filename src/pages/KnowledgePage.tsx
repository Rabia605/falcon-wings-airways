import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Armchair,
  Award,
  Briefcase,
  CheckCircle,
  FileQuestion,
  RefreshCcw,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { ServiceHero } from '../components/ServiceHero';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EndpointNotice } from '../components/EndpointNotice';
import { MarkdownText } from '../components/MarkdownText';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { extractTextReply, postToService, ServiceRequestError } from '../lib/serviceClient';
import { MEDIA_ASSETS } from '../lib/media';
import { usePageMeta } from '../lib/usePageMeta';

const CATEGORIES = [
  {
    id: 'Baggage',
    title: 'Baggage',
    summary: 'Cabin weight limits, checked allowances, fragile items, and sports equipment.',
    sample: 'What is the checked baggage allowance for Business Class?',
    icon: Briefcase,
  },
  {
    id: 'Refunds',
    title: 'Refunds',
    summary: 'Cancellation timelines, fare flexibility, voucher credits, and processing windows.',
    sample: 'How long does a ticket refund take to appear on my card?',
    icon: RefreshCcw,
  },
  {
    id: 'Check-in',
    title: 'Check-in',
    summary: 'Online check-in opening hours, airport counter cutoffs, and boarding passes.',
    sample: 'When does online check-in open before departure?',
    icon: CheckCircle,
  },
  {
    id: 'Meals',
    title: 'Meals',
    summary: 'Special dietary requests, halal and vegan dining, and pre-order windows.',
    sample: 'How far in advance should I request a special meal?',
    icon: UtensilsCrossed,
  },
  {
    id: 'Loyalty',
    title: 'Loyalty',
    summary: 'Earning miles, cabin upgrades, tier qualification, and partner redemptions.',
    sample: 'How do Falcon Miles work for cabin upgrades?',
    icon: Award,
  },
  {
    id: 'Lounges',
    title: 'Lounges',
    summary: 'Eligibility, guest passes, shower suites, and dining across hub terminals.',
    sample: 'Who qualifies for complimentary lounge access in Dubai?',
    icon: Armchair,
  },
];

export function KnowledgePage() {
  usePageMeta(
    'Airline Information Center — Falcon Wings Airways',
    'Search official Falcon Wings Airways guidance covering baggage, refunds, check-in, meals, loyalty, and lounges.',
  );

  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<{ question: string; category: string; text: string } | null>(
    null,
  );

  const runSearch = async (searchText: string, category: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setValidationError('Please enter a question about your flight or airline policy.');
      return;
    }

    setValidationError(null);
    setErrorMsg(null);
    setLoading(true);
    setAnswer(null);

    try {
      const data = await postToService('KNOWLEDGE_WEBHOOK_URL', {
        query: trimmed,
        category: category === 'All' ? undefined : category,
      });

      const reply = extractTextReply(
        data,
        'No detailed guidance was returned for this query. Please try rephrasing your question.',
      );

      setAnswer({ question: trimmed, category, text: reply });
      showToast({
        type: 'success',
        title: 'Answer ready',
        message: 'Guidance retrieved from the airline information center.',
      });
    } catch (err) {
      const msg =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to reach the knowledge base service right now.';
      setErrorMsg(msg);
      showToast({ type: 'error', title: 'Search failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query, activeCategory);
  };

  return (
    <div>
      <ServiceHero
        kicker="Information Center Service"
        title="Airline Information Center"
        description="Search baggage allowances, refund timelines, check-in hours, dining options, loyalty rewards, and airport lounges."
        image={MEDIA_ASSETS.cabinFirst}
        imageAlt="Quiet Falcon Wings Airways First Class cabin interior"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-10">
          <EndpointNotice serviceKey="KNOWLEDGE_WEBHOOK_URL" />

          {/* Search Card */}
          <Card padding="lg">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="flex flex-wrap items-center gap-1.5">
                {['All', ...CATEGORIES.map((c) => c.id)].map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0A1F44] text-white'
                          : 'bg-[#FAF7F0] text-[#5B6478] hover:text-[#0A1F44]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5B6478] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="kb-query" className="sr-only">
                    Ask a question about Falcon Wings Airways
                  </label>
                  <input
                    id="kb-query"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask about baggage weight, refund rules, lounges, or meal requests..."
                    className="w-full rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/50 pl-11 pr-4 py-3.5 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="gold" size="lg" isLoading={loading}>
                  Search Policies
                </Button>
              </div>
              {validationError && <p className="text-xs text-[#B3261E]">{validationError}</p>}
            </form>
          </Card>

          {/* Answer Area */}
          {loading && <CardSkeleton />}

          {!loading && errorMsg && (
            <Card className="border-[#B3261E]/30">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-semibold text-[#0A1F44]">Search unavailable</h2>
                  <p className="mt-1 text-sm text-[#5B6478]">{errorMsg}</p>
                </div>
              </div>
            </Card>
          )}

          {!loading && !errorMsg && answer && (
            <Card padding="lg" className="border-[#C9A24B]/35">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A68232]">
                {answer.category} Policy Answer
              </p>
              <h2 className="mt-2 text-2xl font-medium text-[#0A1F44]">{answer.question}</h2>
              <div className="gold-hairline-left w-24 my-4" aria-hidden="true" />
              <MarkdownText content={answer.text} />
            </Card>
          )}

          {!loading && !errorMsg && !answer && (
            <div className="rounded-2xl border border-dashed border-[#0A1F44]/18 bg-white/60 px-6 py-10 text-center">
              <FileQuestion className="w-7 h-7 text-[#C9A24B] mx-auto mb-2.5" aria-hidden="true" />
              <p className="text-sm font-medium text-[#0A1F44]">
                Enter a question above or select a topic card below to query our information center.
              </p>
            </div>
          )}

          {/* Topic Cards */}
          <div>
            <h2 className="text-2xl font-medium text-[#0A1F44] mb-6">Browse by topic</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Card key={cat.id} hover className="flex flex-col justify-between h-full">
                    <div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1F44]/6 text-[#0A1F44]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 text-xl font-medium text-[#0A1F44]">{cat.title}</h3>
                      <p className="mt-2 text-sm text-[#5B6478] leading-relaxed">{cat.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setQuery(cat.sample);
                        void runSearch(cat.sample, cat.id);
                      }}
                      className="mt-6 pt-4 border-t border-[#0A1F44]/8 text-left text-xs font-semibold text-[#A68232] hover:text-[#0A1F44] transition-colors cursor-pointer"
                    >
                      Ask: “{cat.sample}” →
                    </button>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
