import { create } from 'zustand';
import type { CaptureState, CaptureStep } from '../types/capture.types';

interface CaptureStore extends CaptureState {
  setStep: (step: CaptureStep) => void;
  setFrontImage: (base64: string) => void;
  setSideImage: (base64: string) => void;
  markFrontValidated: () => void;
  markSideValidated: () => void;
  reset: () => void;
}

const initialState: CaptureState = {
  step: 'welcome',
  frontImageBase64: null,
  sideImageBase64: null,
  frontValidated: false,
  sideValidated: false,
};

export const useCaptureStore = create<CaptureStore>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  setFrontImage: (base64) => set({ frontImageBase64: base64 }),
  setSideImage: (base64) => set({ sideImageBase64: base64 }),
  markFrontValidated: () => set({ frontValidated: true }),
  markSideValidated: () => set({ sideValidated: true }),
  reset: () => set({ ...initialState }),
}));
