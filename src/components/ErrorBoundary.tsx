import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7FAF4] dark:bg-[#050806] text-[#14291E] dark:text-white p-6">
          <div className="max-w-md w-full rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] p-8 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-[#E85B02] mx-auto" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[#4D6A59] dark:text-[#96AAA0] leading-relaxed">
              The application encountered an unexpected error. Reload to restore the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
