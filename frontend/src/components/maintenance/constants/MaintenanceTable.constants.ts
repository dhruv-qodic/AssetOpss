/**
 * @description: Constants, column headers, routes, and state copies for MaintenanceTable component
 */
export const MAINTENANCE_TABLE_CONSTANTS = {
  COLUMNS: {
    TICKET_ID: 'Ticket ID',
    ASSET: 'Asset',
    TITLE: 'Title',
    DUE_DATE: 'Due Date',
    COST: 'Cost',
    STATUS: 'Status',
    ACTIONS: 'Actions',
  },
  STATUSES: {
    OVERDUE: 'Overdue' as const,
    COMPLETED: 'Completed' as const,
    CANCELLED: 'Cancelled' as const,
  },
  ROUTES: {
    ASSET_DETAILS: (assetId: string) => `/assets/${assetId}`,
  },
  BULLET_SEPARATOR: '•',
  STATES: {
    LOADING_TITLE: 'Loading maintenance tickets...',
    LOADING_DESC: 'Please wait while we retrieve the latest maintenance records.',
    ERROR_TITLE: 'Failed to load maintenance tickets',
    EMPTY_TITLE: 'No maintenance tickets available',
    EMPTY_DESC:
      'No maintenance tickets have been created yet. Create a ticket to schedule and track hardware maintenance.',
    EMPTY_FILTERED_TITLE: 'No maintenance tickets found',
    EMPTY_FILTERED_DESC:
      'No tickets match your active filter or search criteria. Try adjusting your search or create a new maintenance ticket.',
    CLEAR_FILTERS: 'Clear Filters',
    CREATE_ACTION: 'Create Maintenance Ticket',
  },
  OVERDUE_TOOLTIP: 'Overdue due date',
  FALLBACK_DASH: '-',
  FALLBACK_CATEGORY: 'Other',
  TRANSLATIONS: {
    NAMESPACE: 'maintenance',
    KEYS: {
      STATES_LOADING_TITLE: 'states.loadingTitle',
      STATES_LOADING_DESC: 'states.loadingDesc',
      STATES_ERROR_TITLE: 'states.errorTitle',
      STATES_EMPTY_FILTERED_TITLE: 'states.emptyFilteredTitle',
      STATES_EMPTY_TITLE: 'states.emptyTitle',
      STATES_EMPTY_FILTERED_DESC: 'states.emptyFilteredDesc',
      STATES_EMPTY_DESC: 'states.emptyDesc',
      STATES_CLEAR_FILTERS: 'states.clearFilters',
      STATES_CREATE_ACTION: 'states.createAction',
      TABLE_TICKET_ID: 'table.ticketId',
      TABLE_ASSET: 'table.asset',
      TABLE_TITLE: 'table.title',
      TABLE_DUE_DATE: 'table.dueDate',
      TABLE_COST: 'table.cost',
      TABLE_STATUS: 'table.status',
      TABLE_ACTIONS: 'table.actions',
      TABLE_OVERDUE_TOOLTIP: 'table.overdueTooltip',
    },
  },
} as const;
