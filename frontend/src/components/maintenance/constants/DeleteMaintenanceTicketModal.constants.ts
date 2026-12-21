/**
 * @description: Constants and copy text for DeleteMaintenanceTicketModal component
 */
export const DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS = {
  TITLE: 'Delete Maintenance Ticket',
  DESCRIPTION:
    'Are you sure you want to delete this maintenance ticket? This action cannot be undone.',
  ACTIVE_WARNING:
    'Deleting this active ticket will restore the linked hardware asset status to its previous state.',
  CONFIRM_BUTTON: 'Delete Ticket',
  CANCEL_BUTTON: 'Cancel',
  CONFIRM_VARIANT: 'destructive' as const,
  STATUSES: {
    OPEN: 'Open',
    IN_PROGRESS: 'In Progress',
  },
  BULLET_SEPARATOR: '•',
  TOASTS: {
    DELETED: (ticketId: string) => `Maintenance ticket ${ticketId} deleted successfully`,
    DELETE_ERROR: 'Failed to delete maintenance ticket',
  },
  FALLBACK_CATEGORY: 'Other',
  TEST_IDS: {
    MODAL: 'delete-maintenance-ticket-modal',
    CANCEL_BUTTON: 'delete-ticket-cancel',
    CONFIRM_BUTTON: 'delete-ticket-confirm',
  },
} as const;
