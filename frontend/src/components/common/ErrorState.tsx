import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ERROR_STATE_CONSTANTS } from '@/components/common/constants/ErrorState.constants';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * @description: Displays an error state placeholder with message and retry trigger
 * @param {ErrorStateProps} props - ErrorStateProps containing title, message, onRetry, and className
 * @returns {React.ReactElement} React error state UI element
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  title = ERROR_STATE_CONSTANTS.DEFAULT_TITLE,
  message = ERROR_STATE_CONSTANTS.DEFAULT_MESSAGE,
  onRetry,
  className,
}) => {
  return (
    <div role="alert" className={cn(ERROR_STATE_CONSTANTS.STYLES.CONTAINER, className)}>
      <div className={ERROR_STATE_CONSTANTS.STYLES.ICON_CONTAINER}>
        <AlertCircle className="size-7" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
        {title}
      </h3>

      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <div className="mt-5">
          <Button
            type="button"
            onClick={onRetry}
            variant="outline"
            className="h-9 px-4 text-xs font-medium border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-[0.98]"
          >
            <RefreshCw className="size-3.5" />
            <span>{ERROR_STATE_CONSTANTS.RETRY_LABEL}</span>
          </Button>
        </div>
      )}
    </div>
  );
};

export default ErrorState;
