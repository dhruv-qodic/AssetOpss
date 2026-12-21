/**
 * @description: Constants, configuration values, and text strings for HistoryPage page
 */
import type { HistoryCategory } from '@/types/activity';

export const HISTORY_PAGE_CONSTANTS = {
  TEST_IDS: {
    PAGE: 'history-page',
  },
  PATHS: {
    EMPLOYEE_HISTORY: '/employee/history',
  },
  ROLES: {
    EMPLOYEE: 'EMPLOYEE',
  },
  DEFAULTS: {
    TAB: 'all' as HistoryCategory,
    SEARCH: '' as string,
    ACTION_FILTER: 'All',
    WARRANTY_FILTER: 'all',
    SORT_ORDER: 'newest' as 'newest' | 'oldest',
  },
  WARRANTY_FILTERS: {
    ALL: 'all',
    ENDING: 'ending',
    EXPIRED: 'expired',
    DAYS_30: '30-days' as const,
    EXPIRING_SOON: 'expiring-soon',
  },
  SORT_ORDERS: {
    NEWEST: 'newest' as const,
    OLDEST: 'oldest' as const,
  },
  ACTION_TYPES: {
    WARRANTY_EXPIRING_SOON: 'warranty_expiring_soon',
    WARRANTY_EXPIRED: 'warranty_expired',
    MAINTENANCE_DUE: 'maintenance_due',
  },
  WARRANTY_STATUSES: {
    EXPIRING_SOON: 'expiring-soon',
    EXPIRED: 'expired',
  },
  ACTION_FILTER_KEYWORDS: {
    WARRANTY_ENDING: [
      'warranty_expiring_soon',
      'warranty ending',
      'warranty ending soon',
      'expiring soon',
    ],
    WARRANTY_EXPIRED: ['warranty_expired', 'expired warranty', 'warranty expired', 'expired'],
    MAINTENANCE_DUE: ['maintenance_due', 'maintenance due', 'maintenance overdue'],
  },
  KEYWORDS: {
    WARRANTY: 'warranty',
    EXPIRING: 'expiring',
    ENDING: 'ending',
    EXPIRED: 'expired',
    MAINTENANCE: 'maintenance',
    MAINTENANCE_DUE: 'maintenance due',
  },
  CATEGORIES: {
    ASSET: 'asset',
  },
  ENTITY_TYPES: {
    ASSET: 'Asset',
  },
  STYLES: {
    CONTAINER:
      'flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto w-full text-left animate-in fade-in duration-200',
  },
} as const;
