/**
 * @description: Constants, configuration values, department keywords, and text strings for TopDepartmentsChart component
 */
export const TOP_DEPARTMENTS_CHART_CONSTANTS = {
  DEFAULT_DEPARTMENT: 'All',
  TITLE: 'Top Departments',
  UNASSIGNED: 'Unassigned',
  ALLOCATED_SUFFIX: 'Allocated',
  UNITS_PREFIX: 'Across ',
  UNITS_SUFFIX: ' primary units',
  STATUSES: {
    ALLOCATED: 'Allocated',
  },
  MAX_DISPLAY_UNITS: 5,
  MIN_PROGRESS_WIDTH: 4,
  KEYWORDS: {
    IT: 'it',
    ENGINEER: 'engineer',
    OP: 'op',
    MARKET: 'market',
    SALE: 'sale',
    FIN: 'fin',
    HR: 'hr',
  },
  I18N_KEYS: {
    REPORT_NAMESPACE: 'report',
    EMPLOYEE_NAMESPACE: 'employee',
    ASSET_NAMESPACE: 'asset',
    STATUS_ALLOCATED: 'statuses.Allocated',
    TOP_DEPARTMENTS: 'charts.topDepartments',
    ACROSS_UNITS: 'charts.acrossUnits',
  },
} as const;
