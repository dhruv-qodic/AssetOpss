import * as React from 'react';

import { cn } from '@/lib/utils';

/**
 * @description: Container card component with customizable spacing and border radius
 * @param {React.ComponentProps<'div'> & { size?: 'default' | 'sm' }} props - Card container properties
 * @returns {JSX.Element} Rendered card wrapper
 */
function Card({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
        className,
      )}
      {...props}
    />
  );
}

/**
 * @description: Card header container providing aligned grid for title, description, and actions
 * @param {React.ComponentProps<'div'>} props - Header properties
 * @returns {JSX.Element} Rendered card header
 */
function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}

/**
 * @description: Card header heading text
 * @param {React.ComponentProps<'div'>} props - Title properties
 * @returns {JSX.Element} Rendered card title
 */
function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        'text-base leading-snug font-medium group-data-[size=sm]/card:text-sm',
        className,
      )}
      {...props}
    />
  );
}

/**
 * @description: Subtitle description text for card header
 * @param {React.ComponentProps<'div'>} props - Description properties
 * @returns {JSX.Element} Rendered card description
 */
function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * @description: Container for right-aligned card header actions and buttons
 * @param {React.ComponentProps<'div'>} props - Action container properties
 * @returns {JSX.Element} Rendered card action element
 */
function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  );
}

/**
 * @description: Main content body container for card
 * @param {React.ComponentProps<'div'>} props - Content body properties
 * @returns {JSX.Element} Rendered card content area
 */
function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="card-content" className={cn('px-(--card-spacing)', className)} {...props} />
  );
}

/**
 * @description: Footer section for card with border separator and action placement
 * @param {React.ComponentProps<'div'>} props - Footer properties
 * @returns {JSX.Element} Rendered card footer
 */
function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };
