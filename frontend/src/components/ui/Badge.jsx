import { cn } from '../../utils/cn.js';

const VARIANTS = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  warning: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  info: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

const DOT_COLORS = {
  success: 'bg-emerald-500',
  danger: 'bg-rose-500',
  warning: 'bg-amber-500',
  info: 'bg-indigo-500',
  neutral: 'bg-slate-400',
};

export default function Badge({
  variant = 'neutral',
  dot = false,
  className = '',
  children,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        VARIANTS[variant] ?? VARIANTS.neutral,
        className,
      )}
    >
      {dot ? (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            DOT_COLORS[variant] ?? DOT_COLORS.neutral,
          )}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}