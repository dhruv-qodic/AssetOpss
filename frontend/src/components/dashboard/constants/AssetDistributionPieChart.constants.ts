/**
 * @description: Constants, configuration values, and text strings for AssetDistributionPieChart component
 */
export const ASSET_DISTRIBUTION_PIE_CHART_CONSTANTS = {
  TITLE: 'Asset Status Distribution',
  ARIA_OPTIONS: 'Options',
  SEGMENT_IDS: {
    IN_USE: 'in_use',
    IN_STORAGE: 'in_storage',
    IN_MAINTENANCE: 'in_maintenance',
    DEPLOYED: 'deployed',
  },
  LABELS: {
    IN_USE: 'In Use',
    IN_STORAGE: 'In Storage',
    IN_MAINTENANCE: 'In Maintenance',
    DEPLOYED: 'Deployed',
  },
  COLORS: {
    IN_USE: '#3B82F6',
    IN_STORAGE: '#22C55E',
    IN_MAINTENANCE: '#F97316',
    DEPLOYED: '#06B6D4',
  },
} as const;
