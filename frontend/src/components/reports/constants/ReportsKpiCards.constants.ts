/**
 * @description: Constants, KPI card metrics, styling configurations, and i18n keys for ReportsKpiCards component
 */
export const REPORTS_KPI_CARDS_CONSTANTS = {
  DEFAULTS: {
    DEPARTMENT: 'All',
    TIME_RANGE: 'Last 30 Days',
    REPORT_TYPE: 'Asset Overview',
  },
  STATUSES: {
    ALLOCATED: 'Allocated',
    AVAILABLE: 'Available',
    MAINTENANCE: 'Maintenance',
  },
  TITLES: {
    TOTAL_ASSETS: 'Total Assets',
    ALLOCATED: 'Allocated',
    AVAILABLE: 'Available',
    MAINTENANCE: 'Maintenance',
  },
  CHANGES: {
    TOTAL: '12%',
    ALLOCATED: '8%',
    AVAILABLE: '4%',
    MAINTENANCE: '6%',
  },
  TIME_DELTAS: {
    VS_LAST_WEEK: 'vs. last week',
    VS_LAST_QUARTER: 'vs. last quarter',
    VS_LAST_YEAR: 'vs. last year',
    VS_LAST_MONTH: 'vs. last month',
  },
  TIME_RANGES: {
    LAST_7_DAYS: 'Last 7 Days',
    LAST_90_DAYS: 'Last 90 Days',
    YEAR_TO_DATE: 'Year to Date',
    ALL_TIME: 'All Time',
  },
  STYLES: {
    TOTAL_ICON_BG: 'bg-primary/10 text-primary',
    TOTAL_BORDER: 'border-primary/30 dark:border-primary/30',
    ALLOCATED_ICON_BG: 'bg-primary/10 text-primary',
    ALLOCATED_BORDER: 'border-slate-200/80 dark:border-slate-800',
    AVAILABLE_ICON_BG: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    AVAILABLE_BORDER: 'border-slate-200/80 dark:border-slate-800',
    MAINTENANCE_ICON_BG: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    MAINTENANCE_BORDER: 'border-slate-200/80 dark:border-slate-800',
  },
  I18N_KEYS: {
    REPORT_NAMESPACE: 'report',
    ASSET_NAMESPACE: 'asset',
    TOTAL_ASSETS: 'kpi.totalAssets',
    ALLOCATED: 'statuses.Allocated',
    AVAILABLE: 'statuses.Available',
    MAINTENANCE: 'statuses.Maintenance',
    VS_LAST_WEEK: 'kpi.vsLastWeek',
    VS_LAST_QUARTER: 'kpi.vsLastQuarter',
    VS_LAST_YEAR: 'kpi.vsLastYear',
    VS_LAST_MONTH: 'kpi.vsLastMonth',
  },
} as const;
