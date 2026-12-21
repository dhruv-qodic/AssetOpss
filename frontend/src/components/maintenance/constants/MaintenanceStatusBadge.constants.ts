/**
 * @description: Constants and styling definitions for MaintenanceStatusBadge component
 */
import type { MaintenanceStatus } from '@/types/maintenance';

export const MAINTENANCE_STATUS_KEYS = {
  OPEN: 'Open' as const,
  IN_PROGRESS: 'In Progress' as const,
  COMPLETED: 'Completed' as const,
  CANCELLED: 'Cancelled' as const,
  OVERDUE: 'Overdue' as const,
};

export const MAINTENANCE_STATUS_STYLES: Record<MaintenanceStatus | 'Overdue', string> = {
  Open: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50',
  'In Progress':
    'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/50',
  Completed:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
  Cancelled:
    'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700/80',
  Overdue:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50',
};

export const MAINTENANCE_STATUS_BADGE_CONSTANTS = {
  DEFAULT_STYLE: 'bg-slate-100 text-slate-700',
  BADGE_BASE_CLASS:
    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none transition-colors whitespace-nowrap',
  STATUSES: MAINTENANCE_STATUS_KEYS,
} as const;
