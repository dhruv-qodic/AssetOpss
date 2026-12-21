/**
 * @description: Constants, titles, labels, and options for AssetFilterDropdown component
 */

export interface CostPreset {
  label: string;
  min: number | null;
  max: number | null;
}

export const ASSET_FILTER_DROPDOWN_TITLES = {
  FILTER_BUTTON: 'Filter',
  FILTERS_HEADING: 'Filters',
  SELECTED_SUFFIX: 'Selected',
  CATEGORY_TAB: 'Category',
  STATUS_TAB: 'Status',
  DEPARTMENT_TAB: 'Department',
  LOCATION_TAB: 'Location',
  WARRANTY_TAB: 'Warranty',
  COST_RANGE_TAB: 'Cost Range',
  SAVED_PRESETS_TAB: 'Saved Presets',
  ASSET_CATEGORIES_SECTION: 'Asset Categories',
  ASSET_STATUS_SECTION: 'Asset Status',
  DEPARTMENT_SECTION: 'Department',
  ASSET_LOCATION_SECTION: 'Asset Location',
  WARRANTY_SECTION: 'Warranty Expiry',
  ALL_WARRANTIES: 'All Warranties',
  CLEAR_WARRANTY: 'Clear warranty filter',
  PURCHASE_COST_SECTION: 'Purchase Cost Range ($)',
  QUICK_PRESET_RANGE: 'Quick Preset Range',
  SAVED_PRESETS_SECTION: 'Saved Filter Presets',
  NO_SAVED_PRESETS_TITLE: 'No saved presets yet',
  NO_SAVED_PRESETS_DESC: 'Choose your filter criteria and click "Save Preset" to reuse anytime.',
} as const;

export interface WarrantyFilterOption {
  id: string;
  value: '30-days' | '60-days' | '90-days' | 'expired';
  label: string;
  description: string;
}

export const WARRANTY_FILTER_OPTIONS: WarrantyFilterOption[] = [
  {
    id: 'warranty-30',
    value: '30-days',
    label: 'Expiring in 30 Days',
    description: 'Within next 30 days',
  },
  {
    id: 'warranty-60',
    value: '60-days',
    label: 'Expiring in 60 Days',
    description: 'Within next 60 days',
  },
  {
    id: 'warranty-90',
    value: '90-days',
    label: 'Expiring in 90 Days',
    description: 'Within next 90 days',
  },
  {
    id: 'warranty-expired',
    value: 'expired',
    label: 'Expired',
    description: 'Warranty date has passed',
  },
];

export const ASSET_FILTER_DROPDOWN_BUTTONS = {
  SAVE_PRESET: 'Save Preset',
  SAVE_CURRENT: 'Save Current',
  SELECT_ALL: 'Select All',
  CLEAR: 'Clear',
  RESET_COST: 'Reset Cost',
  APPLY: 'Apply',
  RESET: 'Reset',
  RESET_ALL_FILTERS: 'Reset all filters',
  CANCEL: 'Cancel',
  DELETE_PRESET_TITLE: 'Delete preset',
  CLOSE_TITLE: 'Close',
} as const;

export const ASSET_FILTER_DROPDOWN_PLACEHOLDERS = {
  MIN_COST: '0',
  MAX_COST: '5000',
} as const;

export const ASSET_FILTER_DROPDOWN_MESSAGES = {
  RESET_SUCCESS: 'Filters reset',
  PRESET_SAVED_PREFIX: 'Filter preset "',
  PRESET_SAVED_SUFFIX: '" saved',
  APPLIED_PRESET_PREFIX: 'Applied preset "',
  APPLIED_PRESET_SUFFIX: '"',
  DELETED_PRESET_PREFIX: 'Deleted preset "',
  DELETED_PRESET_SUFFIX: '"',
} as const;

export const ASSET_FILTER_DROPDOWN_TOOLTIPS = {
  ALLOCATIONS_TRIGGER: 'Filter Active Allocations',
  ASSETS_TRIGGER: 'Open Asset Filters',
  ALLOCATIONS_ARIA: 'Filter active allocations',
  ASSETS_ARIA: 'Open Asset Filters',
} as const;
