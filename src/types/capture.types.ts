export type CaptureStep = 'welcome' | 'front' | 'side' | 'processing' | 'result';

export interface CaptureState {
  step: CaptureStep;
  frontImageBase64: string | null;
  sideImageBase64: string | null;
  frontValidated: boolean;
  sideValidated: boolean;
}

export interface ValidationResult {
  valid: boolean;
  reason: string;
}
