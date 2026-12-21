import {
  EMPLOYEE_WORKFLOW_MODES,
  EMPLOYEE_REQUEST_TYPES,
  EMPLOYEE_REQUEST_STATUSES,
} from './employee.constants';
import type { EmployeeRequestStatus, EmployeeRequestType } from '@/types/employeePortal';

export const EMPLOYEE_REQUEST_DETAIL_WORKFLOW_MODES = EMPLOYEE_WORKFLOW_MODES;
export const EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES = EMPLOYEE_REQUEST_TYPES;
export const EMPLOYEE_REQUEST_DETAIL_REQUEST_STATUSES = EMPLOYEE_REQUEST_STATUSES;

export interface DetailStatusBadge {
  label: string;
  className: string;
  iconName: 'CheckCircle2' | 'Clock' | 'XCircle';
}

export const EMPLOYEE_REQUEST_DETAIL_STATUS_CONFIG: Record<
  EmployeeRequestStatus,
  DetailStatusBadge
> = {
  RESOLVED: {
    label: 'Resolved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconName: 'CheckCircle2',
  },
  COMPLETED: {
    label: 'Resolved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconName: 'CheckCircle2',
  },
  ACTION_TAKEN: {
    label: 'Action Taken',
    className:
      'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border-primary/20 dark:border-primary/30',
    iconName: 'CheckCircle2',
  },
  REVIEWED: {
    label: 'Reviewed',
    className:
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    iconName: 'CheckCircle2',
  },
  APPROVED: {
    label: 'Approved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconName: 'CheckCircle2',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className:
      'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border-primary/20 dark:border-primary/30',
    iconName: 'Clock',
  },
  REJECTED: {
    label: 'Rejected',
    className:
      'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    iconName: 'XCircle',
  },
  PENDING: {
    label: 'Pending Review',
    className:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    iconName: 'Clock',
  },
};

export const EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS: Record<EmployeeRequestType, string> = {
  NEW_HARDWARE: 'New Hardware Requisition',
  ACCESSORY: 'Accessory / Peripheral',
  MAINTENANCE: 'Repair & Diagnostics',
  UPGRADE: 'Hardware Upgrade',
  EQUIPMENT_RETURN: 'Equipment Return',
  DAMAGE_REPORT: 'Damage Report',
  OTHER: 'Other Request',
};

export const EMPLOYEE_REQUEST_DETAIL_CONSTANTS = {
  STATUS_CONFIG: EMPLOYEE_REQUEST_DETAIL_STATUS_CONFIG,
  TYPE_LABELS: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS,
  DEFAULT_TYPE_LABEL: 'Asset Request',
  WORKFLOW_MODE: {
    NEW_ASSET: ' • New Asset Request',
    ALLOCATED_ASSET: ' • Allocated Asset Issue',
  },
  LIFECYCLE_HEADER: 'Dynamic Real-time Request Lifecycle',
  STATUS_MESSAGES: {
    RESOLVED: 'Status: Resolved & Completed',
    ACTION_TAKEN: 'Status: Action Taken',
    REVIEWED: 'Status: Reviewed & Accepted',
    REJECTED: 'Status: Rejected',
    PENDING: 'Status: Pending Review',
  },
  REJECTED_BANNER: 'This request has been rejected by IT Administration',
  STEPS: {
    SUBMITTED: {
      title: 'Submitted',
      desc: 'Request logged into IT queue',
    },
    REVIEWED: {
      title: 'Reviewed',
      desc: 'Admin or Manager reviewed',
    },
    ACTION_TAKEN: {
      title: 'Action Taken',
      desc: 'Fulfillment or repair dispatched',
    },
    RESOLVED: {
      title: 'Resolved',
      desc: 'Handover & ticket completed',
    },
  },
  LABELS: {
    SUBJECT_DETAILS: 'Subject & Details',
    REQUESTER: 'Requester',
    TARGET_HARDWARE: 'Target Hardware',
    DEFAULT_TARGET_HARDWARE: 'General Workplace Equipment',
    UNTIED_HARDWARE: 'Not tied to specific hardware',
    SUBMITTED_LABEL: 'Submitted:',
    LAST_UPDATED_LABEL: 'Last Updated:',
    ADMIN_NOTES_HEADER: 'Administrative Notes & Fulfillment History',
    REVIEW_NOTES_LABEL: 'Review Notes:',
    ACTION_TAKEN_LABEL: 'Action Taken:',
    RESOLUTION_SUMMARY_LABEL: 'Resolution Summary:',
    CLOSE_DETAILS: 'Close Details',
  },
  DELETE_BUTTON: (isIssue: boolean): string =>
    `Delete ${isIssue ? 'Issue Report' : 'Asset Request'}`,
  ASSET_TAG_PREFIX: (assetId: string): string => `Asset Tag: ${assetId}`,
  AUTHOR_FORMAT: (author: string): string => `(by ${author})`,
  ICON_NAMES: {
    CHECK_CIRCLE: 'CheckCircle2',
    CLOCK: 'Clock',
    X_CIRCLE: 'XCircle',
  },
} as const;
