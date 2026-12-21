/**
 * @description: Constants, configuration values, messages, and text strings for HistoryHeader component
 */
export const HISTORY_HEADER_CONSTANTS = {
  TITLE: 'Activity History',
  SUBTITLE: 'Comprehensive audit logs, lifecycle events, and operational tracking across AssetOps',
  BUTTONS: {
    REFRESH: 'Refresh',
    REFRESH_TITLE: 'Refresh History Feed',
    EXPORT: 'Export Audit Log',
    EXPORTING: 'Exporting...',
    EXPORT_TITLE: 'Export History Logs to Excel',
  },
  MESSAGES: {
    NO_RECORDS_ERROR: 'No history records available to export with current criteria.',
    DEFAULT_EXPORT_ERROR: 'Failed to export history records. Please try again.',
    REFRESH_SUCCESS: 'Activity history refreshed',
    formatExportSuccess: (count: number, filename: string) =>
      `Successfully exported ${count} history log${count === 1 ? '' : 's'} to ${filename}`,
  },
  I18N_KEYS: {
    NAMESPACE: 'history',
    TITLE: 'title',
    SUBTITLE: 'subtitle',
    REFRESH_BUTTON: 'refreshButton',
    EXPORTING: 'exporting',
    EXPORT_BUTTON: 'exportButton',
  },
} as const;
