import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NepalOne preview error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetStorage = () => {
    try {
      window.localStorage.removeItem('nepalone_state_v7');
      window.localStorage.removeItem('nepalone_state_v6');
      window.localStorage.removeItem('nepalone_state_v5');
      window.localStorage.removeItem('nepalone_state_v4');
    } catch {
      // Ignore storage cleanup errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FB] dark:bg-[#050E1D] text-[#071A36] dark:text-[#F1F5F9] p-6">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] p-6 space-y-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight">Unable to render preview</h1>
            <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
              NepalOne hit a runtime error while loading the screen. You can reload or reset saved local preview data to recover.
            </p>
          </div>
          <p className="text-xs font-mono text-[#DC2626] dark:text-[#F87171] bg-[#FEF2F2] dark:bg-[#2B1215] border border-[#FECACA] dark:border-[#5C1D22] rounded-lg p-3 break-words">
            {this.state.message}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Reload Preview
            </button>
            <button
              type="button"
              onClick={this.handleResetStorage}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white cursor-pointer"
            >
              Reset Local Data & Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
