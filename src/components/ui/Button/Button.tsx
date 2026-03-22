import type { ButtonProps, ButtonVariant, ButtonSize } from './Button.types';
import { Spinner } from '../Spinner/Spinner';

const BASE = 'inline-flex items-center justify-center gap-2 font-sans font-semibold tracking-wide transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]';

const VARIANT: Record<ButtonVariant, string> = {
  primary:   'bg-charcoal text-linen hover:bg-charcoal-soft',
  secondary: 'bg-transparent text-charcoal border border-stone-mid hover:bg-stone',
  danger:    'bg-clay text-linen hover:bg-clay/80',
  ghost:     'bg-transparent text-charcoal-muted hover:text-charcoal',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-sm rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-4 text-base rounded-2xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={[BASE, VARIANT[variant], SIZE[size], fullWidth ? 'w-full' : '', className].filter(Boolean).join(' ')}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
