import { ArrowLeft, Home } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-7xl font-black tracking-tight text-indigo-600 sm:text-8xl">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        This page does not exist
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        The URL may be mistyped, or the page may have moved. Everything else in
        the starter is still running.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonClasses({ size: 'lg' })}>
          <Home className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className={buttonClasses({ variant: 'secondary', size: 'lg' })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go back
        </button>
      </div>

      <p className="mt-8 text-xs text-slate-400">
        Unknown routes are caught by React Router and rendered by this page.
      </p>
    </div>
  );
}