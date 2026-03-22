import { create } from 'zustand';
import type { BmiResult } from '../types/bmi.types';

interface BmiStore {
  result: BmiResult | null;
  isLoading: boolean;
  error: string | null;
  setResult: (result: BmiResult) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useBmiStore = create<BmiStore>((set) => ({
  result: null,
  isLoading: false,
  error: null,
  setResult: (result) => set({ result, isLoading: false, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  reset: () => set({ result: null, isLoading: false, error: null }),
}));
