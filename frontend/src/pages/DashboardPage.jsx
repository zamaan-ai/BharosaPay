import {
  ArrowRight,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/ui/Alert.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import useFetch from '../hooks/useFetch.js';
import { fetchProtectedExample } from '../services/example.service.js';
import { formatDate } from '../utils/format.js';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data, error, isLoading, refetch } = useFetch(fetchProtectedExample);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logout();
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {user.name.split(' ')[0]}.
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This page is protected on the client and the API checks your JWT on
            every request.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <Spinner size="sm" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          Log out
        </Button>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-center gap-3">
            <Avatar name={user.name} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {user.name}
              </h2>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium capitalize text-slate-900">
                {user.role}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">User ID</dt>
              <dd className="max-w-[10rem] truncate font-mono text-xs text-slate-600">
                {user.id}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Joined</dt>
              <dd className="font-medium text-slate-900">
                {formatDate(user.createdAt)}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Protected API call
                </h2>
                <p className="text-xs text-slate-500">
                  GET /api/v1/example/protected
                </p>
              </div>
            </div>
            {isLoading ? (
              <Badge variant="neutral">Loading</Badge>
            ) : error ? (
              <Badge variant="danger" dot>
                Failed
              </Badge>
            ) : (
              <Badge variant="success" dot>
                200 OK
              </Badge>
            )}
          </div>

          <div className="mt-5">
            {isLoading ? (
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-6 text-sm text-slate-500">
                <Spinner size="sm" />
                Calling the protected endpoint...
              </div>
            ) : error ? (
              <Alert variant="error" title="The protected request failed">
                {error.message}
              </Alert>
            ) : (
              <div>
                <p className="text-sm text-slate-600">{data.message}</p>
                <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={refetch}
              disabled={isLoading}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Call again
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-semibold text-slate-900">
              How this session works
            </h2>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Token</dt>
              <dd className="font-medium text-slate-900">JWT</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Storage</dt>
              <dd className="font-medium text-slate-900">httpOnly cookie</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Lifetime</dt>
              <dd className="font-medium text-slate-900">7 days</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Passwords</dt>
              <dd className="font-medium text-slate-900">bcrypt hashed</dd>
            </div>
          </dl>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            The JavaScript bundle never touches the token. The browser sends the
            cookie automatically because Axios is configured with{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5">
              withCredentials: true
            </code>
            .
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-semibold text-slate-900">
              Make it yours
            </h2>
          </div>

          <ul className="mt-5 space-y-3 text-sm text-slate-600">
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              Add a model in <code className="text-xs">backend/src/models</code>{' '}
              and expose it through a new route.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              Create pages in <code className="text-xs">frontend/src/pages</code>{' '}
              and register them in{' '}
              <code className="text-xs">routes/AppRoutes.jsx</code>.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              Reuse the UI kit in{' '}
              <code className="text-xs">components/ui</code> to stay consistent.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              Do not need auth? Remove the auth routes, pages and Provider — the
              rest of the app keeps working.
            </li>
          </ul>

          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
          >
            Back to the starter homepage
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
      </div>
    </div>
  );
}