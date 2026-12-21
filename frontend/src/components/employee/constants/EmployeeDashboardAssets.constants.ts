import {
  EMPLOYEE_ASSET_CATEGORIES,
  EMPLOYEE_ASSET_STATUSES,
  EMPLOYEE_WORKFLOW_MODES,
} from './employee.constants';

/**
 * @description: Constants, titles, button labels, and descriptions for EmployeeDashboardAssets component
 */

export const EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES = EMPLOYEE_ASSET_CATEGORIES;
export const EMPLOYEE_DASHBOARD_ASSETS_STATUSES = EMPLOYEE_ASSET_STATUSES;
export const EMPLOYEE_DASHBOARD_ASSETS_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

export const EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS = {
  TITLE: 'Assigned Assets',
  SUBTITLE: 'Devices currently in your custody',
  VIEW_ALL: 'View All',
  VIEW_ALL_PATH: '/employee/assets',
  EMPTY_TITLE: 'No hardware assigned yet',
  EMPTY_DESCRIPTION: 'You currently do not have any company assets assigned to your profile.',
  REQUEST_BUTTON: 'Request Device',
  SERIAL_PREFIX: ' • SN: ',
} as const;
