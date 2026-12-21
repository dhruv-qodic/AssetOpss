/**
 * @description: Constants, titles, placeholders, and buttons for AssetHeader component
 */

/**
 * Header titles for AssetHeader
 */
export const ASSET_HEADER_TITLES = {
  PAGE_TITLE: 'Assets Management',
  PAGE_SUBTITLE: "Manage your company's assets with ease",
} as const;

/**
 * Search input placeholders
 */
export const ASSET_HEADER_PLACEHOLDERS = {
  SEARCH_KEYWORD: 'Search keyword...',
} as const;

/**
 * Accessibility aria labels for header inputs
 */
export const ASSET_HEADER_ARIA = {
  SEARCH_ASSETS: 'Search assets',
  CLEAR_SEARCH: 'Clear search',
} as const;

/**
 * Button labels and title tooltips
 */
export const ASSET_HEADER_BUTTONS = {
  ADD_ASSET: 'Add Asset',
  IMPORT: 'Import',
  EXPORT: 'Export',
  EXPORT_SELECTED: 'Export Selected',
  EXPORTING: 'Exporting...',
  EXPORT_TITLE: 'Export filtered assets to Excel',
  EXPORT_SELECTED_TITLE: (count: number) =>
    `Export ${count} selected asset${count === 1 ? '' : 's'} to Excel`,
} as const;

/**
 * Toast and alert notification messages
 */
export const ASSET_HEADER_MESSAGES = {
  NO_ASSETS_TO_EXPORT: 'No assets to export. Clear or adjust your filters and try again.',
  EXPORT_SUCCESS: (count: number, _filename?: string) =>
    `Successfully exported ${count} asset${count === 1 ? '' : 's'}.`,
  EXPORT_FAILED: 'Failed to export assets to Excel. Please try again.',
} as const;

/**
 * Permissions required for header actions
 */
export const ASSET_HEADER_PERMISSIONS = {
  CREATE_ASSET: 'CREATE_ASSET',
  VIEW_ASSETS: 'VIEW_ASSETS',
} as const;
