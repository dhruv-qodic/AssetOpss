/**
 * @description: Constants, configuration values, and text strings for MaintenancePage page
 */
export const MAINTENANCE_PAGE_CONSTANTS = {
  HEADER: {
    TITLE: 'Maintenance Tickets',
    SUBTITLE: 'Track, schedule, and resolve hardware maintenance tickets and repair lifecycles',
    CREATE_BUTTON: 'Create Maintenance Ticket',
  },
  FILTERS: {
    ALL: 'All' as const,
    OVERDUE: 'Overdue' as const,
  },
  TEST_IDS: {
    CREATE_BUTTON: 'create-ticket-button',
  },
  STYLES: {
    HEADER_ICON_BG: 'bg-primary/10 dark:bg-primary/20 text-primary',
  },
  PAGINATION: {
    PAGE_SIZE: 10,
    ENTITY_LABEL: 'tickets',
  },
  TOASTS: {
    CREATED: (ticketId: string) => `Maintenance ticket ${ticketId} created successfully`,
    CREATE_ERROR: 'Failed to create maintenance ticket. Please verify form fields.',
    STATUS_UPDATED: (ticketId: string, status: string) => `Ticket ${ticketId} marked as ${status}`,
    CANCELLED: (ticketId: string) => `Ticket ${ticketId} cancelled successfully`,
    REOPENED: (ticketId: string) => `Ticket ${ticketId} reopened successfully`,
    DELETED: (ticketId: string) => `Maintenance ticket ${ticketId} deleted successfully`,
    DELETE_ERROR: 'Failed to delete maintenance ticket',
    UPDATE_ERROR: 'Failed to update maintenance ticket status',
    FILTERS_RESET: 'Filters have been reset',
    COPIED: (label: string) => `${label} copied to clipboard`,
  },
  DELETE_MODAL: {
    TITLE: 'Delete Maintenance Ticket',
    DESCRIPTION:
      'Are you sure you want to delete this maintenance ticket? This action cannot be undone.',
    ACTIVE_WARNING:
      'Deleting this active ticket will restore the linked hardware asset status to its previous state.',
    CONFIRM_BUTTON: 'Delete Ticket',
    CANCEL_BUTTON: 'Cancel',
  },
} as const;
