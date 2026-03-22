import { BMI_GAUGE_MIN, BMI_GAUGE_MAX } from '../../../constants/bmi.constants';

interface BmiGaugeProps { bmi: number; }

const CX = 150, CY = 130, R = 110;
// Colours mirror tailwind.config.ts bmi.* — single source of truth
const BMI_ZONE_COLORS = { under: '#7B9CC4', normal: '#6B8F71', over: '#C9904A', obese: '#B85C38' } as const;

const ZONES = [
  { min: 0,    max: 18.5, color: BMI_ZONE_COLORS.under,  label: 'Under'  },
  { min: 18.5, max: 25,   color: BMI_ZONE_COLORS.normal, label: 'Normal' },
  { min: 25,   max: 30,   color: BMI_ZONE_COLORS.over,   label: 'Over'   },
  { min: 30,   max: 50,   color: BMI_ZONE_COLORS.obese,  label: 'Obese'  },
];

function toAngle(bmi: number): number {
  const clamped = Math.max(BMI_GAUGE_MIN, Math.min(BMI_GAUGE_MAX, bmi));
  return ((clamped - BMI_GAUGE_MIN) / (BMI_GAUGE_MAX - BMI_GAUGE_MIN)) * 180;
}

function polar(deg: number, r: number) {
  const rad = (Math.PI - (deg * Math.PI) / 180);
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
}

function arcPath(startDeg: number, endDeg: number, r: number): string {
  const s = polar(startDeg, r), e = polar(endDeg, r);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 0 0 ${e.x} ${e.y}`;
}

export function BmiGauge({ bmi }: BmiGaugeProps) {
  const needle = toAngle(bmi);
  const tip    = polar(needle, R - 12);
  const base1  = polar(needle + 90, 9);
  const base2  = polar(needle - 90, 9);

  return (
    <svg viewBox="0 0 300 145" className="w-full max-w-[260px] mx-auto" aria-label={`BMI gauge`} role="img">
      {/* Track */}
      <path d={arcPath(0, 180, R)} fill="none" stroke="#E8E2D9" strokeWidth={14} strokeLinecap="round" />

      {/* Zones */}
      {ZONES.map((z) => {
        const sd = toAngle(Math.max(BMI_GAUGE_MIN, z.min));
        const ed = toAngle(Math.min(BMI_GAUGE_MAX, z.max));
        return <path key={z.label} d={arcPath(sd, ed, R)} fill="none" stroke={z.color} strokeWidth={14} strokeLinecap="butt" opacity={0.7} />;
      })}

      {/* Needle */}
      <polygon points={`${tip.x},${tip.y} ${base1.x},${base1.y} ${base2.x},${base2.y}`} fill="#1C1C1C" opacity={0.85} />
      <circle cx={CX} cy={CY} r={7} fill="#1C1C1C" opacity={0.85} />
      <circle cx={CX} cy={CY} r={3} fill="#F7F4F0" />

      {/* Scale labels */}
      <text x={22} y={136} fontSize={10} fill="#9E9285" fontFamily="Inter,sans-serif">{BMI_GAUGE_MIN}</text>
      <text x={278} y={136} fontSize={10} textAnchor="end" fill="#9E9285" fontFamily="Inter,sans-serif">{BMI_GAUGE_MAX}</text>
    </svg>
  );
}
