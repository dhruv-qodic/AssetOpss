/**
 * @description: Default translation keys, sizes, and styling for SuspenseLoader component
 */

export const SUSPENSE_LOADER_CONSTANTS = {
  TRANSLATION_KEYS: {
    NAMESPACE: 'setting',
    LOADING: 'common.loading',
  },
  DEFAULTS: {
    SIZE: 'md' as const,
    FULL_SCREEN: false,
    LOADING_MESSAGE: 'Loading...',
  },
  SIZES: {
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
  },
  ICON_SIZES: {
    SM: 'size-6',
    MD: 'size-8',
    LG: 'size-10',
  },
  TEXT_SIZES: {
    SM: 'text-xs',
    MD: 'text-sm',
    LG: 'text-base',
  },
  CONTAINER_MIN_HEIGHT: 'min-h-[300px] flex-1 py-10',
  FULLSCREEN_CONTAINER_CLASS:
    'fixed inset-0 z-50 min-h-screen h-screen w-screen bg-white dark:bg-slate-950',
} as const;
