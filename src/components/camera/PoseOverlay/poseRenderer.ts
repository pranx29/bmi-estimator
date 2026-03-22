import type { Pose } from '../../../types/pose.types';
import type { AlignmentResult, AlignmentIssue } from '../../../types/pose.types';
import { SKELETON_EDGES, POSE_COLORS, KP } from '../../../constants/pose.constants';

export function issueToHint(issue: AlignmentIssue): string {
  switch (issue) {
    case 'NO_PERSON_DETECTED':    return 'Stand in front of the camera';
    case 'LOW_CONFIDENCE':        return 'Improve lighting';
    case 'SHOULDERS_NOT_VISIBLE': return 'Step back — show your shoulders';
    case 'HIPS_NOT_VISIBLE':      return 'Lower the frame to show your hips';
    case 'NOT_FACING_FORWARD':    return 'Face the camera directly';
    case 'NOT_IN_SIDE_PROFILE':   return 'Turn 90° to show your side';
    case 'BODY_TOO_SMALL':        return 'Step closer';
    case 'BODY_TOO_CLOSE':        return 'Step back a little';
  }
}

export function drawPoseOnCanvas(canvas: HTMLCanvasElement, poses: Pose[], alignment: AlignmentResult): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const parent = canvas.parentElement;
  if (parent) { canvas.width = parent.clientWidth; canvas.height = parent.clientHeight; }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (poses.length === 0) {
    // Faint crosshair
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const cx = canvas.width / 2, cy = canvas.height / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 32); ctx.lineTo(cx, cy + 32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 32, cy); ctx.lineTo(cx + 32, cy); ctx.stroke();
    ctx.restore();
    return;
  }

  const pose = poses[0]!;
  const kps  = pose.keypoints;
  const video = canvas.previousElementSibling as HTMLVideoElement | null;
  const videoW = video?.videoWidth  || canvas.width;
  const videoH = video?.videoHeight || canvas.height;
  const sx = canvas.width  / videoW;
  const sy = canvas.height / videoH;

  // Warm palette: sage green when aligned, warm stone when not
  const color = alignment.isAligned ? 'rgba(107,143,113,0.90)' : 'rgba(200,191,176,0.75)';

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  for (const [a, b] of SKELETON_EDGES) {
    const kpA = kps[a], kpB = kps[b];
    if (!kpA || !kpB || (kpA.score ?? 0) < 0.3 || (kpB.score ?? 0) < 0.3) continue;
    ctx.beginPath();
    ctx.moveTo(kpA.x * sx, kpA.y * sy);
    ctx.lineTo(kpB.x * sx, kpB.y * sy);
    ctx.stroke();
  }

  for (let i = 0; i <= 12; i++) {
    const kp = kps[i];
    if (!kp || (kp.score ?? 0) < 0.3) continue;
    const isHip = i === KP.LEFT_HIP || i === KP.RIGHT_HIP;
    const r = isHip ? POSE_COLORS.HIP_MARKER_RADIUS : POSE_COLORS.KEYPOINT_RADIUS;
    ctx.beginPath();
    ctx.arc(kp.x * sx, kp.y * sy, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,244,240,0.85)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
  }

  // Hint badge — bottom-left, warm and quiet
  if (alignment.issues.length > 0) {
    const hint = issueToHint(alignment.issues[0]!);
    const fontSize = 12;
    ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;
    const tw = ctx.measureText(hint).width;
    const px = 10, py = 6;
    const bw = tw + px * 2, bh = fontSize + py * 2;
    const bx = 10, by = canvas.height - bh - 10;

    ctx.fillStyle = 'rgba(28,28,28,0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 6);
    ctx.fill();

    ctx.fillStyle = 'rgba(247,244,240,0.92)';
    ctx.fillText(hint, bx + px, by + py + fontSize - 1);
  }
}
