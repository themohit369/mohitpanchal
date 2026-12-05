import { useEffect, useRef } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { AccessibilityState, TextScaleMode } from '../hooks/usePreferences';

interface AccessibilityDrawerProps {
  open: boolean;
  onClose: () => void;
  prefs: AccessibilityState;
  updatePref: <K extends keyof AccessibilityState>(
    key: K,
    value: AccessibilityState[K],
    label: string
  ) => void;
  resetPrefs: () => void;
  announcement: string;
}

const TEXT_SCALES: Array<{
  value: TextScaleMode;
  shortLabel: string;
  pct: string;
  fullLabel: string;
  sampleClass: string;
}> = [
  {
    value: 'normal',
    shortLabel: 'Default',
    pct: '100%',
    fullLabel: 'Default (100%)',
    sampleClass: 'text-[12px]',
  },
  {
    value: 'large',
    shortLabel: 'Large',
    pct: '112%',
    fullLabel: 'Large (112%)',
    sampleClass: 'text-[14px]',
  },
  {
    value: 'xlarge',
    shortLabel: 'XL',
    pct: '125%',
    fullLabel: 'Extra large (125%)',
    sampleClass: 'text-[16px]',
  },
];

function PillSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex items-center w-11 h-6 rounded-full p-0.5 shrink-0 transition-colors duration-200 ${
        checked
          ? 'bg-[var(--accent)] border border-[var(--accent)]'
          : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--ink-tertiary)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`block w-[18px] h-[18px] rounded-full transition-transform duration-200 ease-out ${
          checked
            ? 'translate-x-[20px] bg-[var(--accent-fg)]'
            : 'translate-x-0 bg-[var(--ink-primary)]'
        }`}
      />
    </button>
  );
}

export function AccessibilityDrawer({
  open,
  onClose,
  prefs,
  updatePref,
  resetPrefs,
  announcement,
}: AccessibilityDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activeScaleMeta =
    TEXT_SCALES.find((item) => item.value === prefs.textScale) ?? TEXT_SCALES[0];

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-[96] bg-black/35 backdrop-blur-[3px] flex justify-end sm:items-start sm:p-4 animate-mp-fade"
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="wcag-drawer-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[400px] h-full sm:h-auto sm:max-h-[calc(100vh-2rem)] sm:rounded-[24px] bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-l sm:border border-[var(--glass-border)] shadow-[var(--glass-shadow)] flex flex-col justify-between p-6 overflow-y-auto animate-mp-drawer"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
                <div>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--ink-tertiary)]">
                    WCAG 2.1 AA / AAA
                  </p>
                  <h2
                    id="wcag-drawer-title"
                    className="font-display text-[20px] font-medium tracking-[-0.03em] mt-1 text-[var(--ink-primary)]"
                  >
                    Accessibility controls
                  </h2>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close accessibility controls"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              {/* Text Scale — Segmented Pill Control */}
              <div className="pt-5 pb-6 border-b border-[var(--border-hairline)]">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <p className="text-[14px] font-medium text-[var(--ink-primary)]">Text size</p>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                    {activeScaleMeta.pct}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--ink-secondary)] mb-4">
                  Scale typography smoothly across every page.
                </p>

                <div
                  className="flex items-center p-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] gap-1"
                  role="group"
                  aria-label="Text size"
                >
                  {TEXT_SCALES.map((item) => {
                    const active = prefs.textScale === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() =>
                          updatePref('textScale', item.value, `Text size set to ${item.fullLabel}`)
                        }
                        aria-pressed={active}
                        aria-label={`Text size ${item.fullLabel}`}
                        className={`flex-1 py-2 px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span className={`font-semibold leading-none ${item.sampleClass}`} aria-hidden="true">
                          Aa
                        </span>
                        <span>{item.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggle Controls */}
              <div className="mt-5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60 divide-y divide-[var(--border-hairline)]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                      High contrast
                    </p>
                    <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-snug">
                      Boost contrast to WCAG AAA levels with sharper borders.
                    </p>
                  </div>
                  <PillSwitch
                    checked={prefs.highContrast}
                    label="High contrast"
                    onToggle={() =>
                      updatePref(
                        'highContrast',
                        !prefs.highContrast,
                        !prefs.highContrast ? 'High contrast enabled' : 'High contrast disabled'
                      )
                    }
                  />
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                      Underline links
                    </p>
                    <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-snug">
                      Show persistent underlines on every navigable link.
                    </p>
                  </div>
                  <PillSwitch
                    checked={prefs.underlineLinks}
                    label="Underline links"
                    onToggle={() =>
                      updatePref(
                        'underlineLinks',
                        !prefs.underlineLinks,
                        !prefs.underlineLinks
                          ? 'Link underlines enabled'
                          : 'Link underlines disabled'
                      )
                    }
                  />
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                      Reduce motion
                    </p>
                    <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-snug">
                      Pause marquees, smooth scroll, and page reveal animations.
                    </p>
                  </div>
                  <PillSwitch
                    checked={prefs.reducedMotion}
                    label="Reduce motion"
                    onToggle={() =>
                      updatePref(
                        'reducedMotion',
                        !prefs.reducedMotion,
                        !prefs.reducedMotion
                          ? 'Reduced motion enabled'
                          : 'Reduced motion disabled'
                      )
                    }
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-5 mt-6 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                Tab · Esc · G
              </span>
              <button
                type="button"
                onClick={resetPrefs}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset defaults</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
