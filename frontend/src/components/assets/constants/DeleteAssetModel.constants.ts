/**
 * @description: Constants, labels, descriptions, and messages for DeleteAssetModal component
 */

/**
 * Modal titles and warning descriptions
 */
export const DELETE_ASSET_TITLES = {
  MODAL_TITLE: 'Delete Asset',
  MODAL_DESCRIPTION: 'Are you sure you want to remove this asset?',
  WARNING_TEXT:
    'This action cannot be undone. All assignment logs and status records for this asset will be permanently removed.',
} as const;

/**
 * Field labels displayed in confirmation modal
 */
export const DELETE_ASSET_LABELS = {
  CATEGORY: 'Category',
  SERIAL: 'Serial',
} as const;

/**
 * Button labels for deletion confirmation
 */
export const DELETE_ASSET_BUTTONS = {
  CANCEL: 'Cancel',
  DELETE: 'Delete Asset',
} as const;

/**
 * Feedback messages for asset deletion
 */
export const DELETE_ASSET_MESSAGES = {
  DELETE_SUCCESS: (name: string): string => `Asset "${name}" deleted successfully`,
} as const;

/**
 * Session validation actions for deletion
 */
export const DELETE_ASSET_SESSION_ACTIONS = {
  DELETE_ASSET: 'delete_asset',
} as const;
