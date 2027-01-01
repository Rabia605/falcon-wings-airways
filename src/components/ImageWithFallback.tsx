import { useState } from 'react';
import { FalconMark } from './FalconLogo';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0A1F44] via-[#122D5E] to-[#071530] text-[#E6CF9B] p-6 text-center ${className}`}
      >
        <FalconMark className="w-10 h-10 mb-3 opacity-85" />
        {fallbackTitle && (
          <span className="font-[var(--font-display)] text-sm tracking-wide text-white/90">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
