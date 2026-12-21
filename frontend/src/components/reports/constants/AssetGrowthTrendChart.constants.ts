/**
 * @description: Constants, configuration values, time-range options, and text strings for AssetGrowthTrendChart component
 */
export const ASSET_GROWTH_TREND_CHART_CONSTANTS = {
  TITLE: 'Asset Growth Trend',
  TIMELINE_PREFIX: 'Timeline: ',
  ALLOCATED_LABEL: 'Allocated',
  AVAILABLE_LABEL: 'Available',
  STATUSES: {
    ALLOCATED: 'Allocated',
    AVAILABLE: 'Available',
  },
  TIME_RANGES: {
    LAST_7_DAYS: 'Last 7 Days',
    LAST_30_DAYS: 'Last 30 Days',
    LAST_90_DAYS: 'Last 90 Days',
    YEAR_TO_DATE: 'Year to Date',
    ALL_TIME: 'All Time',
  },
  COLORS: {
    ALLOCATED: 'var(--primary)',
    AVAILABLE: '#38BDF8',
    TICK: '#94A3B8',
  },
  CHART_CONFIG: {
    GRID_STROKE_DASH: '3 3',
    GRADIENT_ALLOCATED_ID: 'colorAllocated',
    GRADIENT_AVAILABLE_ID: 'colorAvailable',
    GRADIENT_STOP_5: '5%',
    GRADIENT_STOP_95: '95%',
    AREA_TYPE: 'monotone' as const,
    AREA_STROKE_WIDTH: 2.5,
  },
  DATA_KEYS: {
    DATE: 'date',
    ALLOCATED: 'allocated',
    AVAILABLE: 'available',
  },
  I18N_KEYS: {
    REPORT_NAMESPACE: 'report',
    ASSET_NAMESPACE: 'asset',
    STATUS_ALLOCATED: 'statuses.Allocated',
    STATUS_AVAILABLE: 'statuses.Available',
    TITLE: 'charts.growthTrend',
    TIMELINE: 'charts.timeline',
    LAST_7_DAYS: 'timeRanges.last7Days',
    LAST_30_DAYS: 'timeRanges.last30Days',
    LAST_90_DAYS: 'timeRanges.last90Days',
    YEAR_TO_DATE: 'timeRanges.yearToDate',
    ALL_TIME: 'timeRanges.allTime',
  },
} as const;
