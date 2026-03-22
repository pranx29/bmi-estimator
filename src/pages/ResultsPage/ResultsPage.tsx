import { useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useBmiStore } from '../../store/useBmiStore';
import { useCaptureStore } from '../../store/useCaptureStore';
import { useBmiEstimation } from '../../hooks/useBmiEstimation';
import { ResultCard } from '../../components/bmi/ResultCard/ResultCard';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { Button } from '../../components/ui/Button/Button';

// ─── Processing state ─────────────────────────────────────────────────────────

function ProcessingView() {
  return (
    <div className="min-h-svh bg-linen flex flex-col items-center justify-center gap-8 px-6 text-center">
      <Spinner size="lg" />
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl text-charcoal">Calculating…</h2>
        <p className="font-sans text-base text-charcoal-muted">Processing your photos.</p>
      </div>
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-stone-deep"
            style={{ animation: `pulse 1.2s ease-in-out ${i * 0.4}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Error state ──────────────────────────────────────────────────────────────

function ErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-svh bg-linen flex flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-clay-light flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-clay">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl text-charcoal">Couldn't complete</h2>
        <p className="font-sans text-base text-charcoal-muted max-w-xs">
          Something went wrong. Please try again.
        </p>
      </div>
      <Button variant="primary" size="lg" onClick={onRetry}>Try again</Button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function ResultsPageInner() {
  const { frontImageBase64, sideImageBase64, reset: resetCapture } = useCaptureStore();
  const { result, isLoading, error, reset: resetBmi } = useBmiStore();
  const { estimate } = useBmiEstimation();

  useEffect(() => {
    if (frontImageBase64 && sideImageBase64 && !result && !isLoading && !error) {
      estimate(frontImageBase64, sideImageBase64);
    }
  }, [frontImageBase64, sideImageBase64, result, isLoading, error, estimate]);

  const handleRetake = () => { resetCapture(); resetBmi(); };

  if (isLoading)  return <ProcessingView />;
  if (error)      return <ErrorView onRetry={handleRetake} />;
  if (!result)    return <ProcessingView />;

  return (
    <div className="min-h-svh bg-linen flex flex-col">
      <header className="px-6 pt-6 pb-4">
        <h2 className="font-display text-3xl text-charcoal">Your result</h2>
        <p className="font-sans text-sm text-charcoal-muted mt-1">Based on your photos</p>
      </header>

      <main className="flex-1 px-6 pb-8 max-w-md mx-auto w-full">
        <ResultCard result={result} onRetake={handleRetake} />
      </main>
    </div>
  );
}

export function ResultsPage() {
  return (
    <ErrorBoundary fallback={
      <div className="min-h-svh bg-linen flex items-center justify-center p-8 text-center">
        <p className="font-sans text-sm text-charcoal-muted">
          Something went wrong. Please refresh and try again.
        </p>
      </div>
    }>
      <ResultsPageInner />
    </ErrorBoundary>
  );
}
