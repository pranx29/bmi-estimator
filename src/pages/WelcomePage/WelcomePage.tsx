import { useState, useRef, useEffect } from 'react';
import { useCaptureStore } from '../../store/useCaptureStore';
import { useProviderStore } from '../../store/useProviderStore';
import { Button } from '../../components/ui/Button/Button';
import type { ApiProvider } from '../../constants/api.constants';

function SettingsDropdown({ onClose }: { onClose: () => void }) {
  const { provider, setProvider } = useProviderStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute top-12 right-0 w-52 bg-white border border-stone-mid rounded-2xl shadow-lg z-50 p-2"
      role="dialog"
      aria-label="Settings"
    >
      <p className="font-sans text-charcoal-muted text-xs uppercase tracking-widest px-3 pt-2 pb-2">
        API Provider
      </p>
      {(['anthropic', 'openrouter'] as ApiProvider[]).map((p) => (
        <button
          key={p}
          onClick={() => { setProvider(p); onClose(); }}
          className={[
            'w-full text-left px-3 py-3 rounded-xl font-sans text-sm font-medium transition-all flex items-center justify-between',
            provider === p
              ? 'bg-linen text-charcoal'
              : 'text-charcoal-muted hover:bg-linen hover:text-charcoal',
          ].join(' ')}
          aria-pressed={provider === p}
        >
          {p === 'anthropic' ? 'Anthropic' : 'OpenRouter'}
          {provider === p && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7l3.5 3.5L12 3" stroke="#6B8F71" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}

function SettingsButton({ onClick, ready }: { onClick: () => void; ready: boolean }) {
  return (
    <button
      onClick={onClick}
      className="relative w-10 h-10 rounded-xl flex items-center justify-center border border-stone-mid text-charcoal-muted hover:bg-stone hover:text-charcoal transition-all"
      aria-label="Settings"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
      <span className={[
        'absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2 border-linen',
        ready ? 'bg-sage' : 'bg-clay',
      ].join(' ')} />
    </button>
  );
}

export function WelcomePage() {
  const setStep    = useCaptureStore((s) => s.setStep);
  const { hasKey } = useProviderStore();
  const [open, setOpen] = useState(false);
  const ready = hasKey();

  return (
    <div className="min-h-svh bg-linen flex flex-col">
      {/* Settings button — top right only */}
      <div className="flex justify-end px-6 pt-6">
        <div className="relative">
          <SettingsButton onClick={() => setOpen((v) => !v)} ready={ready} />
          {open && <SettingsDropdown onClose={() => setOpen(false)} />}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col justify-center px-6 pb-8 max-w-sm mx-auto w-full">
        <div className="flex flex-col gap-10">

          {/* Headline */}
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-5xl leading-tight text-charcoal">
              Know your<br/>body.
            </h1>
            <p className="font-sans text-charcoal-muted text-base leading-relaxed">
              Two quick photos give you a body-mass index estimate.
            </p>
          </div>

          {/* Steps */}
          <div className="flex flex-col gap-4">
            {[
              { n: '1', label: 'Face the camera', sub: 'Shoulders and hips in frame' },
              { n: '2', label: 'Show your side',  sub: 'Turn 90° to the camera' },
              { n: '3', label: 'See your result', sub: 'Your BMI with a health note' },
            ].map(({ n, label, sub }) => (
              <div key={n} className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-full bg-stone flex items-center justify-center font-sans text-sm font-medium text-charcoal-muted shrink-0 mt-0.5">
                  {n}
                </span>
                <div>
                  <p className="font-sans text-base font-medium text-charcoal">{label}</p>
                  <p className="font-sans text-sm text-charcoal-muted mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3">
            <Button variant="primary" size="lg" fullWidth onClick={() => setStep('front')} disabled={!ready}>
              Begin
            </Button>
            {!ready && (
              <p className="font-sans text-sm text-clay text-center flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-clay inline-block shrink-0" />
                Open settings to configure your API key
              </p>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
