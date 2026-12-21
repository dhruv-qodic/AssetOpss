/**
 * @description: Constants, messages, and titles for AssetTable component
 */

/**
 * Feedback and display messages for AssetTable states
 */
export const ASSET_TABLE_MESSAGES = {
  LOADING_TITLE: 'Loading assets...',
  LOADING_DESCRIPTION: 'Please wait while we retrieve the latest asset inventory.',
  ERROR_TITLE: 'Failed to load assets',
  EMPTY_TITLE: 'No assets found',
  EMPTY_DESCRIPTION:
    'No assets match your active search or filter criteria. Try clearing filters or add a new asset.',
  CLEAR_FILTERS: 'Clear filters',
  ADD_ASSET: 'Add Asset',
  NO_COLUMNS_TITLE: 'No columns currently visible.',
  NO_COLUMNS_DESCRIPTION: 'Use the Column Visibility button above to select columns to display.',
  HIDE_COLUMN_TITLE: (label: string): string => `Click to hide "${label}" column`,
  SELECT_ALL_PAGE_ARIA: 'Select all assets on current page',
  DESELECT_ALL_PAGE_ARIA: 'Deselect all assets on current page',
  SELECT_ROW_ARIA: (name: string): string => `Select ${name}`,
  DESELECT_ROW_ARIA: (name: string): string => `Deselect ${name}`,
} as const;

/**
 * Display modes for AssetTable
 */
export const ASSET_TABLE_MODES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
} as const;

/**
 * Translation namespaces and keys for AssetTable
 */
export const ASSET_TABLE_TRANSLATIONS = {
  NAMESPACE: 'asset',
  KEYS: {
    LOADING_TITLE: 'loading.title',
    LOADING_DESCRIPTION: 'loading.description',
    ERROR_TITLE: 'error.title',
    EMPTY_STATE_TITLE: 'emptyState.title',
    EMPTY_STATE_DESCRIPTION: 'emptyState.description',
    EMPTY_STATE_CLEAR_FILTERS: 'emptyState.clearFilters',
    ADD_ASSET: 'addAsset',
    CATEGORIES_PREFIX: 'categories.',
    LOCATIONS_PREFIX: 'locations.',
    BULK_DESELECT_ALL_PAGE: 'bulkActions.deselectAllCurrentPage',
    BULK_SELECT_ALL_PAGE: 'bulkActions.selectAllCurrentPage',
    BULK_DESELECT_ROW: 'bulkActions.deselectRow',
    BULK_SELECT_ROW: 'bulkActions.selectRow',
    COLUMNS_PREFIX: 'columns.',
  },
} as const;
