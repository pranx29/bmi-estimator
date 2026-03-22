import { useEffect, useRef, useState, useCallback } from 'react';
import { requestCameraStream, stopStream } from '../services/camera/cameraService';

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  stream: MediaStream | null;
  isReady: boolean;
  permissionError: string | null;
  restart: () => void;
}

const ABORT_RETRY_DELAY_MS = 400;

export function useCamera(): UseCameraReturn {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const streamRef  = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const [isReady,         setIsReady]         = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  async function attemptStart() {
    if (!mountedRef.current) return;
    try {
      const s = await requestCameraStream();
      if (!mountedRef.current) { stopStream(s); return; }
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play();
        if (mountedRef.current) setIsReady(true);
      }
    } catch (err) {
      if (!mountedRef.current) return;

      // AbortError = browser device not released yet — keep spinner, retry silently
      if (err instanceof DOMException && err.name === 'AbortError') {
        await new Promise((r) => setTimeout(r, ABORT_RETRY_DELAY_MS));
        attemptStart();
        return;
      }

      // Real errors — plain language, no technical codes
      let msg = 'Camera unavailable. Please try again.';
      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError':
          case 'PermissionDeniedError':
            msg = 'Camera permission denied. Tap the camera icon in your browser bar to allow access.';
            break;
          case 'NotFoundError':
          case 'DevicesNotFoundError':
            msg = 'No camera found. Please connect a camera and try again.';
            break;
          case 'NotReadableError':
          case 'TrackStartError':
            msg = 'Camera is in use by another app. Close it and try again.';
            break;
          case 'SecurityError':
            msg = 'Camera access blocked. Please use HTTPS or localhost.';
            break;
        }
      }
      setPermissionError(msg);
    }
  }

  const start = useCallback(() => {
    if (streamRef.current) {
      stopStream(streamRef.current);
      streamRef.current = null;
    }
    setPermissionError(null);
    setIsReady(false);
    attemptStart();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    mountedRef.current = true;
    attemptStart();
    return () => {
      mountedRef.current = false;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { videoRef, stream: streamRef.current, isReady, permissionError, restart: start };
}
