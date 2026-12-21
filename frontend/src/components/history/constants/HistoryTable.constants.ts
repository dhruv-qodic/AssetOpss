/**
 * @description: Constants, configuration values, routes, table headers, styles, and text strings for HistoryTable component
 */
export const HISTORY_TABLE_CONSTANTS = {
  ROUTES: {
    ASSETS: '/assets',
    EMPLOYEES: '/employees',
  },
  CATEGORIES: {
    ASSET: 'asset',
  },
  HEADERS: {
    LOG_ID: 'Log ID',
    ACTION_EVENT: 'Action & Event',
    TARGET_ENTITY: 'Target Entity',
    DEPARTMENT: 'Department',
    EXECUTED_BY: 'Executed By',
    TIMESTAMP: 'Timestamp',
    DETAILS: 'Details',
  },
  EMPTY_STATE: {
    TITLE: 'No history found',
    DESCRIPTION:
      'No activity logs match your current search and filter criteria, or no actions have been performed yet.',
    ACTION_LABEL: 'Clear filters',
  },
  LABELS: {
    DEFAULT_BADGE: 'Activity',
    DEFAULT_DEPARTMENT: 'General',
    ENTITY_TYPE_ASSET: 'Asset',
    VIEW_DETAILS_TITLE: 'View Full Details',
    UNREAD_TITLE: 'Unread Activity',
    ENTITY_LABEL: 'history logs',
  },
  BADGE_VARIANTS: {
    EMERALD: 'emerald',
    BLUE: 'blue',
    INDIGO: 'indigo',
    AMBER: 'amber',
    ROSE: 'rose',
    PURPLE: 'purple',
    SLATE: 'slate',
  },
  BADGE_CLASSES: {
    emerald:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60',
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60',
    indigo:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60',
    amber:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60',
    purple:
      'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/60',
    slate:
      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60',
  },
  TEST_IDS: {
    TABLE_CONTAINER: 'history-table-container',
    LOG_ID_PREFIX: 'history-log-id-',
  },
  ARIA_LABELS: {
    viewDetailsForLog: (id: string) => `View details for log ${id}`,
  },
  I18N_NAMESPACES: {
    HISTORY: 'history',
    EMPLOYEE: 'employee',
    ASSET: 'asset',
  },
  I18N_KEYS: {
    EMPTY_TITLE: 'empty.title',
    EMPTY_DESCRIPTION: 'empty.description',
    CLEAR_FILTERS: 'filters.clearFilters',
    COLUMNS_LOG_ID: 'columns.logId',
    COLUMNS_ACTION: 'columns.action',
    COLUMNS_ENTITY: 'columns.entity',
    COLUMNS_DEPARTMENT: 'columns.department',
    COLUMNS_ACTOR: 'columns.actor',
    COLUMNS_TIMESTAMP: 'columns.timestamp',
    COLUMNS_ACTIONS: 'columns.actions',
    ACTIONS_MAP_PREFIX: 'actionsMap.',
    ACTOR_ROLES_PREFIX: 'actorRoles.',
    DEPARTMENTS_PREFIX: 'departments.',
    LOCATIONS_PREFIX: 'locations.',
    ACTIONS_VIEW_DETAILS: 'actions.viewDetails',
    PAGINATION_HISTORY_LOGS: 'pagination.historyLogs',
  },
  PAGINATION: {
    PAGE_SIZE: 8,
  },
} as const;
