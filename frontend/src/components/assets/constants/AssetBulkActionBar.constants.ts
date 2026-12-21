import type { AssetStatus } from '@/types/asset';

/**
 * @description: Constants and default messages for the AssetBulkActionBar component
 */

/**
 * Action labels and feedback messages for bulk operations
 */
export const ASSET_BULK_ACTION_MESSAGES = {
  SELECTED_COUNT_SINGULAR: '1 asset selected',
  SELECTED_COUNT_PLURAL: (count: number) => `${count} assets selected`,
  CLEAR_SELECTION: 'Clear Selection',
  EXPORT_SELECTED: 'Export Selected',
  ALLOCATE_SELECTED: 'Allocate',
  ALLOCATE_STATUS_ERROR:
    'The selected asset must be available and is currently allocated or unavailable.',
  ALLOCATE_STATUS_ERROR_PLURAL:
    'Selected assets must be available and are currently allocated or unavailable.',
  DEALLOCATE_SELECTED: 'Deallocate',
  DEALLOCATE_STATUS_ERROR: 'The selected asset must have an Allocated status to be deallocated.',
  DEALLOCATE_STATUS_ERROR_PLURAL:
    'Selected assets must all have an Allocated status to be deallocated.',
  DEALLOCATE_SUCCESS: (count: number) =>
    `Successfully deallocated ${count} asset${count > 1 ? 's' : ''}`,
  DEALLOCATE_FAILED: 'Failed to deallocate selected assets. Please try again.',
  MAINTENANCE_SELECTED: 'Maintenance',
  DELETE_SELECTED: 'Delete',
  CHANGE_STATUS: 'Change Status',
  RETIRE_SELECTED: 'Retire',
  RETIRE_SUCCESS: (count: number) => `Successfully retired ${count} asset${count > 1 ? 's' : ''}`,
  RETIRE_FAILED: 'Failed to retire selected assets. Please try again.',
  NO_RETIRE_PERMISSION: 'You do not have permission to retire assets',
  STATUS_UPDATE_SUCCESS: (count: number, status: string) =>
    `Successfully updated ${count} asset${count > 1 ? 's' : ''} to ${status}`,
  STATUS_UPDATE_FAILED: 'Failed to update asset status. Please try again.',
  NO_PERMISSION: 'You do not have permission to change asset status',
  SELECT_ALL_PAGE: 'Select all on current page',
  DESELECT_ALL_PAGE: 'Deselect all on current page',
  SELECT_ROW: (name: string) => `Select ${name}`,
  DESELECT_ROW: (name: string) => `Deselect ${name}`,
  DELETE_CONFIRM_TITLE: (count: number) =>
    count === 1 ? 'Delete 1 Asset' : `Delete ${count} Assets`,
  DELETE_CONFIRM_DESCRIPTION: (count: number) =>
    `Are you sure you want to permanently delete ${count} selected asset${count > 1 ? 's' : ''}?`,
  DELETE_WARNING:
    'This action cannot be undone. All asset records and historical associations will be permanently removed.',
  DELETE_SUCCESS: (count: number) => `Successfully deleted ${count} asset${count > 1 ? 's' : ''}`,
  DELETE_FAILED: 'Failed to delete selected assets. Please try again.',
  NO_DELETE_PERMISSION: 'You do not have permission to delete assets',
  CONFIRM_DELETE_BUTTON: (count: number) =>
    count === 1 ? 'Delete 1 Asset' : `Delete ${count} Assets`,
  CANCEL_DELETE_BUTTON: 'Cancel',
} as const;

/**
 * @description: Supported asset status options for bulk actions (Allocated, Maintenance, and Lost are excluded)
 */
export const BULK_STATUS_OPTIONS: AssetStatus[] = ['Available', 'Retired'];

/**
 * Roles permitted for bulk status changes
 */
export const ASSET_BULK_ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
} as const;

/**
 * Permissions required for bulk operations
 */
export const ASSET_BULK_PERMISSIONS = {
  EDIT_ASSET: 'EDIT_ASSET',
  DELETE_ASSET: 'DELETE_ASSET',
} as const;
