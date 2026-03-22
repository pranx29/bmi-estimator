export type BmiCategory = 'Underweight' | 'Normal weight' | 'Overweight' | 'Obese';
export type Confidence = 'Low' | 'Medium' | 'High';

export interface BmiResult {
  bmi: number;
  category: BmiCategory;
  confidence: Confidence;
  visualCues: string;
  healthNote: string;
}
