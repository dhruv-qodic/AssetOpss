import {
  EMPLOYEE_ASSET_CATEGORIES,
  EMPLOYEE_ASSET_STATUSES,
  EMPLOYEE_WORKFLOW_MODES,
} from './employee.constants';

/**
 * @description: Constants, titles, button labels, and descriptions for EmployeeAssignedAssetsCard component
 */

export const EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES = EMPLOYEE_ASSET_CATEGORIES;
export const EMPLOYEE_ASSIGNED_ASSETS_STATUSES = EMPLOYEE_ASSET_STATUSES;
export const EMPLOYEE_ASSIGNED_ASSETS_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

export const EMPLOYEE_ASSIGNED_ASSETS_CONFIG = {
  TEST_ID_LIST: 'assigned-assets-list',
  TEST_ID_PREFIX: 'assigned-asset-',
} as const;

export const EMPLOYEE_ASSIGNED_ASSETS_TITLES = {
  TITLE: 'Assigned Assets',
  SUBTITLE: 'Equipment currently assigned to you',
  VIEW_ALL: 'View All',
  VIEW_ALL_PATH: '/employee/assets',
} as const;

export const EMPLOYEE_ASSIGNED_ASSETS_EMPTY = {
  TITLE: 'No Assets Assigned',
  DESCRIPTION:
    'You do not currently have any company equipment or hardware assigned to your profile.',
  BUTTON: 'Request Hardware',
} as const;

export const EMPLOYEE_ASSIGNED_ASSETS_FOOTNOTE = {
  TITLE: 'Need additional peripherals or hardware?',
  DESCRIPTION:
    'Submit an equipment requisition or report an issue with an existing device via the Employee Portal.',
  BUTTON: 'Request New Equipment',
} as const;

export const EMPLOYEE_ASSIGNED_ASSETS_BADGES = {
  UNUSED: 'Unused',
  IN_USE: 'In Use',
} as const;
