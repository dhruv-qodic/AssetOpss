import React from 'react';
import { ClipboardList, Clock, CheckCircle2, XCircle, Check, Sparkles } from 'lucide-react';
import type { EmployeeRequestStatus, EmployeeRequestPriority } from '@/types/employeePortal';
import type { MaintenancePriority } from '@/types/maintenance';

/**
 * @description: Constants, options, mappings, and translation definitions for AssetRequestsPage
 */

export const FILTER_ALL = 'ALL' as const;
export type FilterAll = typeof FILTER_ALL;

export const VIEW_MODES = {
  TABLE: 'table',
  GRID: 'grid',
} as const;

export type ViewMode = (typeof VIEW_MODES)[keyof typeof VIEW_MODES];

export const REQUEST_STATUS_VALUES = {
  PENDING: 'PENDING',
  REVIEWED: 'REVIEWED',
  ACTION_TAKEN: 'ACTION_TAKEN',
  APPROVED: 'APPROVED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
} as const;

export const REQUEST_WORKFLOW_MODES = {
  NEW_ASSET: 'NEW_ASSET',
  REPORT_ISSUE: 'REPORT_ISSUE',
} as const;

export const REQUEST_TYPES = {
  MAINTENANCE: 'MAINTENANCE',
  NEW_HARDWARE: 'NEW_HARDWARE',
} as const;

export const REQUEST_PRIORITIES = {
  CRITICAL: 'CRITICAL',
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
} as const;

export const ASSET_STATUS_VALUES = {
  AVAILABLE: 'Available',
} as const;

export const ACTOR_DEFAULTS = {
  DEFAULT_TITLE: 'IT Administrator',
} as const;

export const EMPLOYEE_FALLBACK_DEFAULTS = {
  UNKNOWN_NAME: 'Unknown Employee',
  FIRST_NAME: 'Unknown',
  LAST_NAME: '',
  DEPARTMENT: 'General',
  POSITION: 'Employee',
  TYPE: 'full-time' as const,
  LOCATION: 'Headquarters',
  STATUS: 'active' as const,
  ID_PREFIX: 'emp_',
  EMPLOYEE_ID_PREFIX: 'EMP-',
} as const;

export const ASSET_REQUESTS_PAGE_CONFIG = {
  PAGE_SIZE: 10,
  COPIED_RESET_TIMEOUT_MS: 2000,
  TRANSLATION_NAMESPACE: 'request',
} as const;

