import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'gold' | 'navy' | 'outline' | 'outlineLight' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  gold: 'bg-[#C9A24B] text-[#071530] hover:bg-[#D7B362] active:bg-[#B8903B] shadow-sm',
  navy: 'bg-[#0A1F44] text-white hover:bg-[#122E60] active:bg-[#071530] shadow-sm',
  outline:
    'border border-[#0A1F44]/25 text-[#0A1F44] hover:border-[#C9A24B] hover:bg-[#C9A24B]/10 bg-white',
  outlineLight:
    'border border-white/35 text-white hover:border-[#E6CF9B] hover:bg-white/10 bg-transparent',
  ghost: 'text-[#0A1F44] hover:bg-[#0A1F44]/6 bg-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'navy',
    size = 'md',
    isLoading = false,
    disabled,
    className = '',
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-wide whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
});
