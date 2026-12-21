/**
 * @description: Constants, configuration values, and text strings for EmployeeHistoryPage
 */
import {
  EMPLOYEE_HISTORY_CONSTANTS,
  type EmployeeHistoryCategory,
} from '@/components/employee/constants/EmployeeHistory.constants';

export const EMPLOYEE_HISTORY_PAGE_CONSTANTS = {
  ...EMPLOYEE_HISTORY_CONSTANTS,
  DEFAULTS: {
    TAB: EMPLOYEE_HISTORY_CONSTANTS.DEFAULT_TAB,
    ACTION_FILTER: 'all',
    SORT_ORDER: EMPLOYEE_HISTORY_CONSTANTS.DEFAULT_SORT,
  },
} as const;

export type { EmployeeHistoryCategory };
