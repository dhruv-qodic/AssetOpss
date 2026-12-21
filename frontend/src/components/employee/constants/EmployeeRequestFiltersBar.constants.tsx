/**
 * @description: Constants, configuration values, and text strings for EmployeeRequestFiltersBarx component
 */
import {
  Tag,
  Activity,
  Calendar,
  Layers,
  AlertCircle,
  Laptop,
  Headphones,
  Wrench,
  Sparkles,
  RotateCw,
  PackagePlus,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { SelectOption } from '@/components/ui/select';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';

export type DateRangeFilter =
  'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH' | 'LAST_90_DAYS' | 'THIS_YEAR';

export interface EmployeeRequestFilters {
  search: string;
  status: EmployeeRequestStatus | 'ALL';
  type: EmployeeRequestType | 'ALL';
  priority: EmployeeRequestPriority | 'ALL';
  dateRange: DateRangeFilter;
  startDate?: string;
  endDate?: string;
  workflowMode: EmployeeRequestWorkflowMode | 'ALL';
  categories?: EmployeeRequestType[];
  statuses?: EmployeeRequestStatus[];
  priorities?: EmployeeRequestPriority[];
}

export const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All Statuses', value: 'ALL', icon: <Layers className="size-3.5 text-slate-400" /> },
  {
    label: 'Pending Review',
    value: 'PENDING',
    icon: <Clock className="size-3.5 text-amber-500" />,
  },
  { label: 'Reviewed', value: 'REVIEWED', icon: <Activity className="size-3.5 text-blue-500" /> },
  {
    label: 'Action Taken',
    value: 'ACTION_TAKEN',
    icon: <CheckCircle2 className="size-3.5 text-emerald-500" />,
  },
  {
    label: 'Resolved / Closed',
    value: 'RESOLVED',
    icon: <CheckCircle2 className="size-3.5 text-purple-500" />,
  },
  { label: 'Rejected', value: 'REJECTED', icon: <X className="size-3.5 text-slate-400" /> },
];

export const TYPE_FILTER_OPTIONS: SelectOption[] = [
  {
    label: 'All Types & Categories',
    value: 'ALL',
    icon: <Tag className="size-3.5 text-slate-400" />,
  },
  {
    label: 'New Hardware',
    value: 'NEW_HARDWARE',
    icon: <Laptop className="size-3.5 text-blue-500" />,
  },
  {
    label: 'Accessory / Peripheral',
    value: 'ACCESSORY',
    icon: <Headphones className="size-3.5 text-indigo-500" />,
  },
  {
    label: 'Repair / Maintenance',
    value: 'MAINTENANCE',
    icon: <Wrench className="size-3.5 text-amber-500" />,
  },
  {
    label: 'Hardware Upgrade',
    value: 'UPGRADE',
    icon: <Sparkles className="size-3.5 text-purple-500" />,
  },
  {
    label: 'Equipment Return',
    value: 'EQUIPMENT_RETURN',
    icon: <RotateCw className="size-3.5 text-emerald-500" />,
  },
  {
    label: 'Damage Report',
    value: 'DAMAGE_REPORT',
    icon: <Wrench className="size-3.5 text-rose-500" />,
  },
  {
    label: 'Other Request',
    value: 'OTHER',
    icon: <PackagePlus className="size-3.5 text-slate-400" />,
  },
];

export const PRIORITY_FILTER_OPTIONS: SelectOption[] = [
  {
    label: 'All Priorities',
    value: 'ALL',
    icon: <AlertCircle className="size-3.5 text-slate-400" />,
  },
  {
    label: 'Critical Priority',
    value: 'CRITICAL',
    icon: <AlertCircle className="size-3.5 text-rose-500" />,
  },
  {
    label: 'High Priority',
    value: 'HIGH',
    icon: <AlertCircle className="size-3.5 text-amber-500" />,
  },
  {
    label: 'Medium Priority',
    value: 'MEDIUM',
    icon: <AlertCircle className="size-3.5 text-blue-500" />,
  },
  {
    label: 'Low Priority',
    value: 'LOW',
    icon: <AlertCircle className="size-3.5 text-slate-400" />,
  },
];

export const DATE_RANGE_OPTIONS: SelectOption[] = [
  {
    label: 'All Time (Any Date)',
    value: 'ALL',
    icon: <Calendar className="size-3.5 text-slate-400" />,
  },
  { label: 'Today', value: 'TODAY', icon: <Calendar className="size-3.5 text-blue-500" /> },
  {
    label: 'Last 7 Days',
    value: 'LAST_7_DAYS',
    icon: <Calendar className="size-3.5 text-blue-500" />,
  },
  {
    label: 'Last 30 Days',
    value: 'LAST_30_DAYS',
    icon: <Calendar className="size-3.5 text-blue-500" />,
  },
  {
    label: 'This Month',
    value: 'THIS_MONTH',
    icon: <Calendar className="size-3.5 text-indigo-500" />,
  },
  {
    label: 'Last 90 Days',
    value: 'LAST_90_DAYS',
    icon: <Calendar className="size-3.5 text-purple-500" />,
  },
  {
    label: 'This Year',
    value: 'THIS_YEAR',
    icon: <Calendar className="size-3.5 text-emerald-500" />,
  },
];

export const WORKFLOW_OPTIONS: SelectOption[] = [
  {
    label: 'All Requisitions & Issues',
    value: 'ALL',
    icon: <Layers className="size-3.5 text-slate-400" />,
  },
  {
    label: 'Equipment Requisitions',
    value: 'NEW_ASSET',
    icon: <Laptop className="size-3.5 text-blue-500" />,
  },
  {
    label: 'Issue Reports',
    value: 'REPORT_ISSUE',
    icon: <Wrench className="size-3.5 text-amber-500" />,
  },
];

export const PAGE_SIZE_OPTIONS: SelectOption[] = [
  { label: '5 per page', value: '5' },
  { label: '10 per page', value: '10' },
  { label: '20 per page', value: '20' },
  { label: '50 per page', value: '50' },
];

export const EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS = {
  SEARCH_PLACEHOLDER: 'Search by request ID, title, asset, or description...',
  CLEAR_SEARCH_ARIA_LABEL: 'Clear search',
  ROWS_LABEL: 'Rows:',
  VIEW_MODES: {
    TABLE: 'table',
    GRID: 'grid',
  },
  VIEW_MODE_LABELS: {
    TABLE: 'Table View',
    GRID: 'Grid View',
  },
  FILTER_BADGE_PREFIXES: {
    CATEGORY: 'Category: ',
    STATUS: 'Status: ',
    PRIORITY: 'Priority: ',
    DATE: 'Date: ',
    KIND: 'Kind: ',
  },
  DATE_RANGE_TEXT: {
    ANY: 'Any',
    TO: ' to ',
  },
  RESET_FILTERS_BUTTON: 'Reset Filters',
  SHOWING_TEXT: 'Showing ',
  OF_TEXT: ' of ',
  REQUESTS_TEXT: ' requests',
} as const;

/**
 * Checks whether an ISO date string falls into the specified DateRangeFilter window
 */
export function matchesDateRange(
  createdAtStr: string,
  range: DateRangeFilter,
  startDate?: string,
  endDate?: string,
): boolean {
  const d = new Date(createdAtStr);
  if (isNaN(d.getTime())) return true;

  if (startDate) {
    const s = new Date(startDate);
    s.setHours(0, 0, 0, 0);
    if (d < s) return false;
  }
  if (endDate) {
    const e = new Date(endDate);
    e.setHours(23, 59, 59, 999);
    if (d > e) return false;
  }

  if (range === 'ALL') return true;
  const now = new Date();

  switch (range) {
    case 'TODAY':
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    case 'LAST_7_DAYS': {
      const diffMs = now.getTime() - d.getTime();
      return diffMs >= 0 && diffMs <= 7 * 24 * 60 * 60 * 1000;
    }
    case 'LAST_30_DAYS': {
      const diffMs = now.getTime() - d.getTime();
      return diffMs >= 0 && diffMs <= 30 * 24 * 60 * 60 * 1000;
    }
    case 'THIS_MONTH':
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    case 'LAST_90_DAYS': {
      const diffMs = now.getTime() - d.getTime();
      return diffMs >= 0 && diffMs <= 90 * 24 * 60 * 60 * 1000;
    }
    case 'THIS_YEAR':
      return d.getFullYear() === now.getFullYear();
    default:
      return true;
  }
}
