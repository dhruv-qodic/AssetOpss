/**
 * @description: Dedicated shared constants across the employee module
 * Centralizes workflow modes, request types, request statuses, asset categories, and asset statuses.
 */

export const EMPLOYEE_WORKFLOW_MODES = {
  REPORT_ISSUE: 'REPORT_ISSUE',
  NEW_ASSET: 'NEW_ASSET',
  ALL: 'ALL',
} as const;

export type EmployeeWorkflowModeConstant =
  (typeof EMPLOYEE_WORKFLOW_MODES)[keyof typeof EMPLOYEE_WORKFLOW_MODES];

export const EMPLOYEE_REQUEST_TYPES = {
  NEW_HARDWARE: 'NEW_HARDWARE',
  ACCESSORY: 'ACCESSORY',
  MAINTENANCE: 'MAINTENANCE',
  EQUIPMENT_RETURN: 'EQUIPMENT_RETURN',
  UPGRADE: 'UPGRADE',
  DAMAGE_REPORT: 'DAMAGE_REPORT',
  OTHER: 'OTHER',
  ALL: 'ALL',
} as const;

export type EmployeeRequestTypeConstant =
  (typeof EMPLOYEE_REQUEST_TYPES)[keyof typeof EMPLOYEE_REQUEST_TYPES];

export const EMPLOYEE_REQUEST_STATUSES = {
  PENDING: 'PENDING',
  REVIEWED: 'REVIEWED',
  ACTION_TAKEN: 'ACTION_TAKEN',
  APPROVED: 'APPROVED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  RESOLVED: 'RESOLVED',
  REJECTED: 'REJECTED',
  ALL: 'ALL',
} as const;

export type EmployeeRequestStatusConstant =
  (typeof EMPLOYEE_REQUEST_STATUSES)[keyof typeof EMPLOYEE_REQUEST_STATUSES];

export const EMPLOYEE_REQUEST_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
  ALL: 'ALL',
} as const;

export type EmployeeRequestPriorityConstant =
  (typeof EMPLOYEE_REQUEST_PRIORITIES)[keyof typeof EMPLOYEE_REQUEST_PRIORITIES];

export const EMPLOYEE_ASSET_CATEGORIES = {
  LAPTOP: 'Laptop',
  MOBILE: 'Mobile',
  SMARTPHONE: 'Smartphone',
  MONITOR: 'Monitor',
  DESKTOP: 'Desktop',
  ACCESSORIES: 'Accessories',
  KEYBOARD: 'Keyboard',
  MOUSE: 'Mouse',
  BOX: 'Box',
  OTHER: 'Other',
  ALL: 'All',
} as const;

export type EmployeeAssetCategoryConstant =
  (typeof EMPLOYEE_ASSET_CATEGORIES)[keyof typeof EMPLOYEE_ASSET_CATEGORIES];

export const EMPLOYEE_ASSET_STATUSES = {
  AVAILABLE: 'Available',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
  LOST: 'Lost',
  ALLOCATED: 'Allocated',
  IN_USE: 'In Use',
  UNUSED: 'Unused',
} as const;

export type EmployeeAssetStatusConstant =
  (typeof EMPLOYEE_ASSET_STATUSES)[keyof typeof EMPLOYEE_ASSET_STATUSES];

export const EMPLOYEE_WARRANTY_STATUSES = {
  EXPIRED: 'expired',
  ACTIVE: 'active',
} as const;

export const EMPLOYEE_NAV_PATHS = {
  REQUESTS: '/employee/requests',
  PROFILE: '/employee/profile',
  ASSETS: '/employee/assets',
} as const;

export const EMPLOYEE_SESSION_ACTIONS = {
  CREATE_ASSET_REQUEST: 'create_asset_request',
  REPORT_ISSUE: 'report_issue',
} as const;

export const EMPLOYEE_ACTIVITY_TYPES = {
  ASSET_DEALLOCATED: 'asset_deallocated',
  ASSET_REQUESTED: 'asset_requested',
  ISSUE_REPORTED: 'issue_reported',
  HARDWARE_RETURNED: 'hardware_returned',
  HARDWARE_ALLOCATED: 'hardware_allocated',
  PROFILE_UPDATED: 'profile_updated',
  REQUEST_REVIEWED: 'request_reviewed',
  ACTION_TAKEN: 'action_taken',
  REQUEST_RESOLVED: 'request_resolved',
  REQUEST_REJECTED: 'request_rejected',
  REQUEST_CANCELLED: 'request_cancelled',
} as const;
