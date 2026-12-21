/**
 * @description: Constants, configuration values, and text strings for AllocationTable component
 */

/**
 * Text and description strings for loading, error, and empty allocation table states
 */
export const ALLOCATION_TABLE_STATES = {
  LOADING_TITLE: 'Loading asset allocations...',
  LOADING_DESC: 'Please wait while we retrieve allocation mappings.',
  ERROR_TITLE: 'Failed to load allocations',
  EMPTY_TITLE: 'No allocations found',
  EMPTY_DESC:
    'No asset allocations match your filter or search criteria. Try adjusting your filters or create a new allocation.',
  CLEAR_FILTERS_ACTION: 'Clear filters',
  NEW_ALLOCATION_ACTION: 'New Allocation',
} as const;

/**
 * Column headers for the allocation table
 */
export const ALLOCATION_TABLE_COLUMNS = {
  ALLOCATION_ID: 'Allocation ID',
  ASSET: 'Asset',
  EMPLOYEE: 'Employee',
  DEPARTMENT: 'Department',
  STATUS: 'Status',
  ALLOCATED_ON: 'Allocated On',
  ACTIONS: 'Actions',
} as const;

/**
 * Status labels for allocation badges
 */
export const ALLOCATION_STATUS_LABELS = {
  RETURNED: 'Returned',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
  INACTIVE: 'Inactive',
  TERMINATED: 'Terminated',
  ON_LEAVE: 'On Leave',
  ACTIVE: 'Active',
} as const;

/**
 * Fallback values for table rows
 */
export const ALLOCATION_TABLE_DEFAULTS = {
  DATE: 'May 10, 2024',
  EMPLOYEE: 'Unassigned',
  DEPARTMENT: 'IT',
  ID_PREFIX: 'AL',
} as const;

/**
 * Asset statuses checked by AllocationTable
 */
export const ALLOCATION_TABLE_ASSET_STATUS = {
  AVAILABLE: 'Available',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
} as const;

/**
 * Employee statuses used to map allocation badges
 */
export const ALLOCATION_TABLE_EMP_STATUS = {
  INACTIVE: 'inactive',
  TERMINATED: 'terminated',
  ON_LEAVE: 'on-leave',
} as const;

/**
 * Navigation routes for AllocationTable
 */
export const ALLOCATION_TABLE_ROUTES = {
  ASSETS: '/assets',
  EMPLOYEES: '/employees',
} as const;

/**
 * Translation namespaces and keys for AllocationTable
 */
export const ALLOCATION_TABLE_TRANSLATIONS = {
  NAMESPACES: {
    ALLOCATION: 'allocation',
    EMPLOYEE: 'employee',
  },
  KEYS: {
    LOADING_TITLE: 'loading.title',
    LOADING_DESCRIPTION: 'loading.description',
    ERROR_TITLE: 'error.title',
    EMPTY_TITLE: 'empty.title',
    EMPTY_DESCRIPTION: 'empty.description',
    FILTERS_CLEAR_FILTERS: 'filters.clearFilters',
    NEW_ALLOCATION_BUTTON: 'newAllocationButton',
    COLUMNS_ALLOCATION_ID: 'columns.allocationId',
    COLUMNS_ASSET: 'columns.asset',
    COLUMNS_EMPLOYEE: 'columns.employee',
    COLUMNS_DEPARTMENT: 'columns.department',
    COLUMNS_STATUS: 'columns.status',
    COLUMNS_ALLOCATED_DATE: 'columns.allocatedDate',
    COLUMNS_ACTIONS: 'columns.actions',
    STATUS_RETURNED: 'statuses.Returned',
    STATUS_MAINTENANCE: 'statuses.Maintenance',
    STATUS_RETIRED: 'statuses.Retired',
    STATUS_INACTIVE: 'statuses.Inactive',
    STATUS_TERMINATED: 'statuses.Terminated',
    STATUS_ON_LEAVE: 'statuses.OnLeave',
    STATUS_ACTIVE: 'statuses.Active',
    TABLE_UNASSIGNED: 'table.unassigned',
    DEPARTMENTS_PREFIX: 'departments.',
  },
} as const;
