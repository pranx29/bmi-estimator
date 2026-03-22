import { captureFrameAsBase64 } from '../../utils/base64';

export function captureImage(video: HTMLVideoElement, quality = 0.85): string {
  if (video.readyState < 2) {
    throw new Error('Video is not ready for capture');
  }
  return captureFrameAsBase64(video, quality);
}
