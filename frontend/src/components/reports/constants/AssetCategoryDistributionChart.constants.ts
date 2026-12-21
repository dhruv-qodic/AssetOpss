/**
 * @description: Constants, configuration values, styling classes, and i18n keys for AssetCategoryDistributionChart component
 */
export const ASSET_CATEGORY_DISTRIBUTION_CHART_CONSTANTS = {
  TITLE: 'Asset Category Distribution',
  TOTAL_ASSETS_LABEL: 'Total Assets',
  DEFAULT_DEPARTMENT: 'All',
  CATEGORIES: {
    LAPTOP: 'Laptop',
    MOBILE: 'Mobile',
    MONITOR: 'Monitor',
    ACCESSORIES: 'Accessories',
    OTHERS: 'Others',
  },
  COLORS: {
    LAPTOP: '#2563EB',
    MOBILE: '#0284C7',
    MONITOR: '#F59E0B',
    ACCESSORIES: '#10B981',
    OTHERS: '#64748B',
  },
  I18N_KEYS: {
    REPORT_NAMESPACE: 'report',
    ASSET_NAMESPACE: 'asset',
    LAPTOP: 'categories.Laptop',
    MOBILE: 'categories.Mobile',
    MONITOR: 'categories.Monitor',
    ACCESSORIES: 'categories.Accessories',
    OTHERS: 'charts.others',
    TITLE: 'charts.categoryDistribution',
    TOTAL_ASSETS: 'kpi.totalAssets',
  },
  CHART_CONFIG: {
    RADIUS: 64,
    STROKE_WIDTH: 20,
    PRIMARY_CLASS:
      'text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight',
    SECONDARY_CLASS: 'text-[11px] font-medium text-slate-400',
    SIZE_CLASS: 'size-44 sm:size-48',
  },
} as const;
