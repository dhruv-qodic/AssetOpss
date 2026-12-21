import {
  EMPLOYEE_ASSET_CATEGORIES,
  EMPLOYEE_ASSET_STATUSES,
  EMPLOYEE_WARRANTY_STATUSES,
  EMPLOYEE_WORKFLOW_MODES,
} from './employee.constants';

/**
 * @description: Constants, labels, button texts, and badge styles for EmployeeAssetCard component
 */

export const EMPLOYEE_ASSET_CARD_CATEGORIES = EMPLOYEE_ASSET_CATEGORIES;
export const EMPLOYEE_ASSET_CARD_STATUSES = EMPLOYEE_ASSET_STATUSES;
export const EMPLOYEE_ASSET_CARD_WARRANTY_STATUSES = EMPLOYEE_WARRANTY_STATUSES;
export const EMPLOYEE_ASSET_CARD_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

export const EMPLOYEE_ASSET_CARD_LABELS = {
  HARDWARE_SPECS: 'Hardware Specs',
  SERIAL: 'Serial',
  ASSIGNED: 'Assigned',
  WARRANTY: 'Warranty',
  STANDARD_WARRANTY: 'Standard',
} as const;

export const EMPLOYEE_ASSET_CARD_BUTTONS = {
  DETAILS: 'Details',
  RETURN: 'Return',
  REPORT: 'Report',
} as const;

export const EMPLOYEE_ASSET_CARD_STATUS_STYLES = {
  MAINTENANCE:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  MAINTENANCE_DOT: 'bg-amber-500',
  ACTIVE:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  ACTIVE_DOT: 'bg-emerald-500',
} as const;

export const EMPLOYEE_ASSET_CARD_WARRANTY_STYLES = {
  EXPIRED: 'text-red-600 dark:text-red-400',
  ACTIVE: 'text-emerald-600 dark:text-emerald-400',
} as const;
