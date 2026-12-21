/**
 * @description: Constants, configuration values, and text strings for AllocationRowActions component
 */

/**
 * Action button text, titles, and notification generators for allocation table rows
 */
export const ALLOCATION_ROW_ACTIONS_TEXT = {
  ARIA_LABEL: 'Allocation actions',
  ASSET_DETAILS: 'Asset Details',
  DEALLOCATE_RETURN: 'Deallocate / Return',
  REALLOCATE_ASSET: 'Reallocate Asset',
  STATUS_ALLOCATED: 'Allocated',
  getToastDeallocated: (assetName: string) => `Asset "${assetName}" deallocated successfully`,
} as const;

/**
 * Action identifier keys and dropdown menu configs
 */
export const ALLOCATION_ROW_ACTIONS_CONFIG = {
  SESSION_ACTIONS: {
    DEALLOCATE: 'deallocate',
    REALLOCATE: 'reallocate',
  },
  MENU_ID_PREFIX: 'allocation-actions-menu-',
  DROPDOWN_HEIGHT: 180,
} as const;

/**
 * Translation namespaces and keys for AllocationRowActions
 */
export const ALLOCATION_ROW_ACTIONS_TRANSLATIONS = {
  NAMESPACE: 'allocation',
  KEYS: {
    TOAST_DEALLOCATED_SUCCESS: 'toasts.deallocatedSuccess',
    ACTION_ASSET_DETAILS: 'actions.assetDetails',
    ACTION_DEALLOCATE_RETURN: 'actions.deallocateReturn',
    ACTION_REALLOCATE_ASSET: 'actions.reallocateAsset',
  },
} as const;
