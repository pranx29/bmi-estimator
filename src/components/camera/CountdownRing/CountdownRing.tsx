interface CountdownRingProps {
  progress:  number; // 0.0 – 1.0
  seconds:   number;
  isAligned: boolean;
}

// SVG constants — computed once, not reactive
const SIZE   = 72;
const STROKE = 4;
const R      = (SIZE - STROKE) / 2;
const CIRC   = 2 * Math.PI * R;
const CX     = SIZE / 2;

export function CountdownRing({ progress, seconds }: CountdownRingProps) {
  const dashOffset = CIRC * (1 - progress);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      aria-live="polite"
      aria-label={`Auto-capture in ${seconds} seconds`}
    >
      {/* Frosted pill container — Tailwind for layout, inline only for px dimensions needed by SVG */}
      <div
        className="relative flex items-center justify-center bg-linen/70 backdrop-blur-sm rounded-full"
        style={{ width: SIZE, height: SIZE }}
      >
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="absolute -rotate-90"
        >
          {/* Track */}
          <circle cx={CX} cy={CX} r={R} fill="none" stroke="rgba(28,28,28,0.1)" strokeWidth={STROKE} />
          {/* Progress arc */}
          <circle
            cx={CX} cy={CX} r={R}
            fill="none"
            stroke="#1C1C1C"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-75"
          />
        </svg>
        <span className="font-display text-charcoal text-xl relative z-10">{seconds}</span>
      </div>
    </div>
  );
}
