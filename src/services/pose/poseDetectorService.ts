import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as poseDetection from '@tensorflow-models/pose-detection';
import type { Pose } from '../../types/pose.types';

export interface PoseDetectorService {
  detect(video: HTMLVideoElement): Promise<Pose[]>;
  dispose(): void;
}

let singleton: poseDetection.PoseDetector | null = null;

async function getOrCreateDetector(): Promise<poseDetection.PoseDetector> {
  if (singleton) return singleton;
  await tf.ready();
  singleton = await poseDetection.createDetector(
    poseDetection.SupportedModels.MoveNet,
    {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
      enableSmoothing: true,
      minPoseScore: 0.25,
    },
  );
  return singleton;
}

export async function createPoseDetector(): Promise<PoseDetectorService> {
  const detector = await getOrCreateDetector();

  return {
    async detect(video: HTMLVideoElement): Promise<Pose[]> {
      if (video.readyState < 2) return [];
      try {
        return await detector.estimatePoses(video);
      } catch {
        return [];
      }
    },
    dispose() {
      if (singleton) {
        singleton.dispose();
        singleton = null;
      }
    },
  };
}
