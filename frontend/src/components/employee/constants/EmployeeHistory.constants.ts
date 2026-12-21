import type { SelectOption } from '@/components/ui/select';

export type EmployeeHistoryCategory = 'all' | 'requests' | 'issues' | 'allocations' | 'profile';

export const EMPLOYEE_HISTORY_ACTION_FILTERS: SelectOption[] = [
  { label: 'All Actions', value: 'all' },
  { label: 'Asset Requested', value: 'asset_requested' },
  { label: 'Issue Reported', value: 'issue_reported' },
  { label: 'Hardware Returned', value: 'hardware_returned' },
  { label: 'Hardware Allocated', value: 'hardware_allocated' },
  { label: 'Profile Updated', value: 'profile_updated' },
  { label: 'Request Reviewed', value: 'request_reviewed' },
  { label: 'Action Taken', value: 'action_taken' },
  { label: 'Request Resolved', value: 'request_resolved' },
  { label: 'Request Rejected', value: 'request_rejected' },
  { label: 'Request Cancelled', value: 'request_cancelled' },
];

export const EMPLOYEE_HISTORY_SORT_OPTIONS: SelectOption[] = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
];

export const EMPLOYEE_HISTORY_CONSTANTS = {
  TITLE: 'My Activity History',
  SUBTITLE:
    'Review your personal audit trail of asset requisitions, reported issues, hardware returns, and profile updates',
  TABS: {
    ALL: 'all' as EmployeeHistoryCategory,
    REQUESTS: 'requests' as EmployeeHistoryCategory,
    ISSUES: 'issues' as EmployeeHistoryCategory,
    ALLOCATIONS: 'allocations' as EmployeeHistoryCategory,
    PROFILE: 'profile' as EmployeeHistoryCategory,
  },
  TAB_LABELS: {
    all: 'All Activities',
    requests: 'Asset Requests',
    issues: 'Issue Reports',
    allocations: 'Returns & Custody',
    profile: 'Profile Updates',
  },
  DEFAULT_TAB: 'all' as EmployeeHistoryCategory,
  DEFAULT_SORT: 'newest' as 'newest' | 'oldest',
  PAGINATION: {
    PAGE_SIZE: 10,
  },
  ACTION_FILTERS: EMPLOYEE_HISTORY_ACTION_FILTERS,
  SORT_OPTIONS: EMPLOYEE_HISTORY_SORT_OPTIONS,
  FILTER_BAR: {
    SEARCH_PLACEHOLDER: 'Search activities by title, device, ticket ID...',
    CLEAR_SEARCH_TITLE: 'Clear search',
    CLEAR_BUTTON: 'Clear',
    UNREAD_TOOLTIP: (count: number): string => `${count} unread activities`,
  },
  HEADER: {
    REFRESH_BUTTON: 'Refresh',
    REFRESH_TITLE: 'Refresh logs',
    REFRESH_SUCCESS: 'Activity history refreshed.',
    EXPORT_BUTTON: 'Export Logs',
    EXPORTING_BUTTON: 'Exporting...',
    EXPORT_TITLE: 'Export to Excel',
    NO_RECORDS: 'No activity records available to export.',
    EXPORT_SUCCESS: (count: number, filename: string): string =>
      `Successfully exported ${count} activity log${count === 1 ? '' : 's'} to ${filename}`,
    EXPORT_FAILED: 'Failed to export activity history.',
    DEFAULT_FILENAME: 'my_activity_history',
    DEFAULT_SHEET_NAME: 'My Activities',
  },
  KPIS: {
    TOTAL: {
      TAG: 'Audit Logs',
      TITLE: 'Total Activities',
      BADGE: 'Active',
      SUBTITLE: 'Logged events',
    },
    REQUESTS: {
      TAG: 'Requisitions',
      TITLE: 'Asset Requests',
      SUBTITLE: 'Submitted requests',
    },
    ISSUES: {
      TAG: 'Damage & Maintenance',
      TITLE: 'Reported Issues',
      SUBTITLE: 'Incident tickets',
    },
    ALLOCATIONS: {
      TAG: 'Hardware Custody',
      TITLE: 'Returns & Custody',
      SUBTITLE: 'Custody actions',
    },
  },
  TABLE: {
    DEFAULT_BADGE: 'Updated',
    UNREAD_TOOLTIP: 'Unread activity',
    CATEGORY_ASSET: 'Asset',
    CATEGORY_CUSTODY: 'Custody',
    CATEGORY_PROFILE: 'Profile',
    VIEW_DETAILS_TOOLTIP: 'View full activity details',
    VIEW_DETAILS_ARIA: (id: string): string => `View details for ${id}`,
  },
  EMPTY_STATE: {
    TITLE: 'No Activity Records Found',
    DESCRIPTION:
      "You don't have any logged activities matching the selected filters. Your requests, hardware actions, and profile changes will appear here.",
    ACTION_LABEL: 'Clear Filters',
  },
  HEADERS: {
    LOG_ID: 'Log ID',
    ACTION_EVENT: 'Action & Description',
    TARGET_ENTITY: 'Target Hardware / Entity',
    CATEGORY: 'Category',
    TIMESTAMP: 'Date & Time',
    ACTIONS: 'Details',
  },
  BADGE_VARIANTS: {
    EMERALD: 'emerald',
    BLUE: 'blue',
    INDIGO: 'indigo',
    AMBER: 'amber',
    ROSE: 'rose',
    PURPLE: 'purple',
    SLATE: 'slate',
  },
  CATEGORIES: {
    ASSET: 'asset',
    ALLOCATION: 'allocation',
    PROFILE: 'profile',
    EMPLOYEE: 'employee',
  },
  ACTION_TYPES: {
    CREATED: 'created',
    MAINTENANCE: 'maintenance',
    RETURN: 'return',
    ALLOCAT: 'allocat',
  },
  KPI_KEYWORDS: {
    REQUEST: 'request',
    ISSUE: 'issue',
    RETURNED: 'returned',
    ALLOCATED: 'allocated',
  },
} as const;
