interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}
const sizeMap = { sm: 'w-4 h-4 border', md: 'w-6 h-6 border-[1.5px]', lg: 'w-10 h-10 border-2' };

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <span
      className={['inline-block rounded-full animate-spin border-stone-mid border-t-charcoal', sizeMap[size], className].join(' ')}
      role="status"
      aria-label="Loading"
    />
  );
}
