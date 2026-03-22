interface PoseOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export function PoseOverlay({ canvasRef }: PoseOverlayProps) {
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