export const REQUEST_PRIORITY_BADGE_STYLES: Record<EmployeeRequestPriority, string> = {
  CRITICAL:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
  HIGH: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  MEDIUM:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
  LOW: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export interface RequestStatusBadgeConfigItem {
  defaultLabel: string;
  translationKey: string;
  className: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const REQUEST_STATUS_BADGE_CONFIG: Record<
  EmployeeRequestStatus,
  RequestStatusBadgeConfigItem
> = {
  RESOLVED: {
    defaultLabel: 'Resolved',
    translationKey: 'statuses.RESOLVED',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  COMPLETED: {
    defaultLabel: 'Resolved',
    translationKey: 'statuses.RESOLVED',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  ACTION_TAKEN: {
    defaultLabel: 'Action Taken',
    translationKey: 'statuses.ACTION_TAKEN',
    className:
      'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: CheckCircle2,
  },
  REVIEWED: {
    defaultLabel: 'Reviewed',
    translationKey: 'statuses.REVIEWED',
    className:
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    icon: CheckCircle2,
  },
  APPROVED: {
    defaultLabel: 'Approved',
    translationKey: 'statuses.APPROVED',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  IN_PROGRESS: {
    defaultLabel: 'In Progress',
    translationKey: 'statuses.IN_PROGRESS',
    className:
      'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: Clock,
  },
  REJECTED: {
    defaultLabel: 'Rejected',
    translationKey: 'statuses.REJECTED',
    className:
      'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    icon: XCircle,
  },
  PENDING: {
    defaultLabel: 'Pending Review',
    translationKey: 'statuses.PENDING',
    className:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: Clock,
  },
};

export const REQUEST_STATUS_FILTER_TABS_CONFIG = [
  {
    translationKey: 'tabs.all',
    defaultValue: 'All Requests',
    value: FILTER_ALL,
    icon: ClipboardList,
  },
  {
    translationKey: 'tabs.pending',
    defaultValue: 'Pending Review',
    value: REQUEST_STATUS_VALUES.PENDING,
    icon: Clock,
  },
  {
    translationKey: 'tabs.reviewed',
    defaultValue: 'Reviewed',
    value: REQUEST_STATUS_VALUES.REVIEWED,
    icon: Check,
  },
  {
    translationKey: 'tabs.actionTaken',
    defaultValue: 'Action Taken',
    value: REQUEST_STATUS_VALUES.ACTION_TAKEN,
    icon: Sparkles,
  },
  {
    translationKey: 'tabs.resolved',
    defaultValue: 'Resolved',
    value: REQUEST_STATUS_VALUES.RESOLVED,
    icon: CheckCircle2,
  },
  {
    translationKey: 'tabs.rejected',
    defaultValue: 'Rejected',
    value: REQUEST_STATUS_VALUES.REJECTED,
    icon: XCircle,
  },
] as const;

export const REQUEST_WORKFLOW_MODE_OPTIONS_CONFIG = [
  {
    translationKey: 'filters.modes.all',
    defaultValue: 'All Modes',
    value: FILTER_ALL,
  },
  {
    translationKey: 'filters.modes.newAsset',
    defaultValue: 'New Hardware Requests',
    value: REQUEST_WORKFLOW_MODES.NEW_ASSET,
  },
  {
    translationKey: 'filters.modes.reportIssue',
    defaultValue: 'Allocated Asset Issues',
    value: REQUEST_WORKFLOW_MODES.REPORT_ISSUE,
  },
] as const;

export const REQUEST_PRIORITY_OPTIONS_CONFIG = [
  {
    translationKey: 'filters.priorities.all',
    defaultValue: 'All Priorities',
    value: FILTER_ALL,
  },
  {
    translationKey: 'filters.priorities.critical',
    defaultValue: 'Critical',
    value: REQUEST_PRIORITIES.CRITICAL,
  },
  {
    translationKey: 'filters.priorities.high',
    defaultValue: 'High',
    value: REQUEST_PRIORITIES.HIGH,
  },
  {
    translationKey: 'filters.priorities.medium',
    defaultValue: 'Medium',
    value: REQUEST_PRIORITIES.MEDIUM,
  },
  {
    translationKey: 'filters.priorities.low',
    defaultValue: 'Low',
    value: REQUEST_PRIORITIES.LOW,
  },
] as const;

export const ASSET_REQUESTS_PAGE_CONSTANTS = {
  HEADER: {
    KEY_TITLE: 'title',
    TITLE: 'Asset Requests & Issue Reports',
    KEY_SUBTITLE: 'subtitle',
    SUBTITLE:
      'Manage employee requisitions for new equipment, triage damage reports on allocated assets, and update real-time progress indicators',
  },
  KPI: {
    TOTAL: {
      KEY_TITLE: 'kpi.total.title',
      TITLE: 'Total Requisitions & Reports',
      KEY_DESCRIPTION: 'kpi.total.description',
      DESCRIPTION: 'Total hardware tickets submitted across branches',
      KEY_SUFFIX: 'kpi.total.totalSuffix',
      SUFFIX: (count: number): string => `${count} Total`,
    },
    PENDING: {
      KEY_TITLE: 'kpi.pending.title',
      TITLE: 'Pending Initial Review',
      KEY_DESCRIPTION: 'kpi.pending.description',
      DESCRIPTION: 'Awaiting Admin or Manager review & acceptance',
      KEY_ACTION_REQUIRED: 'kpi.pending.actionRequired',
      ACTION_REQUIRED: 'Action Required',
      KEY_ALL_CLEAR: 'kpi.pending.allClear',
      ALL_CLEAR: 'All Clear',
    },
    ACTION: {
      KEY_TITLE: 'kpi.action.title',
      TITLE: 'Action Taken / In Progress',
      KEY_DESCRIPTION: 'kpi.action.description',
      DESCRIPTION: 'Hardware procurement, repair diagnostics, or prep',
      KEY_ACTIVE: 'kpi.action.active',
      ACTIVE: 'Active',
      KEY_FULFILLMENT_ACTIVE: 'kpi.action.fulfillmentActive',
      FULFILLMENT_ACTIVE: 'Fulfillment Active',
    },
    RESOLVED: {
      KEY_TITLE: 'kpi.resolved.title',
      TITLE: 'Resolved & Handed Over',
      KEY_DESCRIPTION: 'kpi.resolved.description',
      DESCRIPTION: 'Successfully fulfilled and marked resolved',
      KEY_RESOLVED: 'kpi.resolved.resolved',
      RESOLVED: 'Resolved',
      KEY_COMPLETED: 'kpi.resolved.completed',
      COMPLETED: 'Completed',
    },
  },
  FILTERS: {
    KEY_SEARCH_PLACEHOLDER: 'filters.searchPlaceholder',
    SEARCH_PLACEHOLDER: 'Search by ID, requester, title, or asset tag...',
    KEY_SEARCH_ARIA: 'filters.searchAriaLabel',
    SEARCH_ARIA: 'Search requests',
    KEY_CLEAR_SEARCH: 'filters.clearSearch',
    CLEAR_SEARCH: 'Clear search',
    KEY_WORKFLOW_MODE_ARIA: 'filters.workflowModeAria',
    WORKFLOW_MODE_ARIA: 'Workflow Mode',
    KEY_PRIORITY_ARIA: 'filters.priorityAria',
    PRIORITY_ARIA: 'Priority',
    KEY_TABLE_VIEW_ARIA: 'filters.tableViewAria',
    TABLE_VIEW_ARIA: 'Table View',
    KEY_GRID_VIEW_ARIA: 'filters.gridViewAria',
    GRID_VIEW_ARIA: 'Grid View',
  },
  COLUMNS: {
    KEY_REQUEST_ID: 'columns.requestId',
    REQUEST_ID: 'Request ID',
    KEY_REQUESTER: 'columns.requester',
    REQUESTER: 'Requester',
    KEY_MODE: 'columns.mode',
    MODE: 'Mode / Type',
    KEY_SUBJECT: 'columns.subject',
    SUBJECT: 'Subject & Details',
    KEY_HARDWARE: 'columns.hardware',
    HARDWARE: 'Target Hardware',
    KEY_PRIORITY: 'columns.priority',
    PRIORITY: 'Priority',
    KEY_INDICATORS: 'columns.indicators',
    INDICATORS: 'Real-Time Indicators',
    KEY_STATUS: 'columns.status',
    STATUS: 'Status',
    KEY_ACTIONS: 'columns.actions',
    ACTIONS: 'Admin Actions',
  },
  ACTIONS: {
    KEY_CREATE_TICKET: 'actions.createTicket',
    CREATE_TICKET: 'Create Ticket',
    KEY_ALLOCATE: 'actions.allocate',
    ALLOCATE: 'Allocate',
    KEY_REJECT: 'actions.reject',
    REJECT: 'Reject',
    KEY_REVIEW: 'actions.review',
    REVIEW: 'Review',
    KEY_MANAGE: 'actions.manage',
    MANAGE: 'Manage',
  },
  BADGES: {
    KEY_NEW_ASSET: 'badges.newAsset',
    NEW_ASSET: 'New Asset',
    KEY_ISSUE_REPORT: 'badges.issueReport',
    ISSUE_REPORT: 'Issue Report',
    KEY_GENERAL_WORKSPACE: 'badges.generalWorkspace',
    GENERAL_WORKSPACE: 'General Workspace',
    KEY_TAG_PREFIX: 'badges.tagPrefix',
    TAG_PREFIX: 'Tag: ',
    KEY_HARDWARE_PREFIX: 'badges.hardwarePrefix',
    HARDWARE_PREFIX: 'Hardware: ',
  },
  COPY: {
    KEY_COPY_ID: 'copy.copyId',
    COPY_ID: 'Copy Request ID',
    KEY_COPIED: 'copy.copied',
    COPIED: 'Copied',
    KEY_COPY_ARIA: 'copy.copyAria',
    COPY_ARIA: (id: string): string => `Copy Request ID ${id}`,
  },
  EMPTY: {
    KEY_TITLE: 'empty.title',
    TITLE: 'No matching requests found',
    KEY_DESCRIPTION: 'empty.description',
    DESCRIPTION:
      'There are no asset requests or issue reports matching the current search query or status filters.',
    KEY_RESET_FILTERS: 'empty.resetFilters',
    RESET_FILTERS: 'Reset All Filters',
  },
  TOASTS: {
    KEY_COPIED: 'toasts.copied',
    COPIED: (requestId: string): string => `Request ID ${requestId} copied to clipboard`,
    KEY_REVIEWED: 'toasts.reviewed',
    REVIEWED: (requestId: string): string => `Request ${requestId} marked as Reviewed!`,
    KEY_REVIEW_NOTE: 'toasts.reviewNote',
    REVIEW_NOTE: 'Request reviewed and approved for IT processing.',
    KEY_REJECTED: 'toasts.rejected',
    REJECTED: (requestId: string): string => `Request ${requestId} rejected.`,
    KEY_RESOLUTION_DEFAULT_NOTE: 'toasts.resolutionDefaultNote',
    RESOLUTION_DEFAULT_NOTE: 'Request rejected by administrator.',
  },
  PAGINATION: {
    KEY_ENTITY_LABEL: 'pagination.requests',
    ENTITY_LABEL: 'requests',
  },
} as const;

/**
 * Maps employee request priority string to MaintenancePriority enum value
 * @param {string} priority - Priority code from request
 * @returns {MaintenancePriority} Mapped maintenance priority
 */
export const mapRequestPriorityToMaintenance = (priority: string): MaintenancePriority => {
  switch (priority) {
    case REQUEST_PRIORITIES.CRITICAL:
      return 'Critical';
    case REQUEST_PRIORITIES.HIGH:
      return 'High';
    case REQUEST_PRIORITIES.LOW:
      return 'Low';
    default:
      return 'Medium';
  }
};

/**
 * @description: Return color and border styling classes for an employee request priority badge
 * @param {EmployeeRequestPriority} priority - Request priority
 * @returns {string} Tailwind CSS class names
 */
export const getPriorityBadge = (priority: EmployeeRequestPriority): string => {
  return REQUEST_PRIORITY_BADGE_STYLES[priority] || REQUEST_PRIORITY_BADGE_STYLES.LOW;
};

/**
 * @description: Retrieve display label, CSS classes, and icon component for request status
 * @param {EmployeeRequestStatus} status - Status code of the request
 * @param {(key: string, options?: Record<string, unknown>) => string} [translateRequest] - Translation function for request namespace
 * @returns {{ label: string; className: string; icon: React.ComponentType<{ className?: string }> }} Badge configuration object
 */
export const getStatusBadge = (
  status: EmployeeRequestStatus,
  translateRequest?: (key: string, options?: Record<string, unknown>) => string,
): { label: string; className: string; icon: React.ComponentType<{ className?: string }> } => {
  const config = REQUEST_STATUS_BADGE_CONFIG[status];
  return {
    label: translateRequest
      ? translateRequest(config.translationKey, { defaultValue: config.defaultLabel })
      : config.defaultLabel,
    className: config.className,
    icon: config.icon,
  };
};
