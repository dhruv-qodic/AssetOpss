/**
 * @description: Global constants and configuration definitions for Maintenance domain
 */
import type { MaintenanceStatus, MaintenancePriority } from '@/types/maintenance';

export const MAINTENANCE_STATUSES: readonly MaintenanceStatus[] = [
  'Open',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;

export const MAINTENANCE_PRIORITIES: readonly MaintenancePriority[] = [
  'Low',
  'Medium',
  'High',
  'Critical',
] as const;

export const MAINTENANCE_STORAGE_KEY = 'assetops_maintenance_tickets_v1';
