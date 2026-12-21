/**
 * @description: Constants, titles, buttons, permissions, and session actions for EmployeeHeader component
 */

/**
 * Header titles for EmployeeHeader
 */
export const EMPLOYEE_HEADER_TITLES = {
  TITLE: 'Employee Management',
  SUBTITLE: "Manage your organization's workforce, departments, and assigned hardware.",
} as const;

/**
 * Button labels for EmployeeHeader
 */
export const EMPLOYEE_HEADER_BUTTONS = {
  ADD_EMPLOYEE: 'Add Employee',
  IMPORT: 'Import',
} as const;

/**
 * Permission keys required for header operations
 */
export const EMPLOYEE_HEADER_PERMISSIONS = {
  MANAGE_EMPLOYEES: 'MANAGE_EMPLOYEES',
} as const;

/**
 * Session verification action identifiers
 */
export const EMPLOYEE_HEADER_ACTIONS = {
  OPEN_ADD_MODAL: 'open_add_employee_modal',
  OPEN_IMPORT_MODAL: 'open_import_employee_modal',
} as const;
