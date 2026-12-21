import React from 'react';
import { useTranslation } from 'react-i18next';
import { PackageSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { EMPTY_STATE_CONSTANTS } from '@/components/common/constants/EmptyState.constants';

interface EmptyStateProps {
  icon?: React.ElementType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

/**
 * @description: Displays a placeholder card when no table rows, search results, or data records are found
 * @param {EmptyStateProps} props - EmptyStateProps containing icon, title, description, and primary/secondary action buttons
 * @returns {React.ReactElement} React empty state UI component
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = PackageSearch,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
}) => {
  const { t: translateCommon } = useTranslation(EMPTY_STATE_CONSTANTS.TRANSLATION_KEYS.NAMESPACE);
  const displayTitle =
    title ||
    translateCommon(EMPTY_STATE_CONSTANTS.TRANSLATION_KEYS.NO_DATA, {
      defaultValue: EMPTY_STATE_CONSTANTS.DEFAULT_LABELS.NO_DATA,
    });
  return (
    <div className={cn(EMPTY_STATE_CONSTANTS.STYLES.CONTAINER, className)}>
      <div className={EMPTY_STATE_CONSTANTS.STYLES.ICON_CONTAINER}>
        <Icon className="size-7" />
      </div>

      <h3 className={EMPTY_STATE_CONSTANTS.STYLES.TITLE}>{displayTitle}</h3>

      {description && <p className={EMPTY_STATE_CONSTANTS.STYLES.DESCRIPTION}>{description}</p>}

      {(actionLabel || secondaryActionLabel) && (
        <div className="flex items-center gap-2.5 mt-5">
          {secondaryActionLabel && onSecondaryAction && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onSecondaryAction()}
              className="h-9 px-3.5 text-xs font-medium border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shadow-2xs"
            >
              {secondaryActionLabel}
            </Button>
          )}

          {actionLabel && onAction && (
            <Button
              type="button"
              onClick={() => onAction()}
              className="h-9 px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer shadow-xs active:scale-[0.98]"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
