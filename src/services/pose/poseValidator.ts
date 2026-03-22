import type { Pose } from '../../types/pose.types';
import type { AlignmentResult, AlignmentIssue } from '../../types/pose.types';
import {
  KP,
  ALIGNMENT,
  REQUIRED_FRONT_KEYPOINTS,
  REQUIRED_SIDE_KEYPOINTS,
} from '../../constants/pose.constants';

// ─── helpers ──────────────────────────────────────────────────────────────────

function kpScore(kps: Pose['keypoints'], idx: number): number {
  return kps[idx]?.score ?? 0;
}
function kpX(kps: Pose['keypoints'], idx: number): number {
  return kps[idx]?.x ?? 0;
}
function kpY(kps: Pose['keypoints'], idx: number): number {
  return kps[idx]?.y ?? 0;
}

// ─── Side-profile specific score ──────────────────────────────────────────────
// In a true side profile, one shoulder is occluded and scores low.
// We use the BEST visible shoulder/hip to represent the near side.
function sideScore(kps: Pose['keypoints']): number {
  const bestShoulder = Math.max(kpScore(kps, KP.LEFT_SHOULDER), kpScore(kps, KP.RIGHT_SHOULDER));
  const bestHip      = Math.max(kpScore(kps, KP.LEFT_HIP),      kpScore(kps, KP.RIGHT_HIP));
  return (bestShoulder + bestHip) / 2;
}

// ─── Main validator ───────────────────────────────────────────────────────────

