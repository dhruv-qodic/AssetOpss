import * as React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export type CommandProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * @description: Core command root container component
 * @param {CommandProps} props - Component properties
 * @returns {JSX.Element} Command root container
 */
const Command = React.forwardRef<HTMLDivElement, CommandProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
      className,
    )}
    {...props}
  />
));
Command.displayName = 'Command';

export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
  closeOnEscape?: boolean;
}

/**
 * @description: Modal dialog wrapper for command palette
 * @param {CommandDialogProps} props - Dialog properties
 * @returns {JSX.Element} Command dialog modal
 */
const CommandDialog: React.FC<CommandDialogProps> = ({
  open,
  onOpenChange,
  children,
  className,
  closeOnEscape = true,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} closeOnEscape={closeOnEscape}>
      <DialogContent
        role="dialog"
        aria-label="Command Palette"
        className={cn(
          'overflow-hidden p-0 shadow-2xl sm:max-w-xl max-w-[92vw] border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900',
          className,
        )}
        onClose={() => onOpenChange(false)}
      >
        <Command>{children}</Command>
      </DialogContent>
    </Dialog>
  );
};
CommandDialog.displayName = 'CommandDialog';

export interface CommandInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  value: string;
  onValueChange: (value: string) => void;
  onClear?: () => void;
}

/**
 * @description: Search input for filtering command palette options
 * @param {CommandInputProps} props - Input properties
 * @returns {JSX.Element} Command input element
 */
const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  (
    {
      className,
      value,
      onValueChange,
      onClear,
      placeholder = 'Type a command or search...',
      ...props
    },
    ref,
  ) => {
    return (
      <div
        className="flex items-center border-b border-slate-200 dark:border-slate-800 px-4 py-3"
        cmdk-input-wrapper=""
      >
        <Search className="mr-3 size-4.5 shrink-0 text-slate-400 dark:text-slate-500" />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          aria-autocomplete="list"
          className={cn(
            'flex h-8 w-full rounded-md bg-transparent text-sm font-medium outline-hidden placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          {...props}
        />
        {value.length > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search input"
            className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    );
  },
);
CommandInput.displayName = 'CommandInput';

export type CommandListProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * @description: Scrollable list container for command palette results
 * @param {CommandListProps} props - List properties
 * @returns {JSX.Element} Command list container
 */
const CommandList = React.forwardRef<HTMLDivElement, CommandListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="listbox"
      aria-label="Commands"
      className={cn(
        'max-h-[340px] overflow-y-auto overflow-x-hidden p-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800',
        className,
      )}
      {...props}
    />
  ),
);
CommandList.displayName = 'CommandList';

export type CommandEmptyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * @description: Message container displayed when no matching commands are found
 * @param {CommandEmptyProps} props - Empty container properties
 * @returns {JSX.Element} Empty results message
 */
const CommandEmpty = React.forwardRef<HTMLDivElement, CommandEmptyProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('py-8 text-center text-sm text-slate-500 dark:text-slate-400', className)}
      {...props}
    />
  ),
);
CommandEmpty.displayName = 'CommandEmpty';

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: React.ReactNode;
}

/**
 * @description: Categorized group of command items with section heading
 * @param {CommandGroupProps} props - Group properties
 * @returns {JSX.Element} Command group container
 */
const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ className, heading, children, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      className={cn('overflow-hidden p-1 text-slate-700 dark:text-slate-300', className)}
      {...props}
    >
      {heading && (
        <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {heading}
        </div>
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  ),
);
CommandGroup.displayName = 'CommandGroup';

export interface CommandItemProps extends React.HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

/**
 * @description: Interactive individual item in command palette
 * @param {CommandItemProps} props - Item properties
 * @returns {JSX.Element} Command item element
 */
const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(
  (
    {
      className,
      disabled = false,
      selected = false,
      onSelect,
      children,
      onClick,
      onMouseEnter,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        role="option"
        aria-selected={selected}
        aria-disabled={disabled}
        data-selected={selected}
        data-disabled={disabled}
        onClick={(event) => {
          if (disabled) return;
          onClick?.(event);
          onSelect?.();
        }}
        onMouseEnter={disabled ? undefined : onMouseEnter}
        className={cn(
          'relative flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium outline-hidden transition-all duration-150',
          selected && !disabled
            ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground font-semibold shadow-xs'
            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60',
          disabled &&
            'pointer-events-none opacity-45 cursor-not-allowed text-slate-400 dark:text-slate-600',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
CommandItem.displayName = 'CommandItem';

export type CommandShortcutProps = React.HTMLAttributes<HTMLSpanElement>;

/**
 * @description: Keyboard shortcut badge displayed on right of command item
 * @param {CommandShortcutProps} props - Shortcut properties
 * @returns {JSX.Element} Shortcut badge
 */
const CommandShortcut = ({ className, ...props }: CommandShortcutProps) => {
  return (
    <span
      className={cn(
        'ml-auto text-[10px] tracking-widest font-mono font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700/60',
        className,
      )}
      {...props}
    />
  );
};
CommandShortcut.displayName = 'CommandShortcut';

export type CommandSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * @description: Visual separator line dividing command groups
 * @param {CommandSeparatorProps} props - Separator properties
 * @returns {JSX.Element} Separator rule
 */
const CommandSeparator = React.forwardRef<HTMLDivElement, CommandSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('-mx-1 my-1.5 h-px bg-slate-200 dark:bg-slate-800', className)}
      {...props}
    />
  ),
);
CommandSeparator.displayName = 'CommandSeparator';

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
