import { LockKeyhole } from 'lucide-react';
import Card from '../ui/Card.jsx';

export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <div className="container-page flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <LockKeyhole className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
        </div>

        <Card className="p-6 sm:p-8">{children}</Card>

        {footer ? (
          <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
        ) : null}

        <p className="mt-6 text-center text-xs text-slate-400">
          Demo auth module — rename, extend or remove it.
        </p>
      </div>
    </div>
  );
}