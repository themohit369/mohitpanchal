import { useEffect } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { TextScale, usePortfolioState } from '../hooks/usePortfolioState';

export function AccessibilityDrawer() {
  const { a11yOpen, setA11yOpen, wcag, setWcag, resetWcag } = usePortfolioState();

  useEffect(() => {
    if (!a11yOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setA11yOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [a11yOpen, setA11yOpen]);

  if (!a11yOpen) return null;

  const scales: { value: TextScale; label: string }[] = [
    { value: 'default', label: 'Default' },
    { value: 'large', label: 'Large (112%)' },
    { value: 'xlarge', label: 'XL (125%)' },
  ];

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-drawer-title"
      onClick={() => setA11yOpen(false)}
    >
      <div
        className="animate-mp-fade flex h-full w-full max-w-md flex-col justify-between rounded-l-[12px] border-l border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-[var(--ink-primary)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="mono-label text-[var(--ink-tertiary)]">WCAG 2.1 AA / AAA</p>
              <h2 id="a11y-drawer-title" className="mt-1 font-display text-2xl font-medium tracking-[-0.02em]">
                Accessibility
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setA11yOpen(false)}
              aria-label="Close accessibility controls"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <p className="mono-label text-[var(--ink-secondary)]">Text size</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {scales.map((s) => {
                  const active = wcag.textScale === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setWcag({ textScale: s.value })}
                      aria-pressed={active}
                      className={`cursor-pointer border px-3 py-2.5 mono-label transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              <label className="flex cursor-pointer items-center justify-between gap-4 border border-[var(--border-hairline)] p-3.5 hover:border-[var(--border-strong)]">
                <div>
                  <span className="block text-[15px] font-medium">High contrast</span>
                  <span className="mono-label text-[var(--ink-secondary)]">
                    Increases text and hairline contrast
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={wcag.highContrast}
                  onChange={(e) => setWcag({ highContrast: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 border border-[var(--border-hairline)] p-3.5 hover:border-[var(--border-strong)]">
                <div>
                  <span className="block text-[15px] font-medium">Underline all links</span>
                  <span className="mono-label text-[var(--ink-secondary)]">
                    Keep permanent underlines on text links
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={wcag.underlineLinks}
                  onChange={(e) => setWcag({ underlineLinks: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 border border-[var(--border-hairline)] p-3.5 hover:border-[var(--border-strong)]">
                <div>
                  <span className="block text-[15px] font-medium">Reduce motion</span>
                  <span className="mono-label text-[var(--ink-secondary)]">
                    Disables smooth scrolling and animations
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={wcag.reducedMotion}
                  onChange={(e) => setWcag({ reducedMotion: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={resetWcag}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border-hairline)] px-4 py-2.5 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </button>
        </div>
      </div>
    </div>
  );
}
