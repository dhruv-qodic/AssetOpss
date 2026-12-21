/**
 * @description: Constants, labels, messages, and button text for AssetQrModal component
 */

export const ASSET_QR_TITLES = {
  MODAL_TITLE: 'Asset QR Code',
  SCAN_HINT: 'Scan to navigate directly to this asset page',
} as const;

export const ASSET_QR_LABELS = {
  SERIAL: 'Serial',
  DIRECT_URL: 'Direct Asset URL',
  FORMAT_PREFIX: 'Format:',
  COPIED: 'Copied',
  COPY: 'Copy',
  REFRESH: 'Refresh',
  OPEN_DETAIL_PAGE: 'Open Asset Detail Page',
} as const;

export const ASSET_QR_BUTTONS = {
  DOWNLOAD_QR: 'Download QR Code',
  CHECK_IN: 'Return Asset',
  CHECK_OUT: 'Allocate Asset',
  RETURN_ASSET: 'Return Asset',
  ALLOCATE_ASSET: 'Allocate Asset',
} as const;

export const ASSET_QR_MESSAGES = {
  COPIED_SUCCESS: 'Asset link copied to clipboard',
  COPIED_ERROR: 'Failed to copy link to clipboard',
  DOWNLOAD_SUCCESS: (id: string): string => `QR Code downloaded for ${id}`,
  DOWNLOAD_ERROR: 'Failed to download QR code',
  CANVAS_ERROR: 'Could not generate QR code image',
  REFRESHED_INFO: 'QR Code refreshed',
  CHECK_IN_SUCCESS: (name: string): string => `${name} has been returned to inventory`,
  CHECK_IN_ERROR: 'Failed to return asset',
  NOT_AVAILABLE_TO_MOVE: (status: string): string =>
    `This asset is currently ${status === 'Maintenance' ? 'in Maintenance' : status} and is not available to move.`,
} as const;

export const ASSET_QR_PERMISSIONS = {
  ALLOCATE_ASSET: 'ALLOCATE_ASSET',
} as const;

export const ASSET_QR_SESSION_ACTIONS = {
  DEALLOCATE_ASSET: 'deallocate_asset',
} as const;

export const ASSET_QR_ARIA = {
  CHECK_IN: 'Return asset / Deallocate to inventory',
  CHECK_OUT: 'Allocate asset to employee',
} as const;

export const ASSET_QR_STATUSES = {
  AVAILABLE: 'Available',
  ALLOCATED: 'Allocated',
  MAINTENANCE: 'Maintenance',
  RETIRED: 'Retired',
  LOST: 'Lost',
} as const;

export const ASSET_QR_TRANSLATION_KEYS = {
  ASSET: 'asset',
  TITLE: 'qrModal.title',
  DOWNLOAD_BUTTON: 'qrModal.downloadButton',
  COPY_PAYLOAD: 'qrModal.copyPayload',
  VIEW_DETAILS: 'actions.viewDetails',
  CATEGORY: 'columns.category',
  SERIAL_NUMBER: 'columns.serialNumber',
  TOAST_CHECKED_IN: 'toasts.checkedIn',
  CATEGORY_PREFIX: 'categories.',
} as const;

export const ASSET_QR_ELEMENT_IDS = {
  CANVAS_ID: (assetId: string) => `qr-canvas-${assetId}`,
  DOWNLOAD_FILE_NAME: (assetId: string) => `qrcode-${assetId}`,
} as const;

export const ASSET_QR_PATHS = {
  DETAIL_PAGE: (assetId: string) => `/assets/${assetId}?scan=true`,
} as const;

export const ASSET_QR_FORMATS = {
  URL: 'url',
  JSON: 'json',
} as const;

export type QrFormat = (typeof ASSET_QR_FORMATS)[keyof typeof ASSET_QR_FORMATS];
