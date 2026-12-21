import React from 'react';
import {
  Laptop,
  Headphones,
  Wrench,
  Sparkles,
  RotateCcw,
  AlertCircle,
  Box,
  Clock,
  Activity,
  CheckCircle2,
  ShieldCheck,
  X,
  Layers,
} from 'lucide-react';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import type { DateRangeFilter } from '@/components/employee/constants/EmployeeRequestFiltersBar.constants';

export const CATEGORY_FACETS: {
  label: string;
  value: EmployeeRequestType;
  icon: React.ReactNode;
}[] = [
  {
    label: 'New Hardware',
    value: 'NEW_HARDWARE',
    icon: <Laptop className="size-4 text-blue-500" />,
  },
  {
    label: 'Accessory / Peripheral',
    value: 'ACCESSORY',
    icon: <Headphones className="size-4 text-indigo-500" />,
  },
  {
    label: 'Repair & Maintenance',
    value: 'MAINTENANCE',
    icon: <Wrench className="size-4 text-amber-500" />,
  },
  {
    label: 'Hardware Upgrade',
    value: 'UPGRADE',
    icon: <Sparkles className="size-4 text-purple-500" />,
  },
  {
    label: 'Equipment Return',
    value: 'EQUIPMENT_RETURN',
    icon: <RotateCcw className="size-4 text-emerald-500" />,
  },
  {
    label: 'Damage Report',
    value: 'DAMAGE_REPORT',
    icon: <AlertCircle className="size-4 text-rose-500" />,
  },
  { label: 'Other Request', value: 'OTHER', icon: <Box className="size-4 text-slate-400" /> },
];

export const STATUS_FACETS: {
  label: string;
  value: EmployeeRequestStatus;
  icon: React.ReactNode;
}[] = [
  { label: 'Pending Review', value: 'PENDING', icon: <Clock className="size-4 text-amber-500" /> },
  { label: 'Reviewed', value: 'REVIEWED', icon: <Activity className="size-4 text-blue-500" /> },
  {
    label: 'Action Taken',
    value: 'ACTION_TAKEN',
    icon: <CheckCircle2 className="size-4 text-emerald-500" />,
  },
  {
    label: 'Resolved / Closed',
    value: 'RESOLVED',
    icon: <ShieldCheck className="size-4 text-purple-500" />,
  },
  { label: 'Rejected', value: 'REJECTED', icon: <X className="size-4 text-slate-400" /> },
];

export const PRIORITY_FACETS: {
  label: string;
  value: EmployeeRequestPriority;
  icon: React.ReactNode;
}[] = [
  {
    label: 'Critical Priority',
    value: 'CRITICAL',
    icon: <AlertCircle className="size-4 text-rose-500" />,
  },
  {
    label: 'High Priority',
    value: 'HIGH',
    icon: <AlertCircle className="size-4 text-amber-500" />,
  },
  {
    label: 'Medium Priority',
    value: 'MEDIUM',
    icon: <AlertCircle className="size-4 text-blue-500" />,
  },
  {
    label: 'Low Priority',
    value: 'LOW',
    icon: <AlertCircle className="size-4 text-slate-400" />,
  },
];

export const DATE_RANGE_FACETS: {
  label: string;
  value: DateRangeFilter;
  description: string;
}[] = [
  { label: 'All Time (Any Date)', value: 'ALL', description: 'Show records from all dates' },
  { label: 'Today', value: 'TODAY', description: 'Logged during current calendar day' },
  { label: 'Last 7 Days', value: 'LAST_7_DAYS', description: 'Within the past calendar week' },
  { label: 'Last 30 Days', value: 'LAST_30_DAYS', description: 'Within the past 30 days' },
  { label: 'This Month', value: 'THIS_MONTH', description: 'Logged within the current month' },
  { label: 'Last 90 Days', value: 'LAST_90_DAYS', description: 'Within the past 3 months' },
  { label: 'This Year', value: 'THIS_YEAR', description: 'Logged within current calendar year' },
];

export const WORKFLOW_FACETS: {
  label: string;
  value: EmployeeRequestWorkflowMode | 'ALL';
  icon: React.ReactNode;
}[] = [
  {
    label: 'All Requests & Issues',
    value: 'ALL',
    icon: <Layers className="size-4 text-slate-400" />,
  },
  {
    label: 'Equipment Requisitions',
    value: 'NEW_ASSET',
    icon: <Laptop className="size-4 text-blue-500" />,
  },
  {
    label: 'Issue Reports',
    value: 'REPORT_ISSUE',
    icon: <Wrench className="size-4 text-amber-500" />,
  },
];

export const EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS = {
  CATEGORY_FACETS,
  STATUS_FACETS,
  PRIORITY_FACETS,
  DATE_RANGE_FACETS,
  WORKFLOW_FACETS,
  TABS: {
    CATEGORY: 'category',
    STATUS: 'status',
    PRIORITY: 'priority',
    DATE: 'date',
    WORKFLOW: 'workflow',
  },
  LABELS: {
    TRIGGER: 'Filter',
    TRIGGER_ARIA: 'Open filter popover',
    DIALOG_ARIA: 'Filter panel',
    HEADER_TITLE: 'Filters',
    SELECTED_SUFFIX: 'Selected',
    CLOSE_ARIA: 'Close filters panel',
    TAB_CATEGORY: 'Category',
    TAB_STATUS: 'Status',
    TAB_PRIORITY: 'Priority',
    TAB_DATE: 'Date Range',
    TAB_WORKFLOW: 'Request Kind',
    SECTION_CATEGORY: 'Asset & Request Categories',
    SECTION_STATUS: 'Request Statuses',
    SECTION_PRIORITY: 'Priority Levels',
    SECTION_DATE: 'Created Date Range',
    SECTION_WORKFLOW: 'Submission Workflow Kind',
    CUSTOM_DATE_RANGE: 'Custom Date Range',
    FROM: 'From',
    TO: 'To',
    SELECT_ALL: 'Select All',
    CLEAR: 'Clear',
    RESET: 'Reset',
    RESET_FILTERS: 'Reset Filters',
    CANCEL: 'Cancel',
    APPLY_FILTERS: 'Apply Filters',
  },
} as const;
