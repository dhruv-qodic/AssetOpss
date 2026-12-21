import { EMPLOYEE_WORKFLOW_MODES, EMPLOYEE_REQUEST_TYPES } from './employee.constants';

/**
 * @description: Constants, titles, button labels, badge configs, and notification messages for EmployeeDashboardRequests component
 */
import {
  Clock,
  CheckCircle2,
  XCircle,
  PackagePlus,
  Headphones,
  Wrench,
  RotateCcw,
  Sparkles,
  ClipboardList,
} from 'lucide-react';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
} from '@/types/employeePortal';

export const EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS = {
  TITLE: 'Asset Requests',
  SUBTITLE: 'Submitted requests & reported issues',
  NEW_REQUEST_BUTTON: 'New Request',
  VIEW_ALL: 'View All',
  VIEW_ALL_PATH: '/employee/requests',
  EMPTY_TITLE: 'No requests found',
  EMPTY_DESCRIPTION: "You haven't submitted any equipment requisitions or reported issues yet.",
  CREATE_FIRST_BUTTON: 'Create First Request',
  DELETE_SUCCESS_TOAST: (isIssue: boolean, id: string): string =>
    `${isIssue ? 'Issue report' : 'Asset request'} ${id} deleted successfully.`,
  DELETE_ARIA_LABEL: (isIssue: boolean, id: string): string =>
    `Delete ${isIssue ? 'Issue Report' : 'Request'} ${id}`,
  WORKFLOW_MODES: EMPLOYEE_WORKFLOW_MODES,
  REQUEST_TYPES: EMPLOYEE_REQUEST_TYPES,
} as const;

export const EMPLOYEE_DASHBOARD_REQUEST_STATUS_CONFIG: Record<
  EmployeeRequestStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  RESOLVED: {
    label: 'Resolved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  COMPLETED: {
    label: 'Resolved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  ACTION_TAKEN: {
    label: 'Action Taken',
    className:
      'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border-primary/20 dark:border-primary/30',
    icon: CheckCircle2,
  },
  REVIEWED: {
    label: 'Reviewed',
    className:
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    icon: CheckCircle2,
  },
  APPROVED: {
    label: 'Approved',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className:
      'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border-primary/20 dark:border-primary/30',
    icon: Clock,
  },
  REJECTED: {
    label: 'Rejected',
    className:
      'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    icon: XCircle,
  },
  PENDING: {
    label: 'Pending',
    className:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: Clock,
  },
};

export const EMPLOYEE_DASHBOARD_REQUEST_TYPE_CONFIG: Record<
  EmployeeRequestType,
  { label: string; icon: typeof PackagePlus; color: string }
> = {
  NEW_HARDWARE: { label: 'New Hardware', icon: PackagePlus, color: 'text-primary' },
  ACCESSORY: { label: 'Accessory', icon: Headphones, color: 'text-indigo-500' },
  MAINTENANCE: { label: 'Repair', icon: Wrench, color: 'text-amber-500' },
  UPGRADE: { label: 'Upgrade', icon: Sparkles, color: 'text-purple-500' },
  EQUIPMENT_RETURN: { label: 'Return', icon: RotateCcw, color: 'text-emerald-500' },
  DAMAGE_REPORT: { label: 'Damage Report', icon: Wrench, color: 'text-rose-500' },
  OTHER: { label: 'Request', icon: ClipboardList, color: 'text-slate-500' },
};

export const EMPLOYEE_DASHBOARD_REQUEST_PRIORITY_BADGES: Record<EmployeeRequestPriority, string> = {
  CRITICAL:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
  HIGH: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  MEDIUM:
    'bg-primary/10 text-primary border-primary/20 dark:bg-primary/20 dark:text-primary dark:border-primary/30',
  LOW: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};
