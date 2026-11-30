import { LoaderCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-8 w-8',
};

export default function Spinner({
  size = 'md',
  className = '',
  label = 'Loading',
}) {
  return (
    <LoaderCircle
      role="status"
      aria-label={label}
      className={cn('animate-spin', SIZES[size] ?? SIZES.md, className)}
    />
  );
}