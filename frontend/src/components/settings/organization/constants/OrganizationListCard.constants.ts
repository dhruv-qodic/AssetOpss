/**
 * @description: Constants, labels, test ID generators, and aria text for OrganizationListCard component
 */
export const ORGANIZATION_LIST_CARD_CONSTANTS = {
  I18N_NAMESPACE: 'setting',
  I18N: {
    EMPTY_STATE: 'organizationLists.card.emptyState',
    NEW_BADGE: 'organizationLists.card.newBadge',
    ARIA_EDIT: 'organizationLists.card.ariaEdit',
    ARIA_DELETE: 'organizationLists.card.ariaDelete',
  },
  EMPTY_STATE: 'No matching records found.',
  NEW_BADGE: 'New',
  ARIA: {
    EDIT: (name: string): string => `Edit ${name}`,
    DELETE: (name: string): string => `Delete ${name}`,
  },
  INPUT_TYPES: {
    TEXT: 'text',
  },
  BUTTON_TYPES: {
    BUTTON: 'button',
  },
  TEST_IDS: {
    CARD_PREFIX: 'org-card-',
    COUNT_BADGE_PREFIX: 'badge-count-',
    ADD_BTN_PREFIX: 'btn-add-',
    LIST_PREFIX: 'org-list-',
    ITEM_PREFIX: 'org-item-',
    CARD: (title: string): string => `org-card-${title.toLowerCase().replace(/\s+/g, '-')}`,
    COUNT_BADGE: (title: string): string =>
      `badge-count-${title.toLowerCase().replace(/\s+/g, '-')}`,
    ADD_BTN: (title: string): string => `btn-add-${title.toLowerCase().replace(/\s+/g, '-')}`,
    LIST: (title: string): string => `org-list-${title.toLowerCase().replace(/\s+/g, '-')}`,
    ITEM: (id: string): string => `org-item-${id}`,
  },
} as const;
