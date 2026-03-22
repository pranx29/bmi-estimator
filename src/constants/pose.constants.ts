export const MOVENET_MODEL_CONFIG = {
  modelType: 'SinglePose.Lightning',
  enableSmoothing: true,
  minPoseScore: 0.25,
} as const;

export const KP = {
  NOSE:           0,
  LEFT_EYE:       1, RIGHT_EYE:       2,
  LEFT_EAR:       3, RIGHT_EAR:       4,
  LEFT_SHOULDER:  5, RIGHT_SHOULDER:  6,
  LEFT_ELBOW:     7, RIGHT_ELBOW:     8,
  LEFT_WRIST:     9, RIGHT_WRIST:     10,
  LEFT_HIP:       11, RIGHT_HIP:      12,
  // KP 13–16 (knees, ankles) intentionally unused
} as const;

export const SKELETON_EDGES: [number, number][] = [
  [KP.LEFT_SHOULDER,  KP.RIGHT_SHOULDER],
  [KP.LEFT_SHOULDER,  KP.LEFT_ELBOW],
  [KP.LEFT_ELBOW,     KP.LEFT_WRIST],
  [KP.RIGHT_SHOULDER, KP.RIGHT_ELBOW],
  [KP.RIGHT_ELBOW,    KP.RIGHT_WRIST],
  [KP.LEFT_SHOULDER,  KP.LEFT_HIP],
  [KP.RIGHT_SHOULDER, KP.RIGHT_HIP],
  [KP.LEFT_HIP,       KP.RIGHT_HIP],
];

export const REQUIRED_FRONT_KEYPOINTS = [
  KP.LEFT_SHOULDER, KP.RIGHT_SHOULDER,
  KP.LEFT_HIP,      KP.RIGHT_HIP,
  KP.NOSE,
] as const;

// Side profile: only score the near-side landmarks — the far side is occluded
// by definition so we can't require both to be high-confidence.
// We take whichever shoulder/hip scores higher to represent the near side.
export const REQUIRED_SIDE_KEYPOINTS = [
  KP.LEFT_SHOULDER,
  KP.RIGHT_SHOULDER,
  KP.LEFT_HIP,
  KP.RIGHT_HIP,
] as const;

export const ALIGNMENT = {
  MIN_KEYPOINT_SCORE:           0.35,   // slightly relaxed — side profile occludes far-side kps
  MIN_POSE_SCORE:               0.25,   // relaxed for side profile where overall score is lower

  MIN_BODY_HEIGHT_RATIO:        0.30,   // relaxed slightly — side profile can appear shorter
  MAX_BODY_HEIGHT_RATIO:        0.92,

  // Hip Y ratio only enforced for FRONT mode — side profile hips sit higher in model estimates
  MIN_HIP_Y_RATIO:              0.38,

  FRONT_NOSE_TOLERANCE:         0.15,

  // Side profile detection — the far shoulder will be occluded.
  // We check that the two shoulders have meaningfully DIFFERENT scores,
  // which indicates one is hidden (true side) vs both visible (still frontal).
  // "Both clearly visible" = both score above this → still facing forward.
  // Lowered from 0.35 to 0.55 so we only reject when BOTH shoulders are
  // confidently detected (i.e. user is still face-on).
  SIDE_OCCLUDED_SHOULDER_SCORE: 0.55,

  // Minimum score difference between near/far shoulder to confirm side profile.
  // If both shoulders score similarly high, user is still facing forward.
  SIDE_SHOULDER_SCORE_DIFF:     0.15,
} as const;

export const POSE_COLORS = {
  ALIGNED:           'rgba(0, 255, 200, 0.85)',
  MISALIGNED:        'rgba(255, 77, 109, 0.85)',
  KEYPOINT_FILL:     'rgba(255, 255, 255, 0.92)',
  EDGE_WIDTH:        2.5,
  KEYPOINT_RADIUS:   5,
  HIP_MARKER_RADIUS: 8,
} as const;
