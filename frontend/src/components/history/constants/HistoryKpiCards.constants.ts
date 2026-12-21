/**
 * @description: Constants, configuration values, category keys, and text strings for HistoryKpiCards component
 */
export const HISTORY_KPI_CARDS_CONSTANTS = {
  CATEGORIES: {
    ASSET: 'asset',
    EMPLOYEE: 'employee',
    ALLOCATION: 'allocation',
  },
  RATES: {
    SUFFIX: '% of total logs',
    DEFAULT: '0.0% of total logs',
    ZERO_RATE: '0.0',
  },
  TEST_IDS: {
    CARDS_CONTAINER: 'history-kpi-cards',
    TOTAL_CARD: 'history-kpi-total',
    ASSET_CARD: 'history-kpi-asset',
    EMPLOYEE_CARD: 'history-kpi-employee',
    ALLOCATION_CARD: 'history-kpi-allocation',
  },
  CARDS: {
    TOTAL: {
      OVERLINE: 'Audit Logs',
      TITLE: 'Total History',
      GROWTH: '+14.2% this month',
      DESCRIPTION: 'All recorded system events & changes',
      BG_COLOR: '#090f25',
    },
    ASSET: {
      OVERLINE: 'Hardware',
      TITLE: 'Asset Actions',
      DESCRIPTION: 'Created, updated & retired',
    },
    EMPLOYEE: {
      OVERLINE: 'Staff & Teams',
      TITLE: 'Employee Actions',
      DESCRIPTION: 'Onboard, transfer & update',
    },
    ALLOCATION: {
      OVERLINE: 'Assignments',
      TITLE: 'Allocation Actions',
      DESCRIPTION: 'Assigned, returned & replaced',
    },
  },
  I18N_KEYS: {
    NAMESPACE: 'history',
    RATE_SUFFIX: 'kpi.rateSuffix',
    TOTAL_HISTORY_GROWTH: 'kpi.totalHistoryGrowth',
    AUDIT_LOGS: 'kpi.auditLogs',
    TOTAL_HISTORY: 'kpi.totalHistory',
    TOTAL_HISTORY_DESC: 'kpi.totalHistoryDesc',
    HARDWARE: 'kpi.hardware',
    ASSET_ACTIONS: 'kpi.assetActions',
    ASSET_ACTIONS_DESC: 'kpi.assetActionsDesc',
    STAFF_TEAMS: 'kpi.staffTeams',
    EMPLOYEE_ACTIONS: 'kpi.employeeActions',
    EMPLOYEE_ACTIONS_DESC: 'kpi.employeeActionsDesc',
    ASSIGNMENTS: 'kpi.assignments',
    ALLOCATION_ACTIONS: 'kpi.allocationActions',
    ALLOCATION_ACTIONS_DESC: 'kpi.allocationActionsDesc',
  },
} as const;
