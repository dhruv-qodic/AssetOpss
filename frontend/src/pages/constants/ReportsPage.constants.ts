/**
 * @description: Constants, configuration values, and text strings for ReportsPage page
 */
export const REPORTS_PAGE_CONSTANTS = {
  HEADER: {
    TITLE: 'Reports & Analytics',
    SUBTITLE: 'Insights and analytics for better decision making',
  },
  DEFAULTS: {
    REPORT_TYPE: 'Asset Overview',
    TIME_RANGE: 'Last 30 Days',
    DEPARTMENT: 'All',
  },
  LOADING: {
    TITLE: 'Compiling analytics and operational reports...',
    DESCRIPTION: 'Please wait while we aggregate asset metrics across departments.',
    SIZE: 'lg' as const,
  },
  ERROR_TITLE: 'Failed to generate reports',
  EMPTY: {
    TITLE: 'No asset data available for reports',
    DESCRIPTION:
      'Reports and analytics will be automatically compiled once you add assets into the inventory.',
    ACTION_LABEL: 'Add Asset',
  },
  I18N_KEYS: {
    REPORT_NAMESPACE: 'report',
    TITLE: 'title',
    SUBTITLE: 'subtitle',
    LOADING_TITLE: 'loading.title',
    LOADING_DESCRIPTION: 'loading.description',
    ERROR_TITLE: 'error.title',
    EMPTY_TITLE: 'empty.title',
    EMPTY_DESCRIPTION: 'empty.description',
    EMPTY_ADD_ASSET: 'empty.addAsset',
  },
  STYLES: {
    HEADER_ICON_WRAPPER:
      'p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary shadow-xs shrink-0 mt-0.5 sm:mt-0',
  },
} as const;
