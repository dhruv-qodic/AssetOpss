/**
 * @description: Constants, labels, keyboard shortcuts, permissions, and routes for EmployeeRowActions component
 */

/**
 * Action labels and accessibility tooltips for row actions
 */
export const EMPLOYEE_ROW_ACTIONS_LABELS = {
  ACTIONS_TITLE: 'Employee actions',
  ACTIONS_ARIA: 'Employee actions',
  VIEW_DETAILS: 'View Details',
  EDIT_EMPLOYEE: 'Edit Employee',
  DELETE_EMPLOYEE: 'Delete Employee',
} as const;

/**
 * Permissions required for employee row actions
 */
export const EMPLOYEE_ROW_ACTIONS_PERMISSIONS = {
  MANAGE_EMPLOYEES: 'MANAGE_EMPLOYEES',
} as const;

/**
 * Route paths for employee navigation
 */
export const EMPLOYEE_ROW_ACTIONS_ROUTES = {
  EMPLOYEE_DETAILS: '/employees',
} as const;

/**
 * Keyboard keys for dropdown menu interaction
 */
export const EMPLOYEE_ROW_ACTIONS_KEYS = {
  ARROW_DOWN: 'ArrowDown',
  ENTER: 'Enter',
  SPACE: ' ',
} as const;

/**
 * Configuration defaults for EmployeeRowActions
 */
export const EMPLOYEE_ROW_ACTIONS_CONFIG = {
  DROPDOWN_HEIGHT: 180,
  MENU_ID_PREFIX: 'employee-actions-menu-',
} as const;

/**
 * Translation namespaces and keys for EmployeeRowActions
 */
export const EMPLOYEE_ROW_ACTIONS_TRANSLATIONS = {
  NAMESPACE: 'employee',
  KEYS: {
    ACTION_VIEW_DETAILS: 'actions.viewDetails',
    ACTION_EDIT: 'actions.edit',
    ACTION_DELETE: 'actions.delete',
  },
} as const;
