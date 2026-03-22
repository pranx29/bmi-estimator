import type { Pose, Keypoint } from '@tensorflow-models/pose-detection';
export type { Pose, Keypoint };

export interface AlignmentResult {
  isAligned: boolean;
  score: number;
  issues: AlignmentIssue[];
}

export type AlignmentIssue =
  | 'NO_PERSON_DETECTED'
  | 'LOW_CONFIDENCE'
  | 'SHOULDERS_NOT_VISIBLE'
  | 'HIPS_NOT_VISIBLE'
  | 'NOT_FACING_FORWARD'
  | 'NOT_IN_SIDE_PROFILE'
  | 'BODY_TOO_SMALL'
  | 'BODY_TOO_CLOSE';
