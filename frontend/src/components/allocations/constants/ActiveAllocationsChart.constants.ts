/**
 * @description: Constants, configuration values, and text strings for ActiveAllocationsChart component
 */

/**
 * UI text labels and title strings for the active allocations chart
 */
export const ACTIVE_ALLOCATIONS_CHART_TEXT = {
  TITLE: 'Active Allocations by Category',
  SUBTITLE: 'Hardware distribution of currently assigned devices',
  ACTIVE_DEVICES_SUFFIX: 'Active Devices',
  ACTIVE_ALLOCATED: 'Active Allocated',
  AVAILABLE: 'Available',
  AVAILABLE_INVENTORY: 'Available Inventory',
} as const;

/**
 * Asset statuses filtered by the active allocations chart
 */
export const ACTIVE_ALLOCATIONS_CHART_STATUS = {
  ALLOCATED: 'Allocated',
  AVAILABLE: 'Available',
} as const;

/**
 * Display and styling configurations for the active allocations chart
 */
export const ACTIVE_ALLOCATIONS_CHART_CONFIG = {
  TEST_ID: 'active-allocations-chart',
  TICK_FILL: '#94A3B8',
  TOOLTIP_CURSOR_FILL: 'rgba(21, 93, 252, 0.04)',
  AVAILABLE_BAR_FILL: '#10B981',
  ALLOCATED_BAR_FILL: 'var(--primary)',
  LEGEND_ICON_TYPE: 'circle',
} as const;
