import type { BmiResult } from '../../../types/bmi.types';
import { BmiGauge } from '../BmiGauge/BmiGauge';
import { BmiCategoryBadge } from '../BmiCategoryBadge/BmiCategoryBadge';
import { Button } from '../../ui/Button/Button';
import { getBmiColor } from '../../../utils/bmiCalculator';

// Tailwind class strings keyed by confidence level — single source of truth
const CONFIDENCE_CLASSES: Record<BmiResult['confidence'], string> = {
  Low:    'text-clay    bg-clay-light  border-clay/20',
  Medium: 'text-amber-700 bg-amber-50 border-amber-200',
  High:   'text-sage-dark bg-sage-light border-sage/20',
};

interface ResultCardProps {
  result: BmiResult;
  onRetake: () => void;
}

export function ResultCard({ result, onRetake }: ResultCardProps) {
  return (
    <div className="bg-white border border-stone rounded-3xl p-6 flex flex-col gap-5 w-full shadow-sm">

      {/* BMI number — hero display */}
      <div className="flex flex-col items-center gap-1 pt-2">
        <span className="font-sans text-charcoal-muted text-sm uppercase tracking-widest">
          Body Mass Index
        </span>
        <span
          className="font-display leading-none"
          style={{ fontSize: '5.5rem', color: getBmiColor(result.bmi) }}
        >
          {result.bmi.toFixed(1)}
        </span>
      </div>

      {/* Arc gauge */}
      <BmiGauge bmi={result.bmi} />

      {/* Category + confidence badges */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <BmiCategoryBadge category={result.category} />
        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-sans font-medium border ${CONFIDENCE_CLASSES[result.confidence]}`}>
          {result.confidence} confidence
        </span>
      </div>

      <div className="h-px bg-stone" />

      {/* Visual observations from estimation */}
      <p className="text-charcoal-soft font-sans text-sm leading-relaxed text-center">
        {result.visualCues}
      </p>

      {/* Health note */}
      <div className="bg-linen-dark rounded-2xl px-4 py-4 border border-stone">
        <p className="text-charcoal-muted font-sans text-sm leading-relaxed">{result.healthNote}</p>
      </div>

      {/* Disclaimer */}
      <p className="text-stone-deep font-sans text-sm text-center leading-relaxed">
        For informational purposes only. Consult a healthcare professional for medical guidance.
      </p>

      {/* Use shared Button component — no duplicate button styles */}
      <Button variant="secondary" size="lg" fullWidth onClick={onRetake} aria-label="Start over">
        Start over
      </Button>
    </div>
  );
}
