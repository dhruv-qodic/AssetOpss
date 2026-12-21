/**
 * @description: Constants, filter options, input identifiers, and labels for MaintenanceFiltersBar component
 */
export const MAINTENANCE_FILTER_STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'All' },
  { label: 'Open', value: 'Open' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Overdue', value: 'Overdue' },
] as const;

export const MAINTENANCE_FILTERS_BAR_CONSTANTS = {
  SEARCH_PLACEHOLDER: 'Search tickets by ID, title, asset, or technician...',
  SEARCH_INPUT_ID: 'maintenance-search-input',
  SEARCH_INPUT_TEST_ID: 'maintenance-search-input',
  CLEAR_SEARCH_BUTTON_TEST_ID: 'clear-search-button',
  CLEAR_SEARCH_ARIA_LABEL: 'Clear search text',
  STATUS_FILTER_ID: 'maintenance-status-filter',
  STATUS_FILTER_TEST_ID: 'maintenance-status-filter',
  STATUS_FILTER_ARIA_LABEL: 'Filter by Status',
  CATEGORY_FILTER_ID: 'maintenance-category-filter',
  CATEGORY_FILTER_TEST_ID: 'maintenance-category-filter',
  CATEGORY_FILTER_ARIA_LABEL: 'Filter by Asset Category',
  ALL_CATEGORIES_LABEL: 'All Categories',
  ALL_STATUSES_LABEL: 'All Statuses',
  ALL_VALUE: 'All',
  RESET_BUTTON: 'Reset',
  RESET_BUTTON_TEST_ID: 'maintenance-reset-filters',
  SHOWING: 'Showing',
  OF: 'of',
  TICKETS: 'tickets',
  FILTERED_BADGE: '(Filtered)',
  STATUS_BADGE_PREFIX: 'Status: ',
  CATEGORY_BADGE_PREFIX: 'Category: ',
  ACTIVE_STATUS_BADGE_TEST_ID: 'active-status-badge',
  ACTIVE_CATEGORY_BADGE_TEST_ID: 'active-category-badge',
  STYLES: {
    CONTAINER:
      'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3',
    TOP_ROW: 'flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3',
    SEARCH_WRAPPER: 'relative flex-1 min-w-[220px]',
    SEARCH_ICON:
      'absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none',
    SEARCH_INPUT:
      'pl-9 pr-9 h-10 text-xs sm:text-sm bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 rounded-xl focus-visible:ring-primary/20',
    CLEAR_SEARCH_BUTTON:
      'absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors cursor-pointer',
    CLEAR_SEARCH_ICON: 'size-3.5',
    CONTROLS_ROW: 'flex flex-wrap sm:flex-nowrap items-center gap-2.5',
    SELECT_WRAPPER: 'w-full sm:w-44',
    SELECT_INPUT: 'h-10 text-xs sm:text-sm rounded-xl',
    RESET_BUTTON:
      'h-10 px-3.5 text-xs font-medium border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl shrink-0 gap-1.5 cursor-pointer shadow-2xs',
    RESET_ICON: 'size-3.5',
    STATUS_LINE:
      'flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 px-0.5 border-t border-slate-100 dark:border-slate-800/80',
    COUNT_WRAPPER: 'flex items-center gap-1.5 font-medium',
    COUNT_ICON: 'size-3.5 text-slate-400',
    COUNT_HIGHLIGHT: 'text-slate-800 dark:text-slate-200',
    FILTERED_BADGE: 'text-primary font-medium',
    ACTIVE_TAGS_WRAPPER: 'flex items-center gap-2 flex-wrap',
    ACTIVE_TAG_BADGE:
      'inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md',
    ACTIVE_TAG_ICON: 'size-3 text-slate-400',
  },
} as const;
