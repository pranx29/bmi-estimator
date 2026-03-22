import { useEffect, useRef, useState, useCallback } from 'react';

const COUNTDOWN_SECONDS = 3;
const TICK_MS = 50; // resolution for smooth ring animation

interface UseAutoCaptureReturn {
  countdown: number;          // seconds remaining (3 → 0)
  countdownProgress: number;  // 0.0 → 1.0 (for ring fill)
  isCountingDown: boolean;
  cancel: () => void;
}

/**
 * When isAligned flips true, starts a countdown then calls onCapture.
 * If isAligned flips false during the countdown, it cancels automatically.
 * Does nothing when enabled === false.
 */
export function useAutoCapture(
  isAligned: boolean,
  isCapturing: boolean,     // prevents double-fire while API call is in flight
  enabled: boolean,
  onCapture: () => void,
): UseAutoCaptureReturn {
  const [elapsed, setElapsed]     = useState(0); // ms elapsed since countdown started
  const [active,  setActive]      = useState(false);

  const intervalRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCaptureRef = useRef(onCapture);
  onCaptureRef.current = onCapture;

  const totalMs = COUNTDOWN_SECONDS * 1000;

  const cancel = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setActive(false);
    setElapsed(0);
  }, []);

  useEffect(() => {
    if (!enabled || isCapturing) {
      cancel();
      return;
    }

    if (isAligned && !active) {
      // Start countdown
      setElapsed(0);
      setActive(true);
      const start = performance.now();

      intervalRef.current = setInterval(() => {
        const ms = performance.now() - start;
        if (ms >= totalMs) {
          cancel();
          onCaptureRef.current();
        } else {
          setElapsed(ms);
        }
      }, TICK_MS);
    }

    if (!isAligned && active) {
      cancel();
    }

    return () => {
      // cleanup only on unmount — mid-render cancellation is handled above
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAligned, enabled, isCapturing]);

  // Cleanup on unmount
  useEffect(() => () => cancel(), [cancel]);

  const countdownProgress  = active ? Math.min(elapsed / totalMs, 1) : 0;
  const secondsRemaining   = active
    ? Math.max(0, Math.ceil((totalMs - elapsed) / 1000))
    : COUNTDOWN_SECONDS;

  return {
    countdown:        secondsRemaining,
    countdownProgress,
    isCountingDown:   active,
    cancel,
  };
}
