import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page flex flex-col gap-3 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>Built for hackathons — fork it, break it, ship it.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/" className="transition-colors hover:text-slate-900">
            Home
          </Link>
          <Link
            to="/dashboard"
            className="transition-colors hover:text-slate-900"
          >
            Dashboard
          </Link>
          <span className="hidden h-4 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <span>MIT License</span>
        </div>
      </div>
    </footer>
  );
}