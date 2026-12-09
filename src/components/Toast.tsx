import { Check } from 'lucide-react';
import { usePortfolioState } from '../hooks/usePortfolioState';

export function Toast() {
  const { toastMessage } = usePortfolioState();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-mp-fade fixed bottom-6 left-1/2 z-[110] -translate-x-1/2"
    >
      <div className="chamfer-btn inline-flex items-center gap-2 bg-[var(--accent)] px-4 py-2.5 mono-label text-[var(--accent-fg)] shadow-lg">
        <Check className="h-3.5 w-3.5" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
