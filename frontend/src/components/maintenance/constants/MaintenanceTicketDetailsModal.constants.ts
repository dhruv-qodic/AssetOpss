/**
 * @description: Constants, routes, copy text, and action labels for MaintenanceTicketDetailsModal component
 */
export const MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS = {
  MODAL: {
    TITLE: 'Maintenance Ticket Details',
    DESCRIPTION: 'Review ticket diagnostics, linked hardware asset, and repair lifecycle.',
  },
  STATUSES: {
    OVERDUE: 'Overdue' as const,
    OPEN: 'Open' as const,
    IN_PROGRESS: 'In Progress' as const,
    COMPLETED: 'Completed' as const,
    CANCELLED: 'Cancelled' as const,
  },
  ROUTES: {
    ASSET_DETAILS: (assetId: string) => `/assets/${assetId}`,
  },
  BULLET_SEPARATOR: '•',
  COPY: {
    BUTTON_TITLE: 'Copy Ticket ID',
    ARIA_LABEL: 'Copy Ticket ID',
    LABEL: 'Ticket ID',
    SUCCESS_TOAST: (label: string) => `${label} copied to clipboard`,
    ERROR_TOAST: 'Failed to copy Ticket ID',
  },
  LINKED_ASSET: {
    LABEL: 'Linked Hardware Asset',
    FALLBACK_CATEGORY: 'Other',
  },
  DESCRIPTION: {
    TITLE: 'Issue Description & Diagnostics',
  },
  METRICS: {
    DUE_DATE_LABEL: 'Target Due Date',
    PAST_TARGET_DATE: 'Past Target Date',
    REPAIR_COST_LABEL: 'Repair Cost',
    NO_COST_LOGGED: 'No cost logged',
    ASSIGNED_DEPOT_LABEL: 'Assigned Depot',
    UNASSIGNED: 'Unassigned',
  },
  TIMESTAMPS: {
    CREATED_PREFIX: 'Created: ',
    UPDATED_PREFIX: 'Last Updated: ',
  },
  ACTIONS: {
    DELETE_BUTTON: 'Delete Ticket',
    CLOSE_BUTTON: 'Close',
    CANCEL_BUTTON: 'Cancel Ticket',
    MARK_IN_PROGRESS: 'Mark In Progress',
    MARK_COMPLETED: 'Mark Completed',
    REOPEN_BUTTON: 'Reopen Ticket',
  },
  TOASTS: {
    CANCELLED: (ticketId: string) => `Ticket ${ticketId} cancelled successfully`,
    STATUS_UPDATED: (ticketId: string, status: string) => `Ticket ${ticketId} marked as ${status}`,
    REOPENED: (ticketId: string) => `Ticket ${ticketId} reopened successfully`,
    UPDATE_ERROR: 'Failed to update maintenance ticket status',
  },
} as const;
