/**
 * @description: Constants, labels, placeholders, translation keys, and configurations for AllocateAssetModal component
 */

export const ALLOCATE_ASSET_I18N_NAMESPACES = {
  ASSET: 'asset',
  ALLOCATION: 'allocation',
  EMPLOYEE: 'employee',
} as const;

export const ALLOCATE_ASSET_TRANSLATION_KEYS = {
  TITLE: 'allocateModal.title',
  SUBTITLE: 'allocateModal.subtitle',
  SELECT_ASSET_LABEL: 'allocateModal.selectAssetLabel',
  SELECT_ASSET_PLACEHOLDER: 'allocateModal.selectAssetPlaceholder',
  SELECT_EMPLOYEE_LABEL: 'allocateModal.selectEmployeeLabel',
  SELECT_EMPLOYEE_PLACEHOLDER: 'allocateModal.selectEmployeePlaceholder',
  AVAILABLE_SUFFIX: 'allocateModal.availableSuffix',
  PERSONNEL_SUFFIX: 'allocateModal.personnelSuffix',
  NO_AVAILABLE_ASSETS: 'allocateModal.noAvailableAssets',
  NO_MATCHING_ASSETS: 'allocateModal.noMatchingAssets',
  NO_MATCHING_EMPLOYEES: 'allocateModal.noMatchingEmployees',
  CANCEL_BUTTON: 'allocateModal.cancelButton',
  SUBMIT_BUTTON: 'allocateModal.submitButton',
  ALLOCATING_PREFIX: 'allocateModal.allocatingPrefix',
  READY_TO_ALLOCATE: 'allocateModal.readyToAllocate',
  TOAST_ALLOCATED: 'toasts.allocated',
  CATEGORY_PREFIX: 'categories.',
  LOCATION_PREFIX: 'locations.',
  STATUS_PREFIX: 'statuses.',
  DEPARTMENT_PREFIX: 'departments.',
} as const;

export const ALLOCATE_ASSET_STATUSES = {
  AVAILABLE: 'Available',
  ALLOCATED: 'Allocated',
  LOST: 'Lost',
  RETIRED: 'Retired',
  REJECTED: 'rejected',
} as const;

export const ALLOCATE_ASSET_SESSION_ACTIONS = {
  ALLOCATE_ASSET: 'allocate_asset',
} as const;

export const ALLOCATE_ASSET_DEFAULTS = {
  ADMIN_ACTOR_NAME: 'IT Administrator',
  AVATAR_INITIAL: 'U',
} as const;

export const ALLOCATE_ASSET_REQUEST_STATUSES = {
  RESOLVED: 'RESOLVED',
  REJECTED: 'REJECTED',
  COMPLETED: 'COMPLETED',
} as const;

export const ALLOCATE_ASSET_TITLES = {
  MODAL_TITLE: 'Allocate Asset to Employee',
  MODAL_DESCRIPTION:
    'Select an available organization asset on the left and assign it to an employee on the right.',
} as const;

export const ALLOCATE_ASSET_LABELS = {
  AVAILABLE_ASSETS: 'Available Assets',
  AVAILABLE_SUFFIX: 'Available',
  SELECTED_ASSETS: 'Selected Assets',
  SELECTED_SUFFIX: 'Selected',
  EMPLOYEES: 'Employees',
  PERSONNEL_SUFFIX: 'Personnel',
  ALLOCATING_PREFIX: 'Allocating:',
  READY_TO_ALLOCATE: 'Ready to Allocate',
  ASSETS_COUNT: (count: number) => `${count} Assets`,
} as const;

export const ALLOCATE_ASSET_PLACEHOLDERS = {
  SEARCH_ASSETS: 'Search available assets by name, ID, category, or location...',
  SEARCH_EMPLOYEES: 'Search employee by name, ID, position, or department...',
} as const;

export const ALLOCATE_ASSET_MESSAGES = {
  NO_AVAILABLE_ASSETS: 'No available assets found to allocate.',
  NO_MATCHING_ASSETS: 'No matching available assets found.',
  NO_MATCHING_EMPLOYEES: 'No matching active employees found.',
  ALLOCATE_SUCCESS: (assetName: string, employeeName: string) =>
    `Allocated ${assetName} to ${employeeName}`,
  BULK_ALLOCATE_SUCCESS: (count: number, name: string) =>
    `Successfully allocated ${count} assets to ${name}`,
  REQUISITION_RESOLVED_NOTE: (assets: string, employeeName: string) =>
    `Hardware asset ${assets} allocated to ${employeeName}. Requisition resolved.`,
} as const;

export const ALLOCATE_ASSET_BUTTONS = {
  CANCEL: 'Cancel',
  ALLOCATE: 'Allocate Asset',
  ALLOCATING_SINGLE: 'Allocating asset...',
  ALLOCATING_BULK: 'Allocating assets...',
  ALLOCATE_BULK: (count: number) => `Allocate ${count} Assets`,
} as const;
