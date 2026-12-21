import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * @description: Semantic form field label component with accessible peer styling
 * @param {React.ComponentProps<'label'>} props - Native label element properties
 * @returns {JSX.Element} Form field label
 */
function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      data-slot="label"
      className={cn(
        'text-sm font-medium leading-none select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export { Label };
