import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component } from 'react';
import Button from './ui/Button.jsx';

/**
 * Catches unexpected rendering errors so a single broken component does not
 * leave users with a blank page.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ui] Unhandled rendering error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-slate-900">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              An unexpected error broke the page. Reload to try again, or open
              the browser console to see the details.
            </p>
            <Button
              className="mt-6 w-full"
              onClick={() => window.location.reload()}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}