/**
 * @description: Constants, configuration values, and text strings for ActiveAllocationsToolbar component
 */

/**
 * Text strings, placeholders, and aria labels for ActiveAllocationsToolbar
 */
export const ACTIVE_ALLOCATIONS_TOOLBAR_TEXT = {
  SEARCH_PLACEHOLDER: 'Search by asset, employee, or department...',
  SEARCH_ARIA_LABEL: 'Search active allocations',
  CLEAR_SEARCH_ARIA_LABEL: 'Clear search input',
  ALLOCATION_SINGULAR: 'allocation',
  ALLOCATION_PLURAL: 'allocations',
  LIST_VIEW_LABEL: 'List View',
  LIST_VIEW_TITLE: 'Switch to List View',
  CARD_VIEW_LABEL: 'Card View',
  CARD_VIEW_TITLE: 'Switch to Card View',
} as const;

/**
 * Configuration values and test IDs for ActiveAllocationsToolbar
 */
export const ACTIVE_ALLOCATIONS_TOOLBAR_CONFIG = {
  FILTERING_TEXT: 'Filtering...',
  FILTER_MODE: 'allocations',
  VIEW_MODES: {
    LIST: 'list',
    CARD: 'card',
  },
  TEST_IDS: {
    FILTERING_INDICATOR: 'active-allocations-filtering-indicator',
    VIEW_SWITCHER: 'view-switcher',
  },
} as const;
