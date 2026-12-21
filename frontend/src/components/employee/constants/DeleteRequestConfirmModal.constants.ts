/**
 * @description: Constants, titles, button labels, and descriptions for DeleteRequestConfirmModal component
 */

export const DELETE_REQUEST_MODAL_TITLES = {
  TITLE: (itemTypeName: string): string => `Delete ${itemTypeName}`,
  DESCRIPTION: (requestId: string): string => `Permanently remove ${requestId} from your records.`,
  WARNING_TEXT: (itemTypeNameLower: string): string =>
    `Deleting this ${itemTypeNameLower} will completely remove it across the entire system—including from the Admin and Manager portals. Any related review queues, allocations, and maintenance tickets will be cleared. This action cannot be undone.`,
} as const;

export const DELETE_REQUEST_MODAL_BUTTONS = {
  CANCEL: 'Cancel',
  DELETING: 'Deleting...',
  CONFIRM: (itemTypeName: string): string => `Yes, Delete ${itemTypeName}`,
} as const;

export const DELETE_REQUEST_MODAL_LABELS = {
  ISSUE_REPORT: 'Issue Report',
  ASSET_REQUEST: 'Asset Request',
  HARDWARE_PREFIX: 'Hardware: ',
} as const;

export const DELETE_REQUEST_MODAL_WORKFLOW_MODES = {
  REPORT_ISSUE: 'REPORT_ISSUE',
} as const;

export const DELETE_REQUEST_MODAL_REQUEST_TYPES = {
  MAINTENANCE: 'MAINTENANCE',
  DAMAGE_REPORT: 'DAMAGE_REPORT',
} as const;

export const DELETE_REQUEST_MODAL_CONFIG = {
  CONFIRM_VARIANT: 'destructive',
  DATA_TEST_ID: 'delete-request-confirm-modal',
  CANCEL_TEST_ID: 'delete-request-cancel',
  CONFIRM_TEST_ID: 'delete-request-confirm',
} as const;
