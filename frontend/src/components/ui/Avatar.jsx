import { cn } from '../../utils/cn.js';
import { getInitials } from '../../utils/format.js';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

export default function Avatar({ name, size = 'md', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-semibold text-white',
        SIZES[size] ?? SIZES.md,
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}