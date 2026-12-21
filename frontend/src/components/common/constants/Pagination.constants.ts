/**
 * @description: Default configuration, pagination intervals, and translation keys for Pagination component
 */

export const PAGINATION_CONSTANTS = {
  DEFAULT_ENTITY_LABEL: 'items',
  MAX_VISIBLE_PAGES: 5,
  ELLIPSIS_TOKEN: '..',
  TRANSLATION_KEYS: {
    NAMESPACE: 'setting',
    SHOWING: 'common.showing',
    TO: 'common.to',
    OF: 'common.of',
    PREVIOUS: 'common.previous',
    NEXT: 'common.next',
  },
} as const;
