import { Button } from '../../ui/Button/Button';

interface CaptureButtonProps {
  onCapture:  () => void;
  isAligned:  boolean;
  isLoading:  boolean;
}

/**
 * Thin wrapper — disabled when pose isn't aligned, delegates all styling to Button.
 * Kept as a named component so CapturePage doesn't need to know about alignment logic.
 */
export function CaptureButton({ onCapture, isAligned, isLoading }: CaptureButtonProps) {
  return (
    <Button
      variant="primary"
      size="lg"
      fullWidth
      onClick={onCapture}
      disabled={!isAligned || isLoading}
      isLoading={isLoading}
      aria-label={isAligned ? 'Capture photo' : 'Align your body first'}
    >
      {isLoading ? 'Checking…' : 'Capture'}
    </Button>
  );
}
