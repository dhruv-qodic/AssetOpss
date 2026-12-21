/**
 * @description: Constants, messages, routes, and column headers for EmployeeTable component
 */

/**
 * User feedback, loading, error, and empty state messages
 */
export const EMPLOYEE_TABLE_MESSAGES = {
  LOADING_TITLE: 'Loading employee directory...',
  LOADING_DESCRIPTION: 'Please wait while we retrieve the latest employee records.',
  ERROR_TITLE: 'Failed to load employee directory',
  EMPTY_TITLE: 'No employees found',
  EMPTY_DESCRIPTION:
    'No employees match your active search or filter criteria. Try clearing filters or adding a new employee.',
  CLEAR_FILTERS: 'Clear filters',
  ADD_EMPLOYEE: 'Add Employee',
} as const;

/**
 * Table column header titles
 */
export const EMPLOYEE_TABLE_COLUMNS = {
  EMPLOYEE_ID: 'Employee ID',
  NAME: 'Name',
  DEPARTMENT: 'Department',
  EMAIL: 'Email',
  STATUS: 'Status',
  ROLE: 'Role',
  ACTIONS: 'Actions',
} as const;

/**
 * Routes for employee navigation from table
 */
export const EMPLOYEE_TABLE_ROUTES = {
  EMPLOYEE_DETAILS: '/employees',
} as const;

/**
 * Translation namespaces and keys for EmployeeTable
 */
export const EMPLOYEE_TABLE_TRANSLATIONS = {
  NAMESPACE: 'employee',
  KEYS: {
    LOADING_TITLE: 'loading.title',
    LOADING_DESCRIPTION: 'loading.description',
    ERROR_TITLE: 'error.title',
    EMPTY_STATE_TITLE: 'emptyState.title',
    EMPTY_STATE_DESCRIPTION: 'emptyState.description',
    EMPTY_STATE_CLEAR_FILTERS: 'emptyState.clearFilters',
    ADD_EMPLOYEE: 'addEmployee',
    COLUMNS_EMPLOYEE_ID: 'columns.employeeId',
    COLUMNS_NAME: 'columns.name',
    COLUMNS_DEPARTMENT: 'columns.department',
    COLUMNS_EMAIL: 'columns.email',
    COLUMNS_STATUS: 'columns.status',
    COLUMNS_ROLE: 'columns.role',
    COLUMNS_ACTIONS: 'columns.actions',
    DEPARTMENTS_PREFIX: 'departments.',
  },
} as const;
