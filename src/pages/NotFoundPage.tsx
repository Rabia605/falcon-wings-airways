import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { FalconMark } from '../components/FalconLogo';
import { usePageMeta } from '../lib/usePageMeta';

export function NotFoundPage() {
  usePageMeta(
    'Page Not Found — Falcon Wings Airways',
    'The requested Falcon Wings Airways page could not be found.',
  );

  return (
    <section className="min-h-[78svh] flex items-center justify-center bg-[#FAF7F0] px-5 pt-28 pb-20">
      <div className="max-w-lg text-center">
        <FalconMark className="w-14 h-14 mx-auto mb-6" />
        <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#A68232]">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl font-medium text-[#0A1F44]">
          This route is off our flight plan
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#5B6478] leading-relaxed">
          The page you are looking for may have moved or no longer exists. Return to the main terminal or open SkyAssist for guidance.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A1F44] px-6 py-3 text-sm font-medium text-white hover:bg-[#122E60] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return Home
          </Link>
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 rounded-xl border border-[#0A1F44]/25 bg-white px-6 py-3 text-sm font-medium text-[#0A1F44] hover:border-[#C9A24B] transition-colors"
          >
            Ask SkyAssist
          </Link>
        </div>
      </div>
    </section>
  );
}
