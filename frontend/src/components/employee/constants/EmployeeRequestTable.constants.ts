import { EMPLOYEE_REQUEST_TYPES, EMPLOYEE_WORKFLOW_MODES } from './employee.constants';

export const EMPLOYEE_REQUEST_TABLE_REQUEST_TYPES = EMPLOYEE_REQUEST_TYPES;
export const EMPLOYEE_REQUEST_TABLE_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

/**
 * Field key on which requests can be sorted
 */
export type RequestSortField = 'requestId' | 'createdAt' | 'priority' | 'status' | 'title';

/**
 * Direction of table sorting
 */
export type SortDirection = 'asc' | 'desc';

export const EMPLOYEE_REQUEST_TABLE_CONSTANTS = {
  REQUEST_TYPES: EMPLOYEE_REQUEST_TYPES,
  WORKFLOW_MODES: EMPLOYEE_WORKFLOW_MODES,
  DEFAULT_TYPE: {
    label: 'Request',
    color: 'text-slate-500',
  },
  HEADERS: {
    REQUEST_ID: 'REQUEST ID',
    TYPE: 'TYPE',
    SUBJECT_DESCRIPTION: 'SUBJECT & DESCRIPTION',
    PRIORITY: 'PRIORITY',
    LIFECYCLE_PROGRESS: 'LIFECYCLE PROGRESS',
    STATUS: 'STATUS',
    CREATED_DATE: 'CREATED DATE',
    ACTIONS: 'ACTIONS',
  },
  COPY: {
    SUCCESS: (id: string): string => `Request ID ${id} copied to clipboard`,
    ARIA: (id: string): string => `Copy Request ID ${id}`,
    COPIED_TOOLTIP: 'Copied to clipboard',
    TOOLTIP: 'Copy Request ID',
  },
  ACTIONS: {
    VIEW_DETAILS_TOOLTIP: 'View Details',
    VIEW_DETAILS_ARIA: (id: string): string => `View Details for ${id}`,
    DELETE_TOOLTIP: (isIssue: boolean): string =>
      isIssue ? 'Delete Issue Report' : 'Delete Request',
    DELETE_ARIA: (isIssue: boolean, id: string): string =>
      `Delete ${isIssue ? 'Issue Report' : 'Request'} ${id}`,
  },
} as const;