export function validateAlignment(
  poses: Pose[],
  mode: 'front' | 'side',
  frameWidth: number,
  frameHeight: number,
): AlignmentResult {
  const issues: AlignmentIssue[] = [];

  // 1. No person detected
  if (poses.length === 0) {
    return { isAligned: false, score: 0, issues: ['NO_PERSON_DETECTED'] };
  }

  const pose = poses[0]!;
  const kps  = pose.keypoints;

  // 2. Overall pose confidence
  if ((pose.score ?? 0) < ALIGNMENT.MIN_POSE_SCORE) {
    return { isAligned: false, score: pose.score ?? 0, issues: ['LOW_CONFIDENCE'] };
  }

  const ls = kpScore(kps, KP.LEFT_SHOULDER);
  const rs = kpScore(kps, KP.RIGHT_SHOULDER);
  const lh = kpScore(kps, KP.LEFT_HIP);
  const rh = kpScore(kps, KP.RIGHT_HIP);

  const leftShoulderVisible  = ls >= ALIGNMENT.MIN_KEYPOINT_SCORE;
  const rightShoulderVisible = rs >= ALIGNMENT.MIN_KEYPOINT_SCORE;
  const leftHipVisible       = lh >= ALIGNMENT.MIN_KEYPOINT_SCORE;
  const rightHipVisible      = rh >= ALIGNMENT.MIN_KEYPOINT_SCORE;

  // 3. Shoulders: need at least ONE clearly visible shoulder
  //    (side profile hides the far shoulder by design)
  if (!leftShoulderVisible && !rightShoulderVisible) {
    issues.push('SHOULDERS_NOT_VISIBLE');
    return { isAligned: false, score: pose.score ?? 0, issues };
  }

  // 4. Hips: for FRONT need at least one; for SIDE the far hip is often
  //    occluded so we accept even a low-confidence detection on either side.
  const hipDetected = mode === 'front'
    ? (leftHipVisible || rightHipVisible)
    : (Math.max(lh, rh) >= ALIGNMENT.MIN_KEYPOINT_SCORE * 0.7); // relaxed for side

  if (!hipDetected) {
    issues.push('HIPS_NOT_VISIBLE');
    return { isAligned: false, score: pose.score ?? 0, issues };
  }

  // 5. Bounding box size check — use all reliably visible upper-body points
  const upperBodyIndices = [
    KP.NOSE,
    KP.LEFT_SHOULDER,  KP.RIGHT_SHOULDER,
    KP.LEFT_ELBOW,     KP.RIGHT_ELBOW,
    KP.LEFT_WRIST,     KP.RIGHT_WRIST,
    KP.LEFT_HIP,       KP.RIGHT_HIP,
  ];
  // For side mode, lower the threshold so partially occluded points still count
  const bbThreshold = mode === 'side'
    ? ALIGNMENT.MIN_KEYPOINT_SCORE * 0.7
    : ALIGNMENT.MIN_KEYPOINT_SCORE;

  const visiblePoints = upperBodyIndices.filter((i) => kpScore(kps, i) >= bbThreshold);
  if (visiblePoints.length >= 2) {
    const ys = visiblePoints.map((i) => kpY(kps, i));
    const bodyHeightRatio = (Math.max(...ys) - Math.min(...ys)) / frameHeight;

    if (bodyHeightRatio < ALIGNMENT.MIN_BODY_HEIGHT_RATIO) {
      issues.push('BODY_TOO_SMALL');
    } else if (bodyHeightRatio > ALIGNMENT.MAX_BODY_HEIGHT_RATIO) {
      issues.push('BODY_TOO_CLOSE');
    }
  }

  // 6. Hip Y position — only enforce for FRONT mode.
  //    Side profile hips are projected differently by MoveNet and often
  //    appear higher in the frame even when correctly framed.
  if (mode === 'front') {
    const hipYs: number[] = [];
    if (leftHipVisible)  hipYs.push(kpY(kps, KP.LEFT_HIP));
    if (rightHipVisible) hipYs.push(kpY(kps, KP.RIGHT_HIP));
    if (hipYs.length > 0) {
      const avgHipY    = hipYs.reduce((a, b) => a + b, 0) / hipYs.length;
      const hipYRatio  = avgHipY / frameHeight;
      if (hipYRatio < ALIGNMENT.MIN_HIP_Y_RATIO) {
        issues.push('HIPS_NOT_VISIBLE');
      }
    }
  }

  // 7. Front-specific: nose between shoulders = facing camera
  if (mode === 'front' && issues.length === 0) {
    const noseScore = kpScore(kps, KP.NOSE);
    if (noseScore >= ALIGNMENT.MIN_KEYPOINT_SCORE && leftShoulderVisible && rightShoulderVisible) {
      const shoulderMidX = (kpX(kps, KP.LEFT_SHOULDER) + kpX(kps, KP.RIGHT_SHOULDER)) / 2;
      const deviation    = Math.abs(kpX(kps, KP.NOSE) - shoulderMidX) / frameWidth;
      if (deviation > ALIGNMENT.FRONT_NOSE_TOLERANCE) {
        issues.push('NOT_FACING_FORWARD');
      }
    }
  }

  // 8. Side-specific: confirm one shoulder is occluded.
  //    We use TWO complementary signals — both must fail to reject:
  //
  //    a) Score threshold: if both shoulders score above SIDE_OCCLUDED_SHOULDER_SCORE
  //       the user is probably still facing forward.
  //    b) Score difference: if near/far shoulders have very similar scores,
  //       both are clearly visible → still frontal.
  //
  //    Only flag NOT_IN_SIDE_PROFILE if BOTH signals indicate frontal pose,
  //    making the check much more forgiving of imperfect side angles.
  if (mode === 'side' && issues.length === 0) {
    const bothAboveThreshold =
      ls > ALIGNMENT.SIDE_OCCLUDED_SHOULDER_SCORE &&
      rs > ALIGNMENT.SIDE_OCCLUDED_SHOULDER_SCORE;

    const scoreDiff = Math.abs(ls - rs);
    const similarScores = scoreDiff < ALIGNMENT.SIDE_SHOULDER_SCORE_DIFF;

    if (bothAboveThreshold && similarScores) {
      issues.push('NOT_IN_SIDE_PROFILE');
    }
  }

  // ─── Final score ─────────────────────────────────────────────────────────
  // For side mode use best-of near-side landmarks rather than averaging
  // all four required keypoints (two of which are occluded by design).
  const score = mode === 'side'
    ? sideScore(kps)
    : REQUIRED_FRONT_KEYPOINTS.reduce((sum, i) => sum + kpScore(kps, i), 0) /
      REQUIRED_FRONT_KEYPOINTS.length;

  const isAligned = issues.length === 0 && score >= ALIGNMENT.MIN_POSE_SCORE;
  return { isAligned, score, issues };
}
