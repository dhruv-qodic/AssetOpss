/**
 * @description: Constants, titles, button labels, and confirmation texts for DeleteEmployeeModal component
 */

/**
 * Modal dialog titles and descriptions
 */
export const DELETE_EMPLOYEE_MODAL_TITLES = {
  TITLE: 'Delete Employee',
  DESCRIPTION: 'This action cannot be undone.',
  CONFIRMATION_QUESTION: 'Are you sure you want to delete ',
} as const;

/**
 * Action button labels
 */
export const DELETE_EMPLOYEE_MODAL_BUTTONS = {
  CANCEL: 'Cancel',
  DELETE: 'Delete',
} as const;

/**
 * Notification messages for employee deletion
 */
export const DELETE_EMPLOYEE_MODAL_MESSAGES = {
  SUCCESS_PREFIX: 'Employee "',
  SUCCESS_SUFFIX: '" deleted successfully',
} as const;

/**
 * Button variant configuration
 */
export const DELETE_EMPLOYEE_MODAL_VARIANTS = {
  DESTRUCTIVE: 'destructive' as const,
} as const;
