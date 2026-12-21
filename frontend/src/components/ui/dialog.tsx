import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFocusTrap } from '@/hooks/useFocusTrap';

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
  closeOnEscape?: boolean;
}

const DialogContext = React.createContext<DialogContextValue | null>(null);

/**
 * @description: Hook to access the parent Dialog context state and identifiers
 * @returns {DialogContextValue | null} Dialog context value
 */
export function useDialogContext() {
  return React.useContext(DialogContext);
}

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  closeOnEscape?: boolean;
}

/**
 * @description: Accessible modal dialog wrapper rendering backdrop portal and focus trap
 * @param {DialogProps} props - Dialog properties
 * @returns {JSX.Element | null} Modal dialog portal or null
 */
const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children, closeOnEscape = true }) => {
  const generatedId = React.useId();
  const titleId = `dialog-title-${generatedId}`;
  const descriptionId = `dialog-desc-${generatedId}`;

  if (!open) return null;

  // Use a portal so the overlay renders at document.body level,
  // escaping any sticky/transform/filter ancestors that would otherwise
  // trap `position: fixed` children inside their stacking context.
  return ReactDOM.createPortal(
    <DialogContext.Provider
      value={{
        open,
        onOpenChange,
        titleId,
        descriptionId,
        closeOnEscape,
      }}
    >
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
        />
        {children}
      </div>
    </DialogContext.Provider>,
    document.body,
  );
};

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  onClose?: () => void;
  closeOnEscape?: boolean;
  role?: 'dialog' | 'alertdialog';
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

/**
 * @description: Modal dialog content container with focus trapping and close button
 * @param {DialogContentProps} props - Dialog content properties
 * @returns {JSX.Element} Dialog content container
 */
const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      children,
      onClose,
      closeOnEscape,
      role = 'dialog',
      initialFocusRef,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-label': ariaLabel,
      ...props
    },
    forwardedRef,
  ) => {
    const context = useDialogContext();
    const effectiveCloseOnEscape =
      closeOnEscape !== undefined ? closeOnEscape : (context?.closeOnEscape ?? true);

    const { containerRef, handleKeyDown } = useFocusTrap({
      isActive: context?.open ?? true,
      onEscape: onClose || (() => context?.onOpenChange(false)),
      closeOnEscape: effectiveCloseOnEscape,
      restoreFocus: true,
      initialFocusRef,
      preventScroll: true,
    });

    const combinedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [containerRef, forwardedRef],
    );

    const effectiveTitleId = ariaLabelledBy || (ariaLabel ? undefined : context?.titleId);
    const effectiveDescId = ariaDescribedBy || context?.descriptionId;

    return (
      <div
        ref={combinedRef}
        role={role}
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={effectiveTitleId}
        aria-describedby={effectiveDescId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={cn(
          'relative z-50 w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 transition-all animate-in zoom-in-95 duration-200 focus:outline-hidden',
          className,
        )}
        {...props}
      >
        {children}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <X className="size-4.5" />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    );
  },
);
DialogContent.displayName = 'DialogContent';

/**
 * @description: Dialog header section containing title and description
 * @param {React.HTMLAttributes<HTMLDivElement>} props - Header properties
 * @returns {JSX.Element} Dialog header
 */
const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1.5 text-left mb-4', className)} {...props} />
);
DialogHeader.displayName = 'DialogHeader';

/**
 * @description: Dialog footer section containing action buttons
 * @param {React.HTMLAttributes<HTMLDivElement>} props - Footer properties
 * @returns {JSX.Element} Dialog footer
 */
const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2.5 mt-6 gap-2 sm:gap-0',
      className,
    )}
    {...props}
  />
);
DialogFooter.displayName = 'DialogFooter';

/**
 * @description: Accessible title heading for dialog
 * @param {React.HTMLAttributes<HTMLHeadingElement>} props - Title properties
 * @returns {JSX.Element} Dialog title heading
 */
const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, id, ...props }, ref) => {
    const context = useDialogContext();
    const effectiveId = id || context?.titleId;

    return (
      <h3
        ref={ref}
        id={effectiveId}
        className={cn(
          'text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100',
          className,
        )}
        {...props}
      />
    );
  },
);
DialogTitle.displayName = 'DialogTitle';

/**
 * @description: Accessible subtitle description for dialog
 * @param {React.HTMLAttributes<HTMLParagraphElement>} props - Description properties
 * @returns {JSX.Element} Dialog description text
 */
const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, id, ...props }, ref) => {
  const context = useDialogContext();
  const effectiveId = id || context?.descriptionId;

  return (
    <p
      ref={ref}
      id={effectiveId}
      className={cn('text-xs text-slate-500 dark:text-slate-400', className)}
      {...props}
    />
  );
});
DialogDescription.displayName = 'DialogDescription';

export { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };
