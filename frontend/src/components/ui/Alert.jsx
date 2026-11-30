import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
} from 'lucide-react';
import { cn } from '../../utils/cn.js';

const VARIANTS = {
  error: {
    icon: CircleAlert,
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    iconClass: 'text-rose-500',
  },
  success: {
    icon: CircleCheck,
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconClass: 'text-emerald-500',
  },
  warning: {
    icon: TriangleAlert,
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    iconClass: 'text-amber-500',
  },
  info: {
    icon: Info,
    container: 'border-slate-200 bg-slate-50 text-slate-700',
    iconClass: 'text-slate-500',
  },
};

export default function Alert({
  variant = 'info',
  title,
  className = '',
  children,
}) {
  const config = VARIANTS[variant] ?? VARIANTS.info;
  const Icon = config.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex gap-3 rounded-xl border p-4 text-sm',
        config.container,
        className,
      )}
    >
      <Icon
        className={cn('mt-0.5 h-5 w-5 shrink-0', config.iconClass)}
        aria-hidden="true"
      />
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="[&_a]:font-semibold [&_a]:underline">{children}</div>
      </div>
    </div>
  );
}