'use client';

import { Component, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
  message: string;
}

// Section-level error boundary: the survey masthead and static content always
// render; only the live core swaps to a recoverable diagnostic if a render
// throws, never a full-page crash.
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: String((error as { message?: string })?.message ?? error ?? 'render error') };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-sm border border-rust/40 bg-rust/5 px-6 py-10 text-center">
          <h3 className="font-display text-lg font-700 text-rust">The core view stalled</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Something in the survey panel failed to draw. The chain record is unaffected. Reload the panel to
            try again.
          </p>
          <p className="mt-2 font-mono text-[11px] text-faint">{this.state.message.slice(0, 140)}</p>
          <button
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="focus-ring mt-5 inline-flex items-center gap-2 rounded-xs border bg-paper px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-clay hairline"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reload panel
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
