/**
 * @description: Constants, labels, sort mappings, and placeholders for EmployeeFiltersBar component
 */

/**
 * Input placeholder text strings
 */
export const EMPLOYEE_FILTERS_PLACEHOLDERS = {
  SEARCH: 'Search employees by name, email, department...',
} as const;

/**
 * Filter dropdown and action labels
 */
export const EMPLOYEE_FILTERS_LABELS = {
  DEPARTMENT: 'Department',
  STATUS: 'Status',
  TYPE: 'Type',
  SORT: 'Sort',
  ACTIVE_FILTERS: 'Active filters:',
  CLEAR_ALL: 'Clear all',
  ALL: 'All',
} as const;

/**
 * Default sorting key
 */
export const EMPLOYEE_FILTERS_DEFAULT_SORT = 'recently_added';

/**
 * Translation key mapping for sort options
 */
export const EMPLOYEE_FILTERS_SORT_KEY_MAP: Record<string, string> = {
  recently_added: 'recentlyAdded',
  name_asc: 'nameAsc',
  name_desc: 'nameDesc',
  employee_id_asc: 'employeeIdAsc',
  employee_id_desc: 'employeeIdDesc',
  date_created_desc: 'dateCreatedDesc',
} as const;

/**
 * Status feedback messages
 */
export const EMPLOYEE_FILTERS_MESSAGES = {
  FILTERING: 'Filtering...',
} as const;

/**
 * Employment type translation keys
 */
export const EMPLOYEE_FILTERS_TYPES = {
  FULL_TIME: 'full-time',
  FULL_TIME_KEY: 'fullTime',
} as const;
