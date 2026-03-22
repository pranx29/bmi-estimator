import { useCallback } from 'react';
import { estimateBmi } from '../services/anthropic/estimateBmi';
import { useBmiStore } from '../store/useBmiStore';
import { formatError } from '../utils/errorMessages';

interface UseBmiEstimationReturn {
  estimate: (frontBase64: string, sideBase64: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useBmiEstimation(): UseBmiEstimationReturn {
  const { setResult, setLoading, setError, isLoading, error } = useBmiStore();

  const estimate = useCallback(
    async (frontBase64: string, sideBase64: string): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        const result = await estimateBmi(frontBase64, sideBase64);
        setResult(result);
      } catch (err) {
        setError(formatError(err));
      }
    },
    [setResult, setLoading, setError],
  );

  return { estimate, isLoading, error };
}
