/**
 * @description: Constants, configuration values, and text strings for ActiveAllocationListView component
 */

/**
 * Table column headers for active allocations list view
 */
export const ACTIVE_ALLOCATION_LIST_COLUMNS = {
  ALLOCATION_ID: 'Allocation ID',
  ASSET: 'Asset',
  ASSIGNED_EMPLOYEE: 'Assigned Employee',
  DEPARTMENT: 'Department',
  LOCATION: 'Location',
  STATUS: 'Status',
  ALLOCATED_DATE: 'Allocated Date',
  ACTIONS: 'Actions',
} as const;

/**
 * Fallback and default display values for active allocations
 */
export const ACTIVE_ALLOCATION_LIST_DEFAULTS = {
  INITIALS: 'UN',
  DATE: 'May 10, 2024',
  EMPLOYEE_NAME: 'Unassigned Staff',
  DEPARTMENT: 'IT',
  EMPLOYEE_CODE: 'EMP-100',
  STATUS_ACTIVE: 'Active',
  ID_PREFIX: 'AL',
} as const;

/**
 * Navigation routes for asset and employee details
 */
export const ACTIVE_ALLOCATION_LIST_ROUTES = {
  ASSETS: '/assets',
  EMPLOYEES: '/employees',
} as const;

/**
 * Test ID selectors for ActiveAllocationListView testing
 */
export const ACTIVE_ALLOCATION_LIST_TEST_IDS = {
  VIEW: 'active-allocations-list-view',
} as const;

/**
 * Translation namespaces and keys for ActiveAllocationListView
 */
export const ACTIVE_ALLOCATION_LIST_TRANSLATIONS = {
  NAMESPACES: {
    ALLOCATION: 'allocation',
    EMPLOYEE: 'employee',
    ASSET: 'asset',
  },
  KEYS: {
    COLUMNS_ALLOCATION_ID: 'columns.allocationId',
    COLUMNS_ASSET: 'columns.asset',
    COLUMNS_ASSIGNED_EMPLOYEE: 'columns.assignedEmployee',
    COLUMNS_DEPARTMENT: 'columns.department',
    COLUMNS_LOCATION: 'columns.location',
    COLUMNS_STATUS: 'columns.status',
    COLUMNS_ALLOCATED_DATE: 'columns.allocatedDate',
    COLUMNS_ACTIONS: 'columns.actions',
    STATUS_ACTIVE: 'statuses.Active',
    DEPARTMENTS_PREFIX: 'departments.',
    LOCATIONS_PREFIX: 'locations.',
  },
} as const;
