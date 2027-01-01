import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  tone?: 'white' | 'ivory' | 'navy';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const toneMap = {
  white: 'bg-white text-[#0A1F44] border border-[#0A1F44]/8',
  ivory: 'bg-[#FAF7F0] text-[#0A1F44] border border-[#0A1F44]/10',
  navy: 'bg-[#0A1F44] text-white border border-white/10',
};

const padMap = {
  none: '',
  sm: 'p-5',
  md: 'p-6 sm:p-8',
  lg: 'p-8 sm:p-10',
};

export function Card({
  children,
  hover = false,
  tone = 'white',
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl ${toneMap[tone]} ${padMap[padding]} shadow-[var(--shadow-card)] ${
        hover
          ? 'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
