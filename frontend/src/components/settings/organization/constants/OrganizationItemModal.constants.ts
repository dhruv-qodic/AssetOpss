/**
 * @description: Constants, validation rules, purpose descriptions, and test IDs for OrganizationItemModal component
 */
export const ORGANIZATION_ITEM_MODAL_MODES = {
  ADD: 'add',
  EDIT: 'edit',
} as const;

export const ORGANIZATION_ITEM_MODAL_SECTIONS = {
  CATEGORY: 'category',
  DEPARTMENT: 'department',
  LOCATION: 'location',
} as const;

export type OrganizationItemModalMode =
  (typeof ORGANIZATION_ITEM_MODAL_MODES)[keyof typeof ORGANIZATION_ITEM_MODAL_MODES];

export type OrganizationItemSectionKey =
  (typeof ORGANIZATION_ITEM_MODAL_SECTIONS)[keyof typeof ORGANIZATION_ITEM_MODAL_SECTIONS];

export const ORGANIZATION_ITEM_MODAL_CONSTANTS = {
  I18N_NAMESPACE: 'setting',
  I18N: {
    NAME: 'organizationLists.modal.name',
    CANCEL_BUTTON: 'common.cancel',
    SAVE_BUTTON: 'common.save',
    ADD_SUBMIT: 'organizationLists.modal.addSubmit',
    TITLE_ADD: 'organizationLists.modal.titleAdd',
    TITLE_EDIT: 'organizationLists.modal.titleEdit',
    DESC_ADD: 'organizationLists.modal.descAdd',
    DESC_EDIT: 'organizationLists.modal.descEdit',
    PLACEHOLDER: 'organizationLists.modal.placeholder',
    PURPOSE: {
      CATEGORY_ADD: 'organizationLists.modal.purpose.categoryAdd',
      CATEGORY_EDIT: 'organizationLists.modal.purpose.categoryEdit',
      DEPARTMENT_ADD: 'organizationLists.modal.purpose.departmentAdd',
      DEPARTMENT_EDIT: 'organizationLists.modal.purpose.departmentEdit',
      LOCATION_ADD: 'organizationLists.modal.purpose.locationAdd',
      LOCATION_EDIT: 'organizationLists.modal.purpose.locationEdit',
      DEFAULT_ADD: 'organizationLists.modal.purpose.defaultAdd',
      DEFAULT_EDIT: 'organizationLists.modal.purpose.defaultEdit',
    },
    ERRORS: {
      REQUIRED: 'organizationLists.modal.errors.required',
      MIN_LENGTH: 'organizationLists.modal.errors.minLength',
      MAX_LENGTH: 'organizationLists.modal.errors.maxLength',
      DUPLICATE: 'organizationLists.modal.errors.duplicate',
    },
  },
  MODES: ORGANIZATION_ITEM_MODAL_MODES,
  SECTIONS: ORGANIZATION_ITEM_MODAL_SECTIONS,
  VALIDATION: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    ERRORS: {
      REQUIRED: (sectionTitle: string): string => `${sectionTitle} name is required`,
      MIN_LENGTH: (sectionTitle: string, min = 2): string =>
        `${sectionTitle} name must be at least ${min} characters`,
      MAX_LENGTH: (sectionTitle: string, max = 50): string =>
        `${sectionTitle} name must not exceed ${max} characters`,
      DUPLICATE: (sectionTitle: string): string =>
        `A ${sectionTitle.toLowerCase()} with this name already exists`,
    },
  },
  LABELS: {
    NAME: 'Name',
    REQUIRED_ASTERISK: '*',
    CANCEL_BUTTON: 'Cancel',
    SAVE_BUTTON: 'Save Changes',
    ADD_BUTTON: (sectionTitle: string): string => `Add ${sectionTitle}`,
    SUBMIT_BUTTON: (mode: OrganizationItemModalMode, sectionTitle: string): string =>
      mode === 'add' ? `Add ${sectionTitle}` : 'Save Changes',
    TITLE: (mode: OrganizationItemModalMode, sectionTitle: string): string =>
      mode === 'add' ? `Add ${sectionTitle}` : `Edit ${sectionTitle}`,
    DESCRIPTION: (mode: OrganizationItemModalMode, sectionTitle: string): string =>
      mode === 'add'
        ? `Enter a title for the new ${sectionTitle.toLowerCase()} option.`
        : `Update the label for this ${sectionTitle.toLowerCase()}.`,
    PLACEHOLDER: (sectionTitle: string): string => `e.g. ${sectionTitle}`,
    CHARACTER_COUNT: (length: number, max = 50): string => `${length}/${max}`,
  },
  PURPOSE: {
    CATEGORY_ADD:
      'Categories help classify and track equipment types throughout active inventory, filter menus, and reports. New categories will immediately become available in all category dropdowns.',
    CATEGORY_EDIT:
      'Renaming this category will immediately update all associated assets, maintenance records, and filter menus across the entire system.',
    DEPARTMENT_ADD:
      'Departments represent organizational units and functional teams. New departments will immediately become available in employee records, allocation assignments, and department filters.',
    DEPARTMENT_EDIT:
      'Renaming this department will immediately update all associated employees, assigned equipment records, and filter menus across the entire system.',
    LOCATION_ADD:
      'Office locations represent branches, campuses, and physical sites. New locations will immediately become available in asset registrations, employee assignments, and location filters.',
    LOCATION_EDIT:
      'Renaming this location will immediately update all associated assets, employee rosters, and filter menus across the entire system.',
    DEFAULT_ADD: (sectionTitle: string): string =>
      `Configure a new ${sectionTitle.toLowerCase()} to organize and filter organization records.`,
    DEFAULT_EDIT: (sectionTitle: string): string =>
      `Update the name of this ${sectionTitle.toLowerCase()} across your workspace settings.`,
  },
  TEST_IDS: {
    MODAL: 'org-item-modal',
    PURPOSE: 'org-item-modal-purpose',
    ERROR_MESSAGE: 'org-item-error-message',
    INPUT_ID: 'org-item-input',
  },
} as const;
