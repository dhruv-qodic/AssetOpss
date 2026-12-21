import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * @description: Responsive table container wrapper with horizontal overflow support
 * @param {React.HTMLAttributes<HTMLTableElement>} props - Table properties
 * @returns {JSX.Element} Responsive table element
 */
const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn('w-full caption-bottom text-sm text-left', className)}
        {...props}
      />
    </div>
  ),
);
Table.displayName = 'Table';

/**
 * @description: Sticky table header section with subtle bottom blur border
 * @param {React.HTMLAttributes<HTMLTableSectionElement>} props - Header section properties
 * @returns {JSX.Element} Table header thead element
 */
const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      'sticky top-0 z-10 [&_tr]:border-b bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-xs shadow-[0_1px_0_0_rgba(0,0,0,0.05)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.05)]',
      className,
    )}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

/**
 * @description: Table body container holding data rows
 * @param {React.HTMLAttributes<HTMLTableSectionElement>} props - Body properties
 * @returns {JSX.Element} Table tbody element
 */
const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn(
      '[&_tr:last-child]:border-0 divide-y divide-slate-100 dark:divide-slate-800/60',
      className,
    )}
    {...props}
  />
));
TableBody.displayName = 'TableBody';

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
    {...props}
  />
));
TableFooter.displayName = 'TableFooter';

const STICKY_ACTION_HEADER_CLASS =
  'sticky right-0 z-20 bg-slate-50 dark:bg-slate-900 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)] dark:shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.3)]';

const STICKY_ACTION_CELL_CLASS =
  'sticky right-0 z-10 has-[[aria-expanded="true"]]:z-40 focus-within:z-40 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 transition-colors shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)] dark:shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.3)]';

/**
 * @description: Interactive table row with hover highlights and border dividers
 * @param {React.HTMLAttributes<HTMLTableRowElement>} props - Row properties
 * @returns {JSX.Element} Table row tr element
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        'group border-b border-slate-100 dark:border-slate-800/80 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40 data-[state=selected]:bg-muted',
        className,
      )}
      {...props}
    />
  ),
);
TableRow.displayName = 'TableRow';

/**
 * @description: Table column header cell with typography and alignment defaults
 * @param {React.ThHTMLAttributes<HTMLTableCellElement>} props - Header cell properties
 * @returns {JSX.Element} Table th cell
 */
const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'h-11 px-4 text-left align-middle font-semibold text-xs text-slate-600 dark:text-slate-400 [&:has([role=checkbox])]:pr-0',
      className,
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

/**
 * @description: Standard table body cell with responsive sizing
 * @param {React.TdHTMLAttributes<HTMLTableCellElement>} props - Body cell properties
 * @returns {JSX.Element} Table td cell
 */
const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      'px-4 py-3.5 align-middle text-xs sm:text-sm text-slate-800 dark:text-slate-200 [&:has([role=checkbox])]:pr-0',
      className,
    )}
    {...props}
  />
));
TableCell.displayName = 'TableCell';

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn('mt-4 text-xs text-muted-foreground', className)} {...props} />
));
TableCaption.displayName = 'TableCaption';

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  STICKY_ACTION_HEADER_CLASS,
  STICKY_ACTION_CELL_CLASS,
};
