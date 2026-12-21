/**
 * @description: Constants, section titles, field labels, and navigation button labels for EmployeeHistoryDetailModal component
 */

export const EMPLOYEE_HISTORY_DETAIL_CONSTANTS = {
  TARGET_HARDWARE: 'Target Hardware / Entity',
  ACTION_CATEGORY: 'Action & Category',
  CATEGORY_PREFIX: 'Category: ',
  PERFORMED_BY: 'Performed By',
  EXACT_DATE_TIME: 'Exact Date & Time',
  ACTIVITY_METADATA: 'Activity Metadata & Parameters',
  REQUEST_ID: 'Request ID',
  PRIORITY: 'Priority',
  ISSUE_CATEGORY: 'Issue Category',
  SERIAL_NUMBER: 'Serial Number',
  STATUS: 'Status',
  CLOSE_BUTTON: 'Close',
  NAV_REPORTS_REQUESTS: 'View in Reports & Requests',
  NAV_PROFILE: 'View My Profile',
  NAV_ASSETS: 'View in My Assets',
  KEYWORDS: {
    REQUEST: 'request',
    ISSUE: 'issue',
    PROFILE: 'profile',
    RETURN: 'return',
    ALLOCAT: 'allocat',
  },
  CATEGORIES: {
    EMPLOYEE: 'employee',
    ALLOCATION: 'allocation',
  },
  ENTITY_TYPES: {
    ASSET: 'Asset',
  },
  NAV_PATHS: {
    REQUESTS: '/employee/requests',
    PROFILE: '/employee/profile',
    ASSETS: '/employee/assets',
  },
} as const;
