import type { EmployeeRequestStatus } from '@/types/employeePortal';

export interface StatusTabOption {
  label: string;
  value: EmployeeRequestStatus | 'ALL';
}

export const EMPLOYEE_REQUESTS_STATUS_TABS: StatusTabOption[] = [
  { label: 'All Requests', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Reviewed', value: 'REVIEWED' },
  { label: 'Action Taken', value: 'ACTION_TAKEN' },
  { label: 'Resolved', value: 'RESOLVED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export const EMPLOYEE_REQUESTS_PAGE_CONSTANTS = {
  STATUS_TABS: EMPLOYEE_REQUESTS_STATUS_TABS,
  HEADER: {
    TITLE: 'Reports & Requests',
    SUBTITLE: 'Track your requests, monitor progress and view detailed reports all in one place.',
    NEW_REQUEST_BUTTON: 'New Request',
  },
  STAT_CARDS: {
    TOTAL: {
      TITLE: 'Total Requests Logged',
      BADGE_LOGGED: (count: number): string => `${count} Logged`,
      BADGE_ZERO: '0 Active',
      SUBTEXT_ACTIVE: 'Live Queue',
      SUBTEXT_ZERO: 'No records yet',
    },
    PENDING: {
      TITLE: 'Pending IT Review',
      BADGE_PENDING: (count: number): string => `${count} Pending`,
      BADGE_ZERO: 'All Clear',
      SUBTEXT_ACTIVE: 'Awaiting Review',
      SUBTEXT_ZERO: 'Zero Pending',
    },
    ACTION: {
      TITLE: 'Action Taken In Progress',
      BADGE_ACTIVE: (count: number): string => `${count} Active`,
      BADGE_ZERO: '0 In Progress',
      SUBTEXT_ACTIVE: 'In Fulfillment',
      SUBTEXT_ZERO: 'No active tickets',
    },
    RESOLVED: {
      TITLE: 'Resolved & Closed',
      BADGE_CLOSED: (count: number): string => `${count} Closed`,
      BADGE_ZERO: '0 Closed',
      SUBTEXT_ACTIVE: 'Successfully Resolved',
      SUBTEXT_ZERO: 'Zero Closed',
    },
  },
  EMPTY_STATES: {
    NO_REQUESTS_TITLE: 'No Reports & Requests Found',
    NO_REQUESTS_DESCRIPTION:
      "You haven't submitted any equipment requisitions or reported issues yet. When you create a request, it will appear here and sync in real time with the Admin/Manager queue.",
    SUBMIT_FIRST_REQUEST: 'Submit First Request',
    NO_MATCH_TITLE: 'No matching requests found',
    NO_MATCH_DESCRIPTION:
      'No Reports & Requests Found matching your active search or filter criteria. Try resetting the filters or modifying your search query.',
    RESET_FILTERS: 'Reset Filters',
  },
  TOAST: {
    DELETE_SUCCESS: (isIssue: boolean, id: string): string =>
      `${isIssue ? 'Issue report' : 'Asset request'} ${id} deleted successfully.`,
  },
} as const;
