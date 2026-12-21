/**
 * @description: Constants, configuration values, routes, entity types, and text strings for HistoryDetailModal component
 */
export const HISTORY_DETAIL_MODAL_CONSTANTS = {
  ENTITY_TYPES: {
    ASSET: 'Asset',
  },
  CATEGORIES: {
    ASSET: 'asset',
  },
  ROUTES: {
    ASSETS: '/assets',
    EMPLOYEES: '/employees',
  },
  LABELS: {
    ENTITY_TARGET: 'Entity & Target',
    CATEGORY: 'Category',
    ACTION_SUFFIX: ' Action',
    DEPARTMENT: 'Department',
    LOCATION: 'Location',
    EXECUTED_BY: 'Executed By (Actor)',
    METADATA_TITLE: 'Action Attributes & Payload',
    NOT_AVAILABLE: 'N/A',
    DEFAULT_LOCATION: 'Headquarters',
    CLOSE_BUTTON: 'Close',
  },
  I18N_NAMESPACES: {
    HISTORY: 'history',
    EMPLOYEE: 'employee',
    ASSET: 'asset',
  },
  I18N_KEYS: {
    CATEGORIES_PREFIX: 'categories.',
    DEPARTMENTS_PREFIX: 'departments.',
    LOCATIONS_PREFIX: 'locations.',
    ACTOR_ROLES_PREFIX: 'actorRoles.',
    DEFAULT_LOCATION_KEY: 'locations.Headquarters',
    ENTITY_TARGET: 'detailsModal.entityTarget',
    CATEGORY: 'detailsModal.category',
    DEPARTMENT: 'detailsModal.department',
    LOCATION: 'detailsModal.location',
    EXECUTED_BY: 'detailsModal.executedBy',
    METADATA_TITLE: 'detailsModal.metadataTitle',
    NOT_AVAILABLE: 'detailsModal.notAvailable',
    CLOSE_BUTTON: 'detailsModal.closeButton',
  },
} as const;
