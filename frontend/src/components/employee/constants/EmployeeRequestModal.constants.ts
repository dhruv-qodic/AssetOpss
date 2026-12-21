import type { EmployeeRequestPriority } from '@/types/employeePortal';

/**
 * @description: Constants, labels, placeholders, and notification strings for EmployeeRequestModal component
 * matching the structural conventions of AddAssetModal.
 */

export const REQUEST_MODAL_MESSAGES = {
  REQUEST_SUCCESS: 'New asset request submitted to Admin & Managers!',
  REPORT_SUCCESS: 'Issue report submitted for IT review!',
  VALIDATION_ERROR: 'Please complete all required fields before submitting.',
} as const;

export const REQUEST_MODAL_TITLES = {
  MAIN_TITLE: 'Employee Asset Request & Issue Portal',
  MAIN_DESCRIPTION:
    'Choose a workflow mode below to requisition available equipment or report damage on assigned hardware.',
  REQUEST_TAB: 'Request New Asset',
  REPORT_TAB: 'Report Issue (Allocated Asset)',
} as const;

export const REQUEST_MODAL_LABELS = {
  CATEGORY_FILTER: 'Hardware Category Filter',
  AVAILABLE_ASSET: 'Select Available Asset from Main Pool',
  ASSIGNED_ASSET: 'Select Assigned Asset in Your Custody',
  ISSUE_CATEGORY: 'Issue Classification Category',
  REQUEST_TITLE: 'Request Subject / Title',
  ISSUE_TITLE: 'Issue Summary / Subject',
  PRIORITY: 'Urgency / Priority Level',
  JUSTIFICATION: 'Business Justification & Requirements',
  DAMAGE_DESCRIPTION: 'Detailed Damage & Issue Description',
} as const;

export const REQUEST_MODAL_PLACEHOLDERS = {
  CATEGORY: 'Select Category',
  AVAILABLE_ASSET: 'Select an available asset from pool...',
  ASSIGNED_ASSET: '-- Select an assigned asset --',
  ISSUE_CATEGORY: '-- Select issue category --',
  REQUEST_TITLE: 'e.g. Allocation request for software engineering laptop',
  ISSUE_TITLE: 'e.g. Battery drains completely within 40 minutes',
  SEARCH_ASSETS: 'Search available hardware by name, model, or code...',
  SEARCH_ASSIGNED: 'Search assigned hardware...',
  JUSTIFICATION:
    'Detail why this asset is required for your role, project timelines, and software requirements...',
  DAMAGE_DESCRIPTION:
    'Describe when the issue began, error messages, physical damage observations, and steps to reproduce...',
} as const;

export const REQUEST_MODAL_BUTTONS = {
  CANCEL: 'Cancel',
  SUBMIT_REQUEST: 'Submit Asset Request',
  SUBMIT_REPORT: 'Submit Issue Report',
} as const;

export const PRIORITY_OPTIONS: { label: string; value: EmployeeRequestPriority; color: string }[] =
  [
    {
      label: 'Low',
      value: 'LOW',
      color:
        'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800',
    },
    {
      label: 'Medium',
      value: 'MEDIUM',
      color:
        'border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-950/40',
    },
    {
      label: 'High',
      value: 'HIGH',
      color:
        'border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-950/40',
    },
    {
      label: 'Critical',
      value: 'CRITICAL',
      color:
        'border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-950/40',
    },
  ];

export const REQUEST_MODAL_CATEGORIES = {
  ALL: 'All',
  LAPTOP: 'Laptop',
  MONITOR: 'Monitor',
  MOBILE: 'Mobile',
  DESKTOP: 'Desktop',
  ACCESSORIES: 'Accessories',
} as const;

export const REQUEST_MODAL_WORKFLOW_MODES = {
  NEW_ASSET: 'NEW_ASSET',
  REPORT_ISSUE: 'REPORT_ISSUE',
} as const;

export const REQUEST_MODAL_SESSION_ACTIONS = {
  CREATE_ASSET_REQUEST: 'create_asset_request',
  REPORT_ISSUE: 'report_issue',
} as const;

export const REQUEST_MODAL_ASSET_STATUSES = {
  AVAILABLE: 'Available',
  RETIRED: 'Retired',
  LOST: 'Lost',
} as const;

export const REQUEST_MODAL_REQUEST_TYPES = {
  ACCESSORY: 'ACCESSORY',
  NEW_HARDWARE: 'NEW_HARDWARE',
  MAINTENANCE: 'MAINTENANCE',
} as const;

export const REQUEST_MODAL_UI = {
  DEFAULT_LOCATION: 'Headquarters',
  SERIAL_FALLBACK: 'N/A',
  DEFAULT_HARDWARE_NAME: 'Allocated Hardware',
  REPORT_CATEGORY_PREFIX: '[Category: ',
  REPORT_CATEGORY_SUFFIX: ']\n\n',
  SELECT_PRIORITY_HELPER: '(Select one priority level)',
  CLEAR_SELECTION_ARIA: 'Clear selection',
  CLEAR_SEARCH_ARIA: 'Clear search',
  RADIO_SELECTED_ARIA: 'Selected',
  RADIO_UNSELECTED_ARIA: 'Unselected',
  AVAILABLE_LISTBOX_ARIA: 'Available assets list',
  NO_ASSETS_TITLE: 'No available assets match your criteria',
  NO_ASSETS_DESCRIPTION: 'Try clearing your search terms or selecting a different category',
  NO_ALLOCATED_ASSETS_WARNING:
    'You currently have no allocated equipment assigned to your account to report an issue on.',
  AVAILABLE_COUNT_HELPER: (filtered: number, total: number): string =>
    `${filtered} of ${total} hardware assets available`,
  ASSIGNED_COUNT_HELPER: (count: number): string => `${count} currently assigned hardware assets`,
  SELECT_AVAILABLE_ASSET_ERROR: 'Please select an available asset from the main pool.',
  REPORT_ISSUE_REQUIRED_ERROR: 'Please fill in all required issue report fields.',
  REQUEST_SUBMITTED_SUCCESS: (requestId: string): string =>
    `New asset request ${requestId} submitted to Admin & Managers! (${REQUEST_MODAL_MESSAGES.REQUEST_SUCCESS})`,
  REPORT_SUBMITTED_SUCCESS: (requestId: string): string =>
    `Issue report ${requestId} submitted for IT review! (${REQUEST_MODAL_MESSAGES.REPORT_SUCCESS})`,
} as const;

export const ISSUE_CATEGORIES = [
  'Hardware Malfunction / Boot Failure',
  'Physical Damage / Broken Screen / Casing',
  'Battery Degradation / Power Supply Drain',
  'Keyboard / Trackpad / Port Connectivity Issue',
  'Operating System / Software Crashes',
  'Damaged Peripheral / Cable / Charger',
  'Lost / Stolen Hardware Incident',
  'Other Issue / Routine Maintenance',
];
