import { EMPLOYEE_REQUEST_TYPES, EMPLOYEE_WORKFLOW_MODES } from './employee.constants';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
} from '@/types/employeePortal';

export const EMPLOYEE_REQUEST_CARD_TYPES = EMPLOYEE_REQUEST_TYPES;
export const EMPLOYEE_REQUEST_CARD_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;

export interface StatusBadgeConfig {
  label: string;
  pillClass: string;
  dotClass: string;
  isSolidDot: boolean;
}

export const EMPLOYEE_REQUEST_STATUS_BADGE_CONFIG: Record<
  EmployeeRequestStatus,
  StatusBadgeConfig
> = {
  RESOLVED: {
    label: 'Resolved',
    pillClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    isSolidDot: true,
  },
  COMPLETED: {
    label: 'Resolved',
    pillClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    isSolidDot: true,
  },
  ACTION_TAKEN: {
    label: 'Action Taken',
    pillClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    isSolidDot: true,
  },
  IN_PROGRESS: {
    label: 'Action Taken',
    pillClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    isSolidDot: true,
  },
  REVIEWED: {
    label: 'Reviewed',
    pillClass:
      'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border-primary/20 dark:border-primary/30',
    dotClass: 'bg-primary',
    isSolidDot: true,
  },
  APPROVED: {
    label: 'Approved',
    pillClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    isSolidDot: true,
  },
  REJECTED: {
    label: 'Rejected',
    pillClass:
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    dotClass: 'bg-slate-400',
    isSolidDot: true,
  },
  PENDING: {
    label: 'Pending',
    pillClass:
      'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200/80 dark:border-rose-800',
    dotClass: 'border-2 border-rose-500 bg-transparent',
    isSolidDot: false,
  },
};

export const EMPLOYEE_REQUEST_TYPE_LABELS: Record<EmployeeRequestType, string> = {
  NEW_HARDWARE: 'New Hardware',
  ACCESSORY: 'Accessory',
  MAINTENANCE: 'Repair',
  UPGRADE: 'Upgrade',
  EQUIPMENT_RETURN: 'Return',
  DAMAGE_REPORT: 'Damage Report',
  OTHER: 'Other Request',
};

export const EMPLOYEE_REQUEST_PRIORITY_BADGES: Record<EmployeeRequestPriority, string> = {
  CRITICAL:
    'bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800',
  HIGH: 'bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800',
  MEDIUM:
    'bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800',
  LOW: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export const EMPLOYEE_REQUEST_CARD_CONSTANTS = {
  COPY_ID_TITLE: 'Copy Request ID',
  COPY_SUCCESS: (id: string): string => `Request ID ${id} copied to clipboard`,
  VIEW_DETAILS: 'View Details',
  DEFAULT_TYPE_LABEL: 'Request',
  DEFAULT_TYPE_COLOR: 'text-slate-500',
  DELETE_TITLE: (isIssue: boolean, id: string): string =>
    `Delete ${isIssue ? 'Issue Report' : 'Request'} ${id}`,
  STATUS_BADGES: EMPLOYEE_REQUEST_STATUS_BADGE_CONFIG,
  TYPE_LABELS: EMPLOYEE_REQUEST_TYPE_LABELS,
  PRIORITY_BADGES: EMPLOYEE_REQUEST_PRIORITY_BADGES,
} as const;
