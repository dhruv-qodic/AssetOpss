/**
 * @description: Constants, labels, placeholders, translation keys, and configurations for AddAssetModal component
 */

export const ASSET_I18N_NAMESPACE = 'asset' as const;

export const ASSET_MODAL_MESSAGES = {
  CREATED_SUCCESS: 'Asset created successfully',
  UPDATED_SUCCESS: 'Asset updated successfully',
} as const;

export const ASSET_MODAL_TITLES = {
  ADD_ASSET: 'Add New Asset',
  EDIT_ASSET: 'Edit Asset',
  ADD_DESCRIPTION: 'Fill in the information below to register a new organization asset.',
  EDIT_DESCRIPTION_PREFIX: 'Update specifications and details for',
  getEditDescription: (assetId: string): string =>
    `Update specifications and details for ${assetId}`,
} as const;

export const ASSET_MODAL_LABELS = {
  ASSET_ID: 'Asset ID',
  ASSET_NAME: 'Asset Name',
  MODEL_SPECIFICATION: 'Model / Specification',
  SERIAL_NUMBER: 'Serial Number',
  CATEGORY: 'Category',
  STATUS: 'Status',
  LOCATION: 'Location',
  PURCHASE_DATE: 'Purchase Date',
  PURCHASE_COST: 'Purchase Cost ($)',
  COST: 'Purchase Cost ($)',
  WARRANTY_EXPIRY: 'Warranty Expiry',
  WARRANTY_DATE: 'Warranty Expiry',
  TECHNICAL_SPECS: 'Technical Specifications',
  NOTES_REMARKS: 'Notes / Remarks',
} as const;

export const ASSET_MODAL_PLACEHOLDERS = {
  ASSET_ID: 'A1010',
  NAME: 'e.g. Dell Laptop',
  MODEL: 'e.g. Latitude 5440, 27-inch',
  SERIAL_NUMBER: 'SN-078000',
  CATEGORY: 'Select a category',
  STATUS: 'Select a status',
  LOCATION: 'Select a location',
  PURCHASE_COST: '0.00',
  COST: '0.00',
  WARRANTY_EXPIRY: 'YYYY-MM-DD',
  WARRANTY_DATE: 'YYYY-MM-DD',
  SPEC_PROPERTY: 'Property (e.g. Processor, RAM)',
  SPEC_VALUE: 'Value (e.g. 16GB DDR5, M3 Pro)',
  NOTES: 'Additional inventory details or maintenance notes...',
} as const;

export const ASSET_MODAL_BUTTONS = {
  CANCEL: 'Cancel',
  CREATE_ASSET: 'Create Asset',
  SAVE_CHANGES: 'Save Changes',
  ADD_SPEC_FIELD: 'Add Spec Field',
  LOAD_PRESETS: 'Load Presets',
} as const;

export const ASSET_MODAL_STRINGS = {
  NO_SPECS_ADDED: 'No technical specifications added yet.',
  REMOVE_FIELD: 'Remove field',
  NOTES_HELPER: 'Any additional information that might be useful',
  DEFAULT_PROPERTY: 'Property',
} as const;

export const SPEC_PRESETS = {
  COMPUTERS: [
    { key: 'Processor', value: '' },
    { key: 'RAM', value: '' },
    { key: 'Storage', value: '' },
  ],
  MONITORS: [
    { key: 'Resolution', value: '' },
    { key: 'Refresh Rate', value: '' },
    { key: 'Panel', value: '' },
  ],
} as const;

export const ASSET_MODAL_CONFIG = {
  ASSET_ID_PREFIX: 'AST-',
  ASSET_ID_BASE_OFFSET: 1000,
  SERIAL_NUMBER_PREFIX: 'SN-0',
  SERIAL_NUMBER_MIN: 10000,
  SERIAL_NUMBER_RANGE: 90000,
  COST_MIN: 0,
  COST_STEP: '0.01',
  NOTES_ROWS: 2,
  EXCLUDED_STATUS: 'Maintenance',
} as const;

