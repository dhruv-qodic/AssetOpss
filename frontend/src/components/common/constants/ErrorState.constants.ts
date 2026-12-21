/**
 * @description: Default text strings and action labels for ErrorState component
 */

export const ERROR_STATE_CONSTANTS = {
  DEFAULT_TITLE: 'Something went wrong',
  DEFAULT_MESSAGE: 'An error occurred while fetching the requested data. Please try again.',
  RETRY_LABEL: 'Try Again',
  STYLES: {
    CONTAINER:
      'flex flex-col items-center justify-center text-center p-8 sm:p-12 animate-in fade-in duration-200',
    ICON_CONTAINER:
      'flex size-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 mb-3 border border-rose-100 dark:border-rose-900/60 shadow-2xs',
  },
} as const;
