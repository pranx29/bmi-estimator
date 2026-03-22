import { useCaptureStore } from './store/useCaptureStore';
import { WelcomePage } from './pages/WelcomePage/WelcomePage';
import { CapturePage } from './pages/CapturePage/CapturePage';
import { ResultsPage } from './pages/ResultsPage/ResultsPage';

export function App() {
  const step = useCaptureStore((s) => s.step);

  if (step === 'welcome') return <WelcomePage />;
  if (step === 'front' || step === 'side') return <CapturePage />;
  if (step === 'processing' || step === 'result') return <ResultsPage />;

  // Fallback — should never reach here
  return <WelcomePage />;
}
