/**
 * @description: Constants, status mappings, stage labels, form defaults, and text strings for AdminRequestActionModal component
 */
import type { MaintenancePriority } from '@/types/maintenance';

export const ADMIN_ACTION_TABS = {
  OVERVIEW: 'OVERVIEW',
  ACTION: 'ACTION',
  RESOLVE: 'RESOLVE',
} as const;

export type AdminActionTab = (typeof ADMIN_ACTION_TABS)[keyof typeof ADMIN_ACTION_TABS];

export const REQUEST_WORKFLOW_MODES = {
  NEW_ASSET: 'NEW_ASSET',
  REPORT_ISSUE: 'REPORT_ISSUE',
} as const;

export const REQUEST_TYPES = {
  MAINTENANCE: 'MAINTENANCE',
} as const;

export const REQUEST_STATUS_VALUES = {
  REJECTED: 'REJECTED',
} as const;

export const ASSET_STATUS_VALUES = {
  AVAILABLE: 'Available',
} as const;

export const EMPLOYEE_CREATION_DEFAULTS = {
  FALLBACK_NAME: 'Unknown Employee',
  FALLBACK_FIRST_NAME: 'Unknown',
  FALLBACK_LAST_NAME: '',
  FALLBACK_DEPARTMENT: 'General',
  FALLBACK_POSITION: 'Employee',
  FALLBACK_TYPE: 'full-time' as const,
  FALLBACK_LOCATION: 'Headquarters',
  FALLBACK_STATUS: 'active' as const,
  ID_PREFIX: 'emp_',
  EMPLOYEE_ID_PREFIX: 'EMP-',
} as const;

export const ACTOR_DEFAULTS = {
  DEFAULT_TITLE: 'IT Administrator',
  FALLBACK_ADMIN: 'Admin',
} as const;

/**
 * Maps employee request priority string to MaintenancePriority enum value
 * @param {string} priority - Priority code from request
 * @returns {MaintenancePriority} Mapped maintenance priority
 */
export const mapRequestPriorityToMaintenance = (priority: string): MaintenancePriority => {
  switch (priority) {
    case 'CRITICAL':
      return 'Critical';
    case 'HIGH':
      return 'High';
    case 'LOW':
      return 'Low';
    default:
      return 'Medium';
  }
};

