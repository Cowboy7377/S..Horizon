import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = 'Something went wrong while loading community data.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error?.includes('Missing or insufficient permissions')) {
        readable = 'Your session does not have permission for that action. Verify your email or sign in again.';
      } else if (parsed.error?.includes('Quota exceeded')) {
        readable = 'Daily Firestore quota has been reached. Quota resets at midnight Pacific.';
      }
    } catch {
      // Keep friendly generic message
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-16 max-w-lg rounded-2xl border border-red-500/35 bg-[#0c0809] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/35 bg-red-950/50 text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            Community hiccup
          </h2>
          <p className="mt-2 text-sm text-zinc-300">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-950/80 px-4 py-2 text-sm font-medium text-red-100 hover:bg-red-900/80"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try again</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
