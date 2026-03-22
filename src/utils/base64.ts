/**
 * Captures a frame from a video element and returns it as a base64-encoded JPEG string.
 */
export function captureFrameAsBase64(
  video: HTMLVideoElement,
  quality = 0.85,
): string {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2D context from canvas');
  ctx.drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  // Strip the data URL prefix to get raw base64
  return dataUrl.split(',')[1] ?? '';
}

/**
 * Strips the data URL prefix if present and returns raw base64.
 */
export function toRawBase64(dataUrlOrBase64: string): string {
  if (dataUrlOrBase64.includes(',')) {
    return dataUrlOrBase64.split(',')[1] ?? '';
  }
  return dataUrlOrBase64;
}
