export interface CameraConstraints {
  facingMode?: 'user' | 'environment';
  width?: number;
  height?: number;
}

/**
 * Attempts to open the camera with progressively looser constraints.
 * 1. Ideal resolution + facingMode
 * 2. Any video (no constraints at all)
 * This handles cases where facingMode or resolution hints cause failures
 * on certain desktop systems or browsers.
 */
export async function requestCameraStream(
  constraints: CameraConstraints = {},
): Promise<MediaStream> {
  const { facingMode = 'user', width = 1280, height = 720 } = constraints;

  // Attempt 1: full ideal constraints
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: width },
        height: { ideal: height },
      },
      audio: false,
    });
  } catch {
    // fall through
  }

  // Attempt 2: drop resolution hints, keep facingMode as ideal
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode } },
      audio: false,
    });
  } catch {
    // fall through
  }

  // Attempt 3: bare minimum — any video device
  return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
}

export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((t) => t.stop());
}
