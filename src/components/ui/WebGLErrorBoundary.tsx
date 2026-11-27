import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { t } from '../../i18n';

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  compact?: boolean;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  public state: WebGLErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by fallback UI without crashing the entire SPA
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className={`flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl bg-amber-50/90 text-center ${
            this.props.compact ? 'p-4' : 'p-8'
          }`}
        >
          <AlertTriangle className="h-8 w-8 text-amber-600" aria-hidden="true" />
          <div className="max-w-sm space-y-1">
            <p className="font-display text-sm font-bold text-zinc-900">
              {t('errors.webglTitle')}
            </p>
            <p className="text-xs text-zinc-700">{t('errors.webglDesc')}</p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="neo-btn bg-white px-3 py-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('errors.retry')}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
