import { cn } from '@/lib/utils';

/**
 * @description: Animated pulse placeholder box rendered while content is loading
 * @param {React.ComponentProps<'div'>} props - Skeleton div attributes
 * @returns {JSX.Element} Pulse skeleton placeholder
 */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-md bg-muted', className)}
      {...props}
    />
  );
}

export { Skeleton };
