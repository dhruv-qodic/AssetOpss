import * as React from 'react';
import { cn } from '@/lib/utils';

export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

/**
 * @description: Accessible form error message component adhering to shadcn/ui conventions.
 * @param {FormMessageProps} props - Component properties for error message
 * @returns {JSX.Element | null} Form error paragraph or null
 */
export const FormMessage = React.forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ className, children, id, ...props }, ref) => {
    if (!children) return null;
    return (
      <p
        ref={ref}
        id={id}
        role="alert"
        aria-live="polite"
        className={cn('text-[11px] font-medium text-red-500 dark:text-red-400', className)}
        {...props}
      >
        {children}
      </p>
    );
  },
);

FormMessage.displayName = 'FormMessage';
