import type { BmiCategory } from '../types/bmi.types';

export const BMI_RANGES: { min: number; max: number; category: BmiCategory; color: string }[] = [
  { min: 0,    max: 18.5, category: 'Underweight',   color: '#3b82f6' },
  { min: 18.5, max: 25,   category: 'Normal weight', color: '#22c55e' },
  { min: 25,   max: 30,   category: 'Overweight',    color: '#f59e0b' },
  { min: 30,   max: 50,   category: 'Obese',         color: '#ef4444' },
];

export const BMI_GAUGE_MAX = 40;
export const BMI_GAUGE_MIN = 10;

export const CATEGORY_COLORS: Record<BmiCategory, string> = {
  Underweight:    '#3b82f6',
  'Normal weight': '#22c55e',
  Overweight:     '#f59e0b',
  Obese:          '#ef4444',
};

export const CONFIDENCE_COLORS = {
  Low:    'rgba(239,68,68,0.2)',
  Medium: 'rgba(245,158,11,0.2)',
  High:   'rgba(34,197,94,0.2)',
} as const;