export const ADMIN_REQUEST_ACTION_MODAL_CONSTANTS = {
  MESSAGES: {
    REVIEW_NOTE: 'Request reviewed and approved for IT processing.',
    RESOLUTION_DEFAULT_NOTE: 'Request successfully fulfilled and resolved.',
    TOAST_REVIEWED: (requestId: string): string => `Request ${requestId} marked as Reviewed!`,
    TOAST_ACTION_LOGGED: (requestId: string): string => `Action logged on request ${requestId}!`,
    TOAST_RESOLVED: (requestId: string): string => `Request ${requestId} marked as Resolved!`,
    TOAST_REJECTED: (requestId: string): string => `Request ${requestId} has been rejected.`,
    ERROR_SPECIFY_ACTION: 'Please specify the action taken or fulfillment details.',
    ERROR_REJECTION_REASON: 'Please provide a reason for rejecting this request.',
  },
  STAGES: {
    RESOLVED: 'Stage: Resolved (Step 3/3)',
    ACTION_TAKEN: 'Stage: Action Taken (Step 2/3)',
    REVIEWED: 'Stage: Reviewed (Step 1/3)',
    REJECTED: 'Stage: Rejected',
    PENDING: 'Stage: Pending Review',
  },
  STEPPER: {
    TITLE: 'Real-Time Employee Sync Indicators',
    STEP_1_NUMBER: '1',
    STEP_1_TITLE: '1. Reviewed',
    STEP_1_CHECKED: (name: string): string => `Checked by ${name}`,
    STEP_1_PENDING: 'Awaiting admin review',
    STEP_2_NUMBER: '2',
    STEP_2_TITLE: '2. Action Taken',
    STEP_2_CHECKED: (name: string): string => `Checked by ${name}`,
    STEP_2_PENDING: 'Pending IT action',
    STEP_3_NUMBER: '3',
    STEP_3_TITLE: '3. Resolved',
    STEP_3_CHECKED: (name: string): string => `Completed by ${name}`,
    STEP_3_PENDING: 'Awaiting completion',
  },
  TABS: {
    OVERVIEW: 'Request Details',
    ACTION: 'Take Action',
    RESOLVE: 'Resolve Ticket',
  },
  LABELS: {
    NEW_ASSET_BADGE: 'New Asset Requisition',
    ISSUE_BADGE: 'Allocated Asset Issue',
    SUBMITTED_BY: (name: string, dept: string, priority: string): string =>
      `Submitted by ${name} (${dept}) • Priority: ${priority}`,
    SUBJECT_SECTION: 'Subject & Request Text',
    REQUESTER_SECTION: 'Requester',
    TARGET_HARDWARE_SECTION: 'Target Hardware',
    HARDWARE_GENERAL: 'General Request',
    HARDWARE_NOT_TIED: 'Not tied to specific hardware',
    ASSET_ID_PREFIX: (id: string): string => `Asset ID: ${id}`,
    DEPARTMENT_EMAIL: (dept: string, email: string): string => `${dept} Department • ${email}`,
    RESOLVED_BANNER_TITLE: 'Request Successfully Resolved & Closed',
    RESOLVED_BY: (name: string): string => `Resolved by ${name}`,
    REJECTED_BANNER_TITLE: 'Request Rejected',
    REJECTION_REASON: (reason: string): string => `Reason: ${reason}`,
    REJECTED_BY: (name: string): string => `Rejected by ${name}`,
    QUICK_TRIGGERS_TITLE: 'Quick Interaction Triggers',
    BTN_CREATE_MAINTENANCE: 'Create Maintenance Ticket',
    BTN_ALLOCATE_ASSET: 'Allocate Asset',
    BTN_TAKE_ACTION: 'Take Action',
    BTN_MARK_RESOLVED: 'Mark Resolved',
    BTN_ACCEPT_REVIEW: 'Accept & Mark Reviewed',
    BTN_REJECT: 'Reject',
    BTN_CANCEL: 'Cancel',
    BTN_CLOSE: 'Close',
    FOOTER_NOTICE: "Changes propagate dynamically to the employee's interface in real time",
  },
  ACTION_FORM: {
    TITLE: 'Record Action Taken (Fulfillment, Diagnostics, or Hardware Prep)',
    DESCRIPTION:
      'Taking action checks the "Action Taken" indicator on the employee\'s portal and logs your technician notes.',
    LABEL: 'Action Notes & Details *',
    PLACEHOLDER:
      'e.g. Asset inspected, battery diagnostic scheduled with Apple Care, replacement unit prepared for courier dispatch...',
    CONFIRM_BUTTON: 'Confirm Action Taken',
  },
  RESOLVE_FORM: {
    TITLE: 'Mark Request as Resolved & Completed',
    DESCRIPTION:
      'Resolving checks the "Resolved" indicator on the employee portal and closes the requisition lifecycle.',
    LABEL: 'Resolution Summary Notes',
    PLACEHOLDER:
      'e.g. Delivered new Dell monitor to desk 4B, employee signed custody acceptance. Hardware operational.',
    CONFIRM_BUTTON: 'Complete & Mark Resolved',
  },
  REJECT_FORM: {
    TITLE: 'Reject Requisition',
    DESCRIPTION: 'Please provide a concise reason for rejecting this employee request.',
    PLACEHOLDER: 'e.g. Hardware model not approved for role tier; please request standard tier',
    CONFIRM_BUTTON: 'Confirm Rejection',
  },
} as const;
