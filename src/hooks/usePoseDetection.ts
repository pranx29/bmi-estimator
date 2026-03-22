import { useEffect, useRef, useState } from 'react';
import { createPoseDetector } from '../services/pose/poseDetectorService';
import { validateAlignment } from '../services/pose/poseValidator';
import { drawPoseOnCanvas } from '../components/camera/PoseOverlay/poseRenderer';
import type { AlignmentResult, Pose } from '../types/pose.types';

const DEFAULT_ALIGNMENT: AlignmentResult = {
  isAligned: false,
  score: 0,
  issues: ['NO_PERSON_DETECTED'],
};

interface UsePoseDetectionReturn {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  alignment: AlignmentResult;
  isModelLoading: boolean;
  modelError: string | null;
  currentPose: Pose | null;
}

export function usePoseDetection(
  videoRef: React.RefObject<HTMLVideoElement>,
  mode: 'front' | 'side',
): UsePoseDetectionReturn {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alignment, setAlignment] = useState<AlignmentResult>(DEFAULT_ALIGNMENT);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [currentPose, setCurrentPose] = useState<Pose | null>(null);

  // Use refs to avoid stale closures in RAF loop
  const alignmentRef = useRef<AlignmentResult>(DEFAULT_ALIGNMENT);
  const rafRef = useRef<number | null>(null);
  const detectorRef = useRef<Awaited<ReturnType<typeof createPoseDetector>> | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        detectorRef.current = await createPoseDetector();
        if (!cancelled) setIsModelLoading(false);
      } catch (err) {
        if (!cancelled) {
          setModelError(
            err instanceof Error ? err.message : 'Failed to load pose model',
          );
          setIsModelLoading(false);
        }
      }
    }

    init();
    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      detectorRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (isModelLoading || modelError) return;

    let cancelled = false;

    async function loop() {
      if (cancelled) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const detector = detectorRef.current;

      if (video && canvas && detector && video.readyState >= 2) {
        const poses = await detector.detect(video);
        const result = validateAlignment(
          poses,
          modeRef.current,
          video.videoWidth,
          video.videoHeight,
        );

        drawPoseOnCanvas(canvas, poses, result);

        if (result !== alignmentRef.current) {
          alignmentRef.current = result;
          setAlignment(result);
          setCurrentPose(poses[0] ?? null);
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isModelLoading, modelError, videoRef]);

  return { canvasRef, alignment, isModelLoading, modelError, currentPose };
}
