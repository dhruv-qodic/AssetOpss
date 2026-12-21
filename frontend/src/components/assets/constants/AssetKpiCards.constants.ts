/**
 * @description: Constants, labels, i18n translation keys, routes, test IDs, and styling for AssetKpiCards component
 */

/**
 * Metric card titles for AssetKpiCards
 */
export const ASSET_KPI_TITLES = {
  INVENTORY_OVERVIEW: 'Inventory Overview',
  TOTAL_VALUATION: 'Total Asset Valuation',
  DEPLOYMENT_UTILIZATION: 'Deployment & Utilization',
  ACTIVE_ALLOCATIONS: 'Active Asset Allocations',
} as const;

/**
 * Labels and display strings for AssetKpiCards
 */
export const ASSET_KPI_LABELS = {
  GROWTH_PERCENTAGE: '+8.4%',
  ACROSS_PREFIX: 'Across',
  TOTAL_REGISTERED_ASSETS: 'total registered assets',
  AVAILABLE_ASSETS: 'Available Assets',
  AVAILABLE: 'Available',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
  UTILIZED: 'Utilized',
  ASSETS: 'Assets',
  ALLOCATED_VALUE: 'Allocated Value:',
  IN_MAINTENANCE: 'In Maintenance',
  DEVICES: 'devices',
  OPERATIONAL_HEALTH: 'Operational Health: Optimal',
  VIEW_DETAILS: 'View details',
  VIEW_ALL_ACTIVE_ASSETS: 'View All Active Assets',
} as const;

/**
 * Translation keys and namespace for AssetKpiCards
 */
export const ASSET_KPI_I18N = {
  NAMESPACE: 'asset',
  KEYS: {
    INVENTORY_OVERVIEW: 'kpiCards.inventoryOverview',
    TOTAL_VALUATION: 'kpiCards.totalValuation',
    GROWTH_PERCENTAGE: 'kpiCards.growthPercentage',
    ACROSS_PREFIX: 'kpiCards.acrossPrefix',
    TOTAL_REGISTERED_ASSETS: 'kpiCards.totalRegisteredAssets',
    AVAILABLE_ASSETS: 'kpiCards.availableAssets',
    AVAILABLE: 'kpiCards.available',
    MAINTENANCE: 'kpiCards.maintenance',
    RETIRED: 'kpiCards.retired',
    ASSETS: 'kpiCards.assets',
    DEPLOYMENT_UTILIZATION: 'kpiCards.deploymentUtilization',
    ACTIVE_ALLOCATIONS: 'kpiCards.activeAllocations',
    UTILIZED: 'kpiCards.utilized',
    ALLOCATED_VALUE: 'kpiCards.allocatedValue',
    IN_MAINTENANCE: 'kpiCards.inMaintenance',
    DEVICES: 'kpiCards.devices',
    OPERATIONAL_HEALTH: 'kpiCards.operationalHealth',
    VIEW_DETAILS: 'kpiCards.viewDetails',
    VIEW_ALL_ACTIVE_ASSETS: 'kpiCards.viewAllActiveAssets',
  },
} as const;

/**
 * Navigation routes for AssetKpiCards
 */
export const ASSET_KPI_ROUTES = {
  ACTIVE_ALLOCATIONS: '/allocations/active',
} as const;

/**
 * Test ID selectors for AssetKpiCards testing
 */
export const ASSET_KPI_TEST_IDS = {
  VIEW_ACTIVE_ALLOCATIONS: 'view-active-allocations-btn',
  VIEW_ALL_ACTIVE_ASSETS: 'view-all-active-assets-button',
} as const;

/**
 * Asset statuses used for KPI calculations
 */
export const ASSET_KPI_STATUS = {
  ALLOCATED: 'Allocated',
  AVAILABLE: 'Available',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
} as const;

/**
 * Styling and theme constants for AssetKpiCards
 */
export const ASSET_KPI_STYLES = {
  NAVY_CARD_BG: '#090f25',
} as const;

/**
 * Keyboard interaction keys for AssetKpiCards
 */
export const ASSET_KPI_KEYBOARD_KEYS = {
  ENTER: 'Enter',
  SPACE: ' ',
} as const;
