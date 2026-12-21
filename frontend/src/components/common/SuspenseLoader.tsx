import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SUSPENSE_LOADER_CONSTANTS } from '@/components/common/constants/SuspenseLoader.constants';

export interface SuspenseLoaderProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * @description: Reusable loading component for Suspense fallbacks and async transitions featuring an animated rotating spinner and message
 * @param {SuspenseLoaderProps} props - Props containing message, fullScreen, className, and size
 * @returns {React.ReactElement} React suspense loader element
 */
export const SuspenseLoader: FC<SuspenseLoaderProps> = ({
  message,
  fullScreen = SUSPENSE_LOADER_CONSTANTS.DEFAULTS.FULL_SCREEN,
  className,
  size = SUSPENSE_LOADER_CONSTANTS.DEFAULTS.SIZE,
}) => {
  const { t: translateLoader } = useTranslation(
    SUSPENSE_LOADER_CONSTANTS.TRANSLATION_KEYS.NAMESPACE,
  );
  const displayMessage =
    message ??
    translateLoader(SUSPENSE_LOADER_CONSTANTS.TRANSLATION_KEYS.LOADING, {
      defaultValue: SUSPENSE_LOADER_CONSTANTS.DEFAULTS.LOADING_MESSAGE,
    });
  const isSmall = size === SUSPENSE_LOADER_CONSTANTS.SIZES.SM;
  const isLarge = size === SUSPENSE_LOADER_CONSTANTS.SIZES.LG;

  const iconSizeClass = isSmall
    ? SUSPENSE_LOADER_CONSTANTS.ICON_SIZES.SM
    : isLarge
      ? SUSPENSE_LOADER_CONSTANTS.ICON_SIZES.LG
      : SUSPENSE_LOADER_CONSTANTS.ICON_SIZES.MD;
  const textSizeClass = isSmall
    ? SUSPENSE_LOADER_CONSTANTS.TEXT_SIZES.SM
    : isLarge
      ? SUSPENSE_LOADER_CONSTANTS.TEXT_SIZES.LG
      : SUSPENSE_LOADER_CONSTANTS.TEXT_SIZES.MD;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'flex w-full items-center justify-center animate-in fade-in duration-200 select-none',
        fullScreen
          ? SUSPENSE_LOADER_CONSTANTS.FULLSCREEN_CONTAINER_CLASS
          : SUSPENSE_LOADER_CONSTANTS.CONTAINER_MIN_HEIGHT,
        className,
      )}
    >
      <div className="flex flex-col items-center justify-center gap-3 text-center px-4">
        {/* Animated rotating icon at the top */}
        <div className="relative flex items-center justify-center">
          <Loader2 className={cn('animate-spin text-primary', iconSizeClass)} aria-hidden="true" />
        </div>

        {/* Loading message below it */}
        {displayMessage && (
          <p
            className={cn(
              'font-medium text-slate-600 dark:text-slate-300 tracking-tight',
              textSizeClass,
            )}
          >
            {displayMessage}
          </p>
        )}
      </div>
    </div>
  );
};

export default SuspenseLoader;
