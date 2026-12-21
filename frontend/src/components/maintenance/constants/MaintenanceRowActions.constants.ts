/**
 * @description: Constants and action labels for MaintenanceRowActions dropdown menu
 */
export const MAINTENANCE_ROW_ACTIONS_CONSTANTS = {
  ACTIONS: {
    VIEW_DETAILS: 'View Ticket Details',
    MARK_IN_PROGRESS: 'Mark as In Progress',
    MARK_COMPLETED: 'Mark as Completed',
    CANCEL_TICKET: 'Cancel Ticket',
    REOPEN_TICKET: 'Reopen Ticket',
    DELETE_TICKET: 'Delete Ticket',
  },
  STATUSES: {
    OPEN: 'Open' as const,
    IN_PROGRESS: 'In Progress' as const,
    COMPLETED: 'Completed' as const,
    CANCELLED: 'Cancelled' as const,
  },
  MENU_ID_PREFIX: 'ticket-actions-',
  ARIA: {
    BUTTON: (ticketId: string) => `Actions for ticket ${ticketId}`,
    MENU: (ticketId: string) => `Action menu for ticket ${ticketId}`,
  },
  TOASTS: {
    REOPENED: (ticketId: string) => `Ticket ${ticketId} reopened successfully`,
    STATUS_UPDATED: (ticketId: string, status: string) => `Ticket ${ticketId} marked as ${status}`,
    CANCELLED: (ticketId: string) => `Ticket ${ticketId} cancelled successfully`,
    UPDATE_ERROR: 'Failed to update maintenance ticket status',
  },
  CONFIG: {
    DROPDOWN_HEIGHT: 240,
  },
} as const;
