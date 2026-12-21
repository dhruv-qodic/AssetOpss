/**
 * @description: Constants, configuration values, and text strings for AssetListPage page
 */
export const ASSET_LIST_PAGE_CONSTANTS = {
  I18N_NAMESPACE: 'asset',
  VIEW_MODES: {
    TABLE: 'table' as const,
    VIRTUALIZED: 'virtualized' as const,
    TREE: 'tree' as const,
  },
  DEBOUNCE_DELAY: 300,
  WARRANTY_FILTERS: {
    ENDING_SOON: '30-days' as const,
    EXPIRED: 'expired' as const,
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    PAGE_SIZE: 10,
    ENTITY_LABEL_KEY: 'toolbar.assetsPlural',
    DEFAULT_ENTITY_LABEL: 'assets',
    ENTITY_LABEL: 'assets',
  },
  ROUTES: {
    ACTIVE_ALLOCATIONS: '/allocations/active' as const,
  },
} as const;
