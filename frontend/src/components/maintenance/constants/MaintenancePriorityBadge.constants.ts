/**
 * @description: Constants and styling definitions for MaintenancePriorityBadge component
 */
import type { MaintenancePriority } from '@/types/maintenance';

export const MAINTENANCE_PRIORITY_KEYS = {
  LOW: 'Low' as MaintenancePriority,
  MEDIUM: 'Medium' as MaintenancePriority,
  HIGH: 'High' as MaintenancePriority,
  CRITICAL: 'Critical' as MaintenancePriority,
} as const;

export const MAINTENANCE_PRIORITY_STYLES: Record<MaintenancePriority, string> = {
  Low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Medium: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  High: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Critical: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
};

export const MAINTENANCE_PRIORITY_DOT_STYLES: Record<MaintenancePriority, string> = {
  Critical: 'bg-rose-500 animate-pulse',
  High: 'bg-amber-500',
  Medium: 'bg-blue-500',
  Low: 'bg-slate-400',
};

export const MAINTENANCE_PRIORITY_BADGE_CONSTANTS = {
  DEFAULT_PRIORITY: MAINTENANCE_PRIORITY_KEYS.MEDIUM,
  DEFAULT_STYLE: 'bg-slate-100 text-slate-700',
  DEFAULT_DOT_STYLE: 'bg-slate-400',
  DOT_BASE_CLASS: 'size-1.5 rounded-full',
  BADGE_BASE_CLASS:
    'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium select-none',
} as const;