export const PRESET_CATEGORIES = {
  LAPTOP: 'Laptop',
  DESKTOP: 'Desktop',
  MONITOR: 'Monitor',
} as const;

export const ASSET_SESSION_ACTIONS = {
  CREATE_ASSET: 'create_asset',
  UPDATE_ASSET: 'update_asset',
} as const;

export const ASSET_MODAL_TRANSLATION_KEYS = {
  EDIT_TITLE: 'addModal.editTitle',
  CREATE_TITLE: 'addModal.createTitle',
  EDIT_SUBTITLE: 'addModal.editSubtitle',
  CREATE_SUBTITLE: 'addModal.createSubtitle',
  ASSET_ID_LABEL: 'addModal.assetIdLabel',
  NAME_LABEL: 'addModal.nameLabel',
  MODEL_SPECIFICATION: 'addModal.modelSpecification',
  SERIAL_NUMBER_LABEL: 'addModal.serialNumberLabel',
  CATEGORY_LABEL: 'addModal.categoryLabel',
  CATEGORY_PLACEHOLDER: 'addModal.categoryPlaceholder',
  STATUS_LABEL: 'addModal.statusLabel',
  STATUS_PLACEHOLDER: 'addModal.statusPlaceholder',
  LOCATION_LABEL: 'addModal.locationLabel',
  LOCATION_PLACEHOLDER: 'addModal.locationPlaceholder',
  PURCHASE_COST_LABEL: 'addModal.purchaseCostLabel',
  PURCHASE_COST_PLACEHOLDER: 'addModal.purchaseCostPlaceholder',
  PURCHASE_DATE_LABEL: 'addModal.purchaseDateLabel',
  WARRANTY_EXPIRY_LABEL: 'addModal.warrantyExpiryLabel',
  TECHNICAL_SPECS: 'addModal.technicalSpecs',
  ADD_SPEC_FIELD: 'addModal.addSpecField',
  NO_SPECS_ADDED: 'addModal.noSpecsAdded',
  LOAD_PRESETS: 'addModal.loadPresets',
  NOTES_LABEL: 'addModal.notesLabel',
  NOTES_PLACEHOLDER: 'addModal.notesPlaceholder',
  NOTES_HELPER: 'addModal.notesHelper',
  CANCEL_BUTTON: 'addModal.cancelButton',
  SAVE_CHANGES_BUTTON: 'addModal.saveChangesButton',
  CREATE_ASSET_BUTTON: 'addModal.createAssetButton',
  CATEGORY_PREFIX: 'categories.',
  STATUS_PREFIX: 'statuses.',
  LOCATION_PREFIX: 'locations.',
} as const;

/**
 * Generate formatted next asset ID
 * @param {number} count - Current assets count
 * @param {string[]} [existingIds] - Optional list of existing asset IDs to avoid collisions
 * @returns {string} Formatted next asset ID e.g. AST-1001
 */
export const generateNextAssetId = (count: number, existingIds: string[] = []): string => {
  const existingSet = new Set(existingIds.map((id) => id.toUpperCase()));
  let num = ASSET_MODAL_CONFIG.ASSET_ID_BASE_OFFSET + count + 1;
  let candidate = `${ASSET_MODAL_CONFIG.ASSET_ID_PREFIX}${num}`;
  while (existingSet.has(candidate.toUpperCase())) {
    num += 1;
    candidate = `${ASSET_MODAL_CONFIG.ASSET_ID_PREFIX}${num}`;
  }
  return candidate;
};

/**
 * Generate randomized serial number
 * @returns {string} Formatted serial number e.g. SN-012345
 */
export const generateRandomSerialNumber = (): string => {
  const randomSuffix = Math.floor(
    ASSET_MODAL_CONFIG.SERIAL_NUMBER_MIN + Math.random() * ASSET_MODAL_CONFIG.SERIAL_NUMBER_RANGE,
  );
  return `${ASSET_MODAL_CONFIG.SERIAL_NUMBER_PREFIX}${randomSuffix}`;
};
