import Spinner from './ui/Spinner.jsx';

export default function FullPageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-slate-500">
      <Spinner size="lg" label={label} />
      <p>{label}</p>
    </div>
  );
}