/**
 * @description: Constants, action labels, titles, and toast messages for AssetRowActions component
 */

/**
 * Dropdown menu titles and aria labels
 */
export const ASSET_ROW_ACTIONS_TITLES = {
  ASSET_ACTIONS: 'Asset actions',
} as const;

/**
 * Action item button labels
 */
export const ASSET_ROW_ACTIONS_LABELS = {
  ASSET_DETAILS: 'Asset Details',
  EDIT_ASSET: 'Edit Asset',
  DEALLOCATE_ASSET: 'Deallocate Asset',
  ALLOCATE_TO_EMPLOYEE: 'Allocate to Employee',
  MARK_AVAILABLE: 'Mark Available',
  MARK_MAINTENANCE: 'Mark Maintenance',
  DELETE_ASSET: 'Delete Asset',
} as const;

/**
 * Toast feedback messages for row actions
 */
export const ASSET_ROW_ACTIONS_MESSAGES = {
  MARKED_UNDER_MAINTENANCE: (name: string): string => `Asset "${name}" marked under maintenance`,
  MARKED_AS_AVAILABLE: (name: string): string => `Asset "${name}" marked as available`,
  DEALLOCATED_SUCCESS: (name: string): string => `Asset "${name}" deallocated successfully`,
  MAINTENANCE_TICKET_CANCELLED: (ticketId: string): string =>
    `Maintenance ticket ${ticketId} cancelled. Asset status reverted.`,
} as const;

/**
 * Permissions required for row actions
 */
export const ASSET_ROW_ACTIONS_PERMISSIONS = {
  EDIT_ASSET: 'EDIT_ASSET',
  DELETE_ASSET: 'DELETE_ASSET',
  ALLOCATE_ASSET: 'ALLOCATE_ASSET',
} as const;

/**
 * Configuration defaults for AssetRowActions
 */
export const ASSET_ROW_ACTIONS_CONFIG = {
  DROPDOWN_HEIGHT: 220,
  MENU_ID_PREFIX: 'asset-actions-menu-',
  SESSION_ACTIONS: {
    EDIT_MODAL: 'open_edit_modal',
    ALLOCATE_MODAL: 'open_allocate_modal',
    DEALLOCATE: 'deallocate',
    MAINTENANCE: 'maintenance',
  },
  STATUSES: {
    MAINTENANCE: 'Maintenance',
    AVAILABLE: 'Available',
    ALLOCATED: 'Allocated',
    LOST: 'Lost',
    RETIRED: 'Retired',
  },
  TICKET_STATUSES: {
    CANCELLED: 'Cancelled',
    COMPLETED: 'Completed',
  },
} as const;

/**
 * Translation namespaces and keys for AssetRowActions
 */
export const ASSET_ROW_ACTIONS_TRANSLATIONS = {
  NAMESPACE: 'asset',
  KEYS: {
    ACTION_VIEW_DETAILS: 'actions.viewDetails',
    ACTION_EDIT: 'actions.edit',
    ACTION_DEALLOCATE: 'actions.deallocate',
    ACTION_ALLOCATE: 'actions.allocate',
    ACTION_MARK_AVAILABLE: 'actions.markAvailable',
    ACTION_MARK_MAINTENANCE: 'actions.markMaintenance',
    ACTION_DELETE: 'actions.delete',
  },
} as const;
