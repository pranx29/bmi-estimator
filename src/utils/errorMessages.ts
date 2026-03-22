import type { ApiError } from '../types/api.types';

export function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    'message' in err
  );
}

export function formatError(err: unknown): string {
  if (isApiError(err)) {
    // Preserve status code and raw message for internal handling —
    // the calling layer decides what to show to the user
    return `${err.status}: ${err.message}`;
  }
  if (err instanceof Error) return err.message;
  return 'unknown';
}

export function createApiError(status: number, message: string, code?: string): ApiError {
  return { status, message, code };
}
