/**
 * @description: Constants, configuration values, and text strings for AssetAllocationKpiCards component
 */

/**
 * Text labels and metrics strings for AssetAllocationKpiCards
 */
export const ASSET_ALLOCATION_KPI_TEXT = {
  OVERLINE: 'Active Deployments',
  TITLE: 'Allocated Assets',
  ACTIVE_SUFFIX: 'Active',
  TOTAL_SUFFIX: 'Total',
  VALUATION_PREFIX: 'Valuation:',
  ASSIGNED_STAFF: 'Assigned Staff',
  DEPARTMENTS: 'Departments',
  ALLOCATED_LABEL: 'Allocated:',
  AVAILABLE_LABEL: 'Available:',
  MAINT_LABEL: 'Maint:',
  OPERATIONAL_STATUS: 'Allocation Status: Operational',
  REALTIME_SYNC: 'Real-time Sync',
} as const;

/**
 * Configuration defaults for AssetAllocationKpiCards
 */
export const ASSET_ALLOCATION_KPI_CONFIG = {
  TEST_ID: 'asset-allocation-kpi-card',
  DEFAULT_BG_COLOR: '#101726',
} as const;
