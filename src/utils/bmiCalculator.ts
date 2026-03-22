import type { BmiCategory } from '../types/bmi.types';
import { BMI_RANGES } from '../constants/bmi.constants';

export function getBmiCategory(bmi: number): BmiCategory {
  for (const range of BMI_RANGES) {
    if (bmi >= range.min && bmi < range.max) return range.category;
  }
  return 'Obese';
}

// Warm, desaturated palette matching the Forma design
export function getBmiColor(bmi: number): string {
  if (bmi < 18.5) return '#7B9CC4';   // muted slate blue — underweight
  if (bmi < 25)   return '#6B8F71';   // sage green — normal
  if (bmi < 30)   return '#C9904A';   // warm amber — overweight
  return           '#B85C38';          // terracotta — obese
}

export function bmiToGaugeDegrees(bmi: number, min = 10, max = 40): number {
  const clamped = Math.max(min, Math.min(max, bmi));
  return ((clamped - min) / (max - min)) * 180;
}
