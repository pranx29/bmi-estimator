import type { BmiCategory } from '../../../types/bmi.types';

const styles: Record<BmiCategory, string> = {
  Underweight:   'bg-blue-50   text-blue-800   border-blue-200',
  'Normal weight': 'bg-sage-light text-sage-dark border-sage/20',
  Overweight:    'bg-amber-50  text-amber-800  border-amber-200',
  Obese:         'bg-clay-light text-clay border-clay/20',
};

export function BmiCategoryBadge({ category }: { category: BmiCategory }) {
  return (
    <span className={['inline-flex items-center px-3 py-1 rounded-full text-xs font-sans font-medium border', styles[category]].join(' ')}>
      {category}
    </span>
  );
}
