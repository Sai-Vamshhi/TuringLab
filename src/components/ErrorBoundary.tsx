import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
    let readable = 'An unexpected error interrupted this screen.';
    if (error.message?.startsWith('{')) {
      try {
        const parsed = JSON.parse(error.message) as {
          error?: string;
          operationType?: string;
        };
        if (parsed.error?.toLowerCase().includes('quota')) {
          readable =
            'Daily database quota reached. Your local changes remain safe and quota resets at midnight Pacific.';
        } else if (parsed.error?.toLowerCase().includes('permission')) {
          readable =
            'You do not have permission to complete this request. Please verify your signed-in account and try again.';
        } else if (parsed.operationType) {
          readable = `Unable to complete ${parsed.operationType} request right now.`;
        }
      } catch {
        // Keep friendly fallback message
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('turinglab_portal_state_v1');
    } catch {
      // Ignore storage errors
    }
    window.location.hash = '#/dashboard';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-3 text-light-error">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h1 className="font-headline text-[22px] font-semibold text-light-on-surface">
                Something went wrong
              </h1>
            </div>
            <p className="text-[14px] leading-[22px] text-light-on-surface-variant">
              {this.state.message}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-on-primary-container transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Portal</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
