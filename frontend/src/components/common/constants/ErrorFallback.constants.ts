/**
 * @description: Default labels, routes, and styling for ErrorFallback and WidgetErrorFallback components
 */

export const ERROR_FALLBACK_CONSTANTS = {
  TRANSLATION_KEYS: {
    NAMESPACE: 'setting',
    SOMETHING_WENT_WRONG: 'common.somethingWentWrong',
    TRY_AGAIN: 'common.tryAgain',
    BACK_TO_DASHBOARD: 'common.backToDashboard',
    RELOAD_PAGE: 'common.reloadPage',
  },
  LABELS: {
    BACK_TO_DASHBOARD: 'Back to Dashboard',
    RELOAD_WIDGET: 'Reload Widget',
    FAILED_TO_LOAD_PREFIX: 'Failed to load',
  },
  DEFAULTS: {
    MIN_HEIGHT: 'min-h-[320px]',
    WIDGET_MIN_HEIGHT: 'min-h-[360px]',
    DASHBOARD_URL: '/',
  },
  STYLES: {
    PIE_BG: '#101726',
    ALERT_ICON: 'size-7',
    WIDGET_ALERT_ICON: 'size-6',
  },
} as const;
