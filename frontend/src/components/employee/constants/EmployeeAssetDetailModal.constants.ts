import {
  EMPLOYEE_ASSET_CATEGORIES,
  EMPLOYEE_ASSET_STATUSES,
  EMPLOYEE_WORKFLOW_MODES,
} from './employee.constants';

/**
 * @description: Constants, titles, labels, and button texts for EmployeeAssetDetailModal component
 */

export const EMPLOYEE_ASSET_DETAIL_CATEGORIES = EMPLOYEE_ASSET_CATEGORIES;
export const EMPLOYEE_ASSET_DETAIL_STATUSES = EMPLOYEE_ASSET_STATUSES;
export const EMPLOYEE_ASSET_DETAIL_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

export const EMPLOYEE_ASSET_DETAIL_TITLES = {
  SPECS_HEADING: 'Technical Specifications',
  WARRANTY_HEADING: 'Warranty & Custody Details',
  NOTES_HEADING: 'IT Administrator Notes',
} as const;

export const EMPLOYEE_ASSET_DETAIL_LABELS = {
  ASSET_ID_TAG: 'Asset ID / Tag',
  STATUS: 'Status',
  LOCATION: 'Location',
  DEFAULT_LOCATION: 'Headquarters',
  SERIAL_NUMBER: 'Serial Number',
  HANDOVER_DATE: 'Handover / Allocated Date',
  WARRANTY_EXPIRATION: 'Warranty Expiration',
  DEFAULT_WARRANTY: 'Standard Coverage',
  ACTIVE: 'Active',
  NOT_AVAILABLE: 'N/A',
} as const;

export const EMPLOYEE_ASSET_DETAIL_BUTTONS = {
  REPORT_ISSUE: 'Report Issue',
  RETURN_ASSET: 'Return Asset',
  CLOSE: 'Close',
} as const;

export const EMPLOYEE_ASSET_DETAIL_STATUS_STYLES = {
  MAINTENANCE: 'text-amber-600 dark:text-amber-400',
  MAINTENANCE_DOT: 'bg-amber-500',
  ACTIVE: 'text-emerald-600 dark:text-emerald-400',
  ACTIVE_DOT: 'bg-emerald-500',
} as const;
