/**
 * @description: Default text strings and size classes for LoadingState component
 */

export const LOADING_STATE_CONSTANTS = {
  DEFAULT_TITLE: 'Loading data...',
  DEFAULT_DESCRIPTION: 'Please wait while we retrieve the latest information.',
  SIZES: {
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
  },
  CONTAINER_CLASSES: {
    BASE: 'flex flex-col items-center justify-center text-center p-8 sm:p-12 animate-in fade-in duration-300',
    SM: 'p-4 sm:p-6',
    LG: 'p-12 sm:p-16 min-h-[360px]',
  },
} as const;
