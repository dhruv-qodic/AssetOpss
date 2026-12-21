/**
 * @description: Routes, limits, keywords, translation keys, and configuration values for NotificationDropdown component
 */

export const NOTIFICATION_DROPDOWN_CONSTANTS = {
  MAX_DISPLAYED_ACTIVITIES: 10,
  ROLES: {
    EMPLOYEE: 'EMPLOYEE',
  },
  KEYWORDS: {
    REQUEST: 'request',
    ISSUE: 'issue',
    PROFILE: 'profile',
  },
  CATEGORIES: {
    EMPLOYEE: 'employee',
    ALLOCATION: 'allocation',
  },
  ROUTES: {
    EMPLOYEE_REQUESTS: '/employee/requests',
    EMPLOYEE_PROFILE: '/employee/profile',
    EMPLOYEE_ASSETS: '/employee/assets',
    EMPLOYEE_HISTORY: '/employee/history',
    ASSETS_DETAIL: (assetId: unknown) => `/assets/${String(assetId)}`,
    MAINTENANCE: '/maintenance',
    HISTORY: '/history',
  },
  TRANSLATION_KEYS: {
    NAMESPACE: 'history',
    TITLE: 'notifications.title',
    NEW_COUNT: 'notifications.newCount',
    ALL_CAUGHT_UP: 'notifications.allCaughtUp',
    MARK_ALL_READ: 'notifications.markAllRead',
    TABS_ALL: 'notifications.tabs.all',
    TABS_WARNING: 'notifications.tabs.warning',
    TABS_OTHER: 'notifications.tabs.other',
    EMPTY_WARNINGS: 'notifications.emptyWarnings',
    EMPTY_WARNINGS_DESC: 'notifications.emptyWarningsDesc',
    EMPTY_OTHER: 'notifications.emptyOther',
    EMPTY_OTHER_DESC: 'notifications.emptyOtherDesc',
    NO_NOTIFICATIONS: 'notifications.noNotifications',
    NO_NOTIFICATIONS_DESC: 'notifications.noNotificationsDesc',
    VIEW_ALL_HISTORY: 'notifications.viewAllHistory',
  },
  TAB_DEFAULT_LABELS: {
    ALL: 'All',
    WARNING: 'Warning',
    OTHER: 'Other',
  },
  DEFAULTS: {
    EMPTY_WARNINGS: 'No warning alerts',
    EMPTY_WARNINGS_DESC: 'All asset warranties and maintenance schedules are healthy.',
    EMPTY_OTHER: 'No general activity',
    EMPTY_OTHER_DESC: 'Operational activities and changes will appear here.',
  },
} as const;
