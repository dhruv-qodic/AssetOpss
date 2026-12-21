/**
 * @description: Constants, configuration values, and text strings for OrganizationListPage page
 */
export {
  DEFAULT_CATEGORIES,
  DEFAULT_LOCATIONS,
  DEFAULT_DEPARTMENTS,
  type OrganizationListItem,
  type OrganizationListSection,
} from '@/constant/organization.constants';

export const ORGANIZATION_LIST_PAGE_CONSTANTS = {
  I18N_NAMESPACE: 'setting',
  MODES: {
    ADD: 'add',
    EDIT: 'edit',
  },
  SECTIONS: {
    CATEGORY: 'category',
    LOCATION: 'location',
    DEPARTMENT: 'department',
  },
  DEFAULTS: {
    FALLBACK_ITEM: 'Item',
    FALLBACK_SECTION_LOWER: 'item',
    CARDS: {
      CATEGORY: {
        TITLE: 'Asset Categories',
        SUBTITLE: 'Manage asset categories used in filters and forms.',
        SEARCH_PLACEHOLDER: 'Search categories...',
        ADD_BUTTON: 'Add Category',
        SINGULAR: 'Category',
      },
      LOCATION: {
        TITLE: 'Office Locations',
        SUBTITLE: 'Manage office locations used in filters and reports.',
        SEARCH_PLACEHOLDER: 'Search locations...',
        ADD_BUTTON: 'Add Location',
        SINGULAR: 'Location',
      },
      DEPARTMENT: {
        TITLE: 'Departments',
        SUBTITLE: 'Manage departments used in filters and reports.',
        SEARCH_PLACEHOLDER: 'Search departments...',
        ADD_BUTTON: 'Add Department',
        SINGULAR: 'Department',
      },
    },
    TOAST: {
      ITEM_ADDED: (section: string, name: string): string => `${section} "${name}" added`,
      ITEM_UPDATED: (section: string): string => `${section} updated`,
      ITEM_DELETED: (section: string, name: string): string => `${section} "${name}" deleted`,
      RESET_SUCCESS: 'Organization lists reset to defaults',
    },
  },
  I18N: {
    TITLE: 'organizationLists.title',
    DESCRIPTION: 'organizationLists.description',
    RESET_BUTTON_LABEL: 'organizationLists.resetButton',
    INFO_BANNER_TEXT: 'organizationLists.infoBanner',
    BREADCRUMB_HOME: 'organizationLists.breadcrumbs.home',
    BREADCRUMB_SETTINGS: 'organizationLists.breadcrumbs.settings',
    BREADCRUMB_CURRENT: 'organizationLists.breadcrumbs.current',
    CARDS: {
      CATEGORY: {
        TITLE: 'organizationLists.cards.category.title',
        SUBTITLE: 'organizationLists.cards.category.subtitle',
        SEARCH_PLACEHOLDER: 'organizationLists.cards.category.searchPlaceholder',
        ADD_BUTTON: 'organizationLists.cards.category.addButton',
        SINGULAR: 'organizationLists.cards.category.singular',
      },
      LOCATION: {
        TITLE: 'organizationLists.cards.location.title',
        SUBTITLE: 'organizationLists.cards.location.subtitle',
        SEARCH_PLACEHOLDER: 'organizationLists.cards.location.searchPlaceholder',
        ADD_BUTTON: 'organizationLists.cards.location.addButton',
        SINGULAR: 'organizationLists.cards.location.singular',
      },
      DEPARTMENT: {
        TITLE: 'organizationLists.cards.department.title',
        SUBTITLE: 'organizationLists.cards.department.subtitle',
        SEARCH_PLACEHOLDER: 'organizationLists.cards.department.searchPlaceholder',
        ADD_BUTTON: 'organizationLists.cards.department.addButton',
        SINGULAR: 'organizationLists.cards.department.singular',
      },
    },
    TOAST: {
      ITEM_ADDED: 'organizationLists.toast.itemAdded',
      ITEM_UPDATED: 'organizationLists.toast.itemUpdated',
      ITEM_DELETED: 'organizationLists.toast.itemDeleted',
      RESET_SUCCESS: 'organizationLists.toast.resetSuccess',
    },
    RESET_MODAL: {
      TITLE: 'organizationLists.resetModal.title',
      DESCRIPTION: 'organizationLists.resetModal.description',
      CONFIRM_LABEL: 'organizationLists.resetModal.confirmLabel',
    },
    DELETE_MODAL: {
      TITLE: 'organizationLists.deleteModal.title',
      DESCRIPTION: 'organizationLists.deleteModal.description',
      CONFIRM_LABEL: 'common.delete',
    },
  },
  CARD_TEST_ID_KEYS: {
    CATEGORY: 'Asset Categories',
    LOCATION: 'Office Locations',
    DEPARTMENT: 'Departments',
  },
  TITLE: 'Organization Lists',
  DESCRIPTION: 'Manage the values used across assets, employees, and reports.',
  RESET_BUTTON_LABEL: 'Reset to defaults',
  INFO_BANNER_TEXT: 'Organization values will update across all dropdowns and filters immediately.',
  BREADCRUMBS: {
    HOME: 'Home',
    SETTINGS: 'Settings',
    CURRENT: 'Organization Lists',
  },
  RESET_MODAL: {
    TITLE: 'Reset to defaults?',
    DESCRIPTION:
      'Are you sure you want to reset all categories, office locations, and departments back to their system default values? Custom entries will be removed.',
    CONFIRM_LABEL: 'Reset Defaults',
  },
  DELETE_MODAL: {
    TITLE: (name: string): string => `Delete ${name}?`,
    DESCRIPTION: (section: string): string =>
      `Are you sure you want to remove this ${section}? This may impact active filters and dropdown menus.`,
    CONFIRM_LABEL: 'Delete',
  },
  TEST_IDS: {
    PAGE: 'organization-list-page',
    RESET_BUTTON: 'btn-reset-defaults',
    INFO_BANNER: 'organization-info-banner',
  },
} as const;

export type OrganizationActiveSection =
  (typeof ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS)[keyof typeof ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS];

export type OrganizationModalMode =
  (typeof ORGANIZATION_LIST_PAGE_CONSTANTS.MODES)[keyof typeof ORGANIZATION_LIST_PAGE_CONSTANTS.MODES];
