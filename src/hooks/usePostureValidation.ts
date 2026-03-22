import { useState, useCallback } from 'react';
import { validatePosture } from '../services/anthropic/validatePosture';
import type { ValidationResult } from '../types/capture.types';
import { formatError } from '../utils/errorMessages';

interface UsePostureValidationReturn {
  validate: (base64: string, mode: 'front' | 'side') => Promise<ValidationResult | null>;
  isValidating: boolean;
  validationError: string | null;
  lastResult: ValidationResult | null;
}

export function usePostureValidation(): UsePostureValidationReturn {
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ValidationResult | null>(null);

  const validate = useCallback(
    async (base64: string, mode: 'front' | 'side'): Promise<ValidationResult | null> => {
      setIsValidating(true);
      setValidationError(null);
      try {
        const result = await validatePosture(base64, mode);
        setLastResult(result);
        return result;
      } catch (err) {
        setValidationError(formatError(err));
        return null;
      } finally {
        setIsValidating(false);
      }
    },
    [],
  );

  return { validate, isValidating, validationError, lastResult };
}
