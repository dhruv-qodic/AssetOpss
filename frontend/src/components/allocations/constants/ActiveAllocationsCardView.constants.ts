/**
 * @description: Constants, configuration values, and text strings for ActiveAllocationsCardView component
 */

/**
 * Fallback and default display values for active allocation cards
 */
export const ACTIVE_ALLOCATIONS_CARD_DEFAULTS = {
  INITIALS: 'UN',
  DATE: 'May 10, 2024',
  EMPLOYEE_NAME: 'Unassigned Staff',
  DEPARTMENT: 'IT',
  EMPLOYEE_CODE: 'EMP-100',
  ID_PREFIX: 'AL',
  STATUS_ACTIVE: 'Active',
} as const;

/**
 * Action labels and toast notification generators for active allocation cards
 */
export const ACTIVE_ALLOCATIONS_CARD_ACTIONS = {
  QR_CODE_LABEL: 'QR Code',
  QR_CODE_TITLE: 'View Asset QR Code & Details',
  REALLOCATE_TITLE: 'Reallocate Asset',
  DEALLOCATE_TITLE: 'Deallocate / Return Hardware',
  getToastReturned: (assetName: string) => `Asset "${assetName}" returned/deallocated`,
} as const;

/**
 * Category names for selecting card icons
 */
export const ACTIVE_ALLOCATIONS_CARD_CATEGORIES = {
  LAPTOP: 'Laptop',
  MOBILE: 'Mobile',
  MONITOR: 'Monitor',
  DESKTOP: 'Desktop',
  ACCESSORIES: 'Accessories',
} as const;

/**
 * Navigation routes for card links
 */
export const ACTIVE_ALLOCATIONS_CARD_ROUTES = {
  ASSETS: '/assets',
  EMPLOYEES: '/employees',
} as const;

/**
 * Test ID selectors for ActiveAllocationsCardView testing
 */
export const ACTIVE_ALLOCATIONS_CARD_TEST_IDS = {
  CONTAINER: 'active-allocations-card-view',
  CARD_PREFIX: 'active-allocation-card-',
} as const;
