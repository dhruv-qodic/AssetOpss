/**
 * @description: Constants, configuration values, and text strings for AllocationOverviewKpiCard component
 */
export const ALLOCATION_OVERVIEW_KPI_DEFAULTS = {
  TEST_ID: 'active-allocations-kpi-card',
  TITLE: 'Active Assets',
  OVERLINE: 'Allocation Summary',
  STATUS_TEXT: 'Real-time Tracking',
  SYNC_TEXT: 'Live Sync',
  BACKGROUND_COLOR: '#101726',
} as const;

export const ALLOCATION_OVERVIEW_KPI_STATUS = {
  ALLOCATED: 'Allocated',
  AVAILABLE: 'Available',
  MAINTENANCE: 'Maintenance',
} as const;

export const ALLOCATION_OVERVIEW_KPI_TEXT = {
  ACTIVE_SUFFIX: 'Active',
  TOTAL_SUFFIX: 'Total',
  VALUATION_PREFIX: 'Valuation:',
  ASSIGNED_STAFF: 'Assigned Staff',
  DEPARTMENTS: 'Departments',
  ALLOCATED_LABEL: 'Allocated:',
  AVAIL_SHORT: 'Avail:',
  MAINT_SHORT: 'Maint:',
} as const;
