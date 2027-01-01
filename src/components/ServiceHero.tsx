import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';
import { MEDIA_ASSETS } from '../lib/media';

interface ServiceHeroProps {
  kicker: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  compact?: boolean;
}

export function ServiceHero({
  kicker,
  title,
  description,
  image = MEDIA_ASSETS.heroAircraft,
  imageAlt = 'Falcon Wings Airways jet cruising above twilight clouds',
  compact = false,
}: ServiceHeroProps) {
  return (
    <section
      className={`relative overflow-hidden bg-[#071530] text-white ${
        compact ? 'pt-28 pb-10' : 'pt-32 pb-16 sm:pt-36 sm:pb-20'
      }`}
    >
      <div className="absolute inset-0">
        <ImageWithFallback
          src={image}
          alt={imageAlt}
          loading="eager"
          className="h-full w-full object-cover object-center opacity-40"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071530] via-[#0A1F44]/90 to-[#0A1F44]/68"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#071530] via-transparent to-[#071530]/60"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-white/65 mb-5">
          <Link to="/" className="hover:text-[#E6CF9B] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
          <span className="text-[#E6CF9B]">{kicker}</span>
        </nav>

        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E6CF9B]">
            {kicker}
          </p>
          <h1
            className={`mt-3 font-medium tracking-tight text-white leading-[1.12] ${
              compact
                ? 'text-3xl sm:text-4xl'
                : 'text-[clamp(2rem,3.6vw,3.15rem)]'
            }`}
          >
            {title}
          </h1>
          <div className="gold-hairline-left w-28 my-5" aria-hidden="true" />
          <p className="text-sm sm:text-base leading-relaxed text-white/80 max-w-2xl">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
