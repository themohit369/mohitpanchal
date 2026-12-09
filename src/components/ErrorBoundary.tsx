import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          friendly = `${parsed.error}${parsed.path ? ` (${parsed.operationType} on ${parsed.path})` : ''}`;
        }
      } catch {
        // non-JSON error
      }

      return (
        <div className="site-shell py-20">
          <div className="mx-auto max-w-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8">
            <p className="mono-label text-[var(--redline)]">Runtime Error</p>
            <h1 className="mt-2 font-display text-2xl font-medium text-[var(--ink-primary)]">
              Something went wrong
            </h1>
            <p className="mt-3 text-[14.5px] leading-[1.55] text-[var(--ink-secondary)] break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-4 py-2.5 mono-label text-[var(--accent-fg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload portfolio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
