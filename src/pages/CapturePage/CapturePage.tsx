import { useState, useCallback } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useCaptureStore } from '../../store/useCaptureStore';
import { useCamera } from '../../hooks/useCamera';
import { usePoseDetection } from '../../hooks/usePoseDetection';
import { usePostureValidation } from '../../hooks/usePostureValidation';
import { useAutoCapture } from '../../hooks/useAutoCapture';
import { CaptureButton } from '../../components/camera/CaptureButton/CaptureButton';
import { CountdownRing } from '../../components/camera/CountdownRing/CountdownRing';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { captureImage } from '../../services/camera/imageCapture';

type CaptureMode = 'front' | 'side';

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepIndicator({ mode }: { mode: CaptureMode }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-1.5 rounded-full transition-all duration-300 ${mode === 'front' ? 'w-8 bg-charcoal' : 'w-3 bg-stone-mid'}`} />
      <div className={`h-1.5 rounded-full transition-all duration-300 ${mode === 'side'  ? 'w-8 bg-charcoal' : 'w-3 bg-stone-mid'}`} />
    </div>
  );
}

// ─── Alignment pill ───────────────────────────────────────────────────────────

function AlignmentPill({ isCountingDown, isAligned, countdown }: {
  isCountingDown: boolean;
  isAligned:      boolean;
  countdown:      number;
}) {
  const bg    = isAligned && !isCountingDown ? 'bg-sage' : 'bg-charcoal';
  const dot   = isAligned && !isCountingDown ? 'bg-white/60' : 'bg-stone-mid';
  const label = isCountingDown
    ? `Hold still`
    : isAligned ? 'Hold still — capturing soon' : 'Adjust your position';

  return (
    <div className="absolute top-3 inset-x-0 flex justify-center pointer-events-none z-10">
      <span
        aria-live="polite"
        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-sans text-xs font-semibold text-linen shadow-md ${bg}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
        {label}
      </span>
    </div>
  );
}

// ─── Camera overlay base — shared layout for loading / checking states ────────

function CameraOverlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-linen/95 rounded-2xl z-10">
      {children}
    </div>
  );
}

// ─── Feedback overlay (rejection / API error) ─────────────────────────────────

function FeedbackOverlay({ title, message, isError = false, onRetake }: {
  title:    string;
  message:  string;
  isError?: boolean;
  onRetake: () => void;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-linen rounded-2xl z-20 p-8 text-center">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${isError ? 'bg-clay-light' : 'bg-stone'}`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={isError ? 'text-clay' : 'text-charcoal-muted'}>
          {isError
            ? <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
            : <><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></>}
        </svg>
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-sans text-lg font-semibold text-charcoal">{title}</p>
        <p className="font-sans text-sm text-charcoal-muted leading-relaxed max-w-[22ch] mx-auto">{message}</p>
      </div>

      <button
        onClick={onRetake}
        className="px-8 py-3.5 rounded-2xl bg-charcoal text-linen font-sans text-sm font-semibold hover:bg-charcoal-soft active:scale-[0.98] transition-all"
        aria-label="Try again"
      >
        Try again
      </button>
    </div>
  );
}

// ─── Camera permission error ──────────────────────────────────────────────────

function PermissionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-stone rounded-2xl p-8 text-center">
      <p className="font-sans text-sm text-charcoal-muted leading-relaxed">{message}</p>
      <button
        onClick={onRetry}
        className="px-5 py-2.5 rounded-xl bg-charcoal text-linen font-sans text-sm font-semibold hover:bg-charcoal-soft active:scale-[0.98] transition-all"
      >
        Try again
      </button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function CapturePageInner() {
  const { step, setStep, setFrontImage, setSideImage, markFrontValidated, markSideValidated } =
    useCaptureStore();
  const mode: CaptureMode = step === 'front' ? 'front' : 'side';

  const { videoRef, isReady, permissionError, restart } = useCamera();
  const { canvasRef, alignment, isModelLoading } = usePoseDetection(videoRef, mode);
  const { validate, isValidating, validationError } = usePostureValidation();

  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [isServiceError,  setIsServiceError]  = useState(false);

  const handleCapture = useCallback(async () => {
    if (!videoRef.current) return;
    setRejectionReason(null);
    setIsServiceError(false);

    let base64: string;
    try { base64 = captureImage(videoRef.current); }
    catch { setRejectionReason('Could not capture the photo. Please try again.'); return; }

    const result = await validate(base64, mode);
    if (!result) {
      setIsServiceError(true);
      const err = validationError ?? '';
      if (err.includes('401') || err.includes('403'))
        setRejectionReason('Authentication problem. Check your settings.');
      else if (err.includes('429'))
        setRejectionReason('Too many requests. Please wait a moment.');
      else
        setRejectionReason('Something went wrong. Please try again.');
      return;
    }

    if (!result.valid) { setRejectionReason(result.reason); return; }

    if (mode === 'front') { setFrontImage(base64); markFrontValidated(); setStep('side'); }
    else                  { setSideImage(base64);  markSideValidated();  setStep('processing'); }
  }, [videoRef, mode, validate, validationError, setFrontImage, setSideImage, markFrontValidated, markSideValidated, setStep]);

  const { countdown, countdownProgress, isCountingDown } = useAutoCapture(
    alignment.isAligned && isReady && !isModelLoading,
    isValidating,
    !rejectionReason,
    handleCapture,
  );

  const instruction = mode === 'front'
    ? 'Face the camera. Shoulders and hips in frame.'
    : 'Turn 90°. Keep hips visible at the bottom.';

  return (
    <div className="bg-linen min-h-svh">

      {/* Header */}
      <header className="px-6 pt-7 pb-3">
        <p className="font-sans text-[11px] text-stone-deep uppercase tracking-widest mb-2.5">
          {mode === 'front' ? 'Step 1 of 2' : 'Step 2 of 2'}
        </p>
        <StepIndicator mode={mode} />
      </header>

      {/* Title */}
      <section className="px-6 pb-5">
        <h2 className="font-display text-[2rem] leading-[1.15] text-charcoal mb-1.5">
          {mode === 'front' ? 'Front photo' : 'Side photo'}
        </h2>
        <p className="font-sans text-[0.9375rem] text-charcoal-muted">
          {instruction}
        </p>
      </section>

      {/* Camera panel */}
      <div className="px-6 flex justify-center">
        <div className="relative w-full max-w-camera aspect-camera rounded-2xl overflow-hidden bg-charcoal-soft">

          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline muted
            aria-label="Camera feed"
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Alignment / countdown pill */}
          {isReady && !isModelLoading && !isValidating && !rejectionReason && (
            <AlignmentPill
              isCountingDown={isCountingDown}
              isAligned={alignment.isAligned}
              countdown={countdown}
            />
          )}

          {/* Camera loading */}
          {(!isReady || isModelLoading) && (
            <CameraOverlay>
              <Spinner size="md" />
              <p className="font-sans text-sm text-charcoal-muted">
                {!isReady ? 'Starting camera…' : 'Getting ready…'}
              </p>
            </CameraOverlay>
          )}

          {/* Countdown ring */}
          {isCountingDown && !isValidating && (
            <CountdownRing
              progress={countdownProgress}
              seconds={countdown}
              isAligned={alignment.isAligned}
            />
          )}

          {/* Validation spinner */}
          {isValidating && (
            <CameraOverlay>
              <Spinner size="md" />
              <p className="font-sans text-sm text-charcoal-muted">Checking image…</p>
            </CameraOverlay>
          )}

          {/* Rejection / error */}
          {rejectionReason && !isValidating && (
            <FeedbackOverlay
              title={isServiceError ? 'Something went wrong' : 'Photo not accepted'}
              message={rejectionReason}
              isError={isServiceError}
              onRetake={() => { setRejectionReason(null); setIsServiceError(false); }}
            />
          )}

          {/* Permission error */}
          {permissionError && (
            <PermissionError message={permissionError} onRetry={restart} />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 pt-4 pb-8 text-center">
        <p className="font-sans text-sm text-stone-deep">
          Get into position and hold still.
        </p>
      </footer>

    </div>
  );
}

export function CapturePage() {
  return (
    <ErrorBoundary fallback={
      <div className="min-h-svh bg-linen flex items-center justify-center p-8 text-center">
        <p className="font-sans text-sm text-charcoal-muted">
          Something went wrong. Please refresh and try again.
        </p>
      </div>
    }>
      <CapturePageInner />
    </ErrorBoundary>
  );
}
