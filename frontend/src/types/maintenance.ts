import type { AssetCategory, AssetStatus } from './asset';

export const MAINTENANCE_STATUSES = ['Open', 'In Progress', 'Completed', 'Cancelled'] as const;
export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];

export const MAINTENANCE_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export type MaintenancePriority = (typeof MAINTENANCE_PRIORITIES)[number];

export interface InitialTicketData {
  title?: string;
  description?: string;
  priority?: MaintenancePriority;
  linkedRequestId?: string;
}

export interface MaintenanceTicket {
  id: string;
  ticketId: string;
  assetId: string;
  title: string;
  description?: string;
  dueDate: string;
  cost?: number;
  status: MaintenanceStatus;
  priority?: MaintenancePriority;
  assignedTechnician?: string;
  createdAt: string;
  updatedAt: string;

  // Previous status of the asset before it was sent for maintenance
  previousAssetStatus?: AssetStatus;

  // Optional referenced asset attributes for convenience and performance
  assetName?: string;
  assetCategory?: AssetCategory;
  assetLocation?: string;
  assetDisplayId?: string;

  // Optional linked employee request ID if created from an issue report
  linkedRequestId?: string;
}

export interface CreateMaintenanceTicketInput {
  assetId: string;
  title: string;
  dueDate: string;
  description?: string;
  cost?: number;
  status?: MaintenanceStatus;
  priority?: MaintenancePriority;
  assignedTechnician?: string;
  previousAssetStatus?: AssetStatus;
  assetName?: string;
  assetCategory?: AssetCategory;
  assetLocation?: string;
  assetDisplayId?: string;
  linkedRequestId?: string;
}

export interface UpdateMaintenanceTicketInput {
  title?: string;
  description?: string;
  dueDate?: string;
  cost?: number;
  status?: MaintenanceStatus;
  priority?: MaintenancePriority;
  assignedTechnician?: string;
  assetId?: string;
  assetName?: string;
  assetCategory?: AssetCategory;
  assetLocation?: string;
  assetDisplayId?: string;
  linkedRequestId?: string;
}

export interface MaintenanceSummaryCounts {
  open: number;
  inProgress: number;
  overdue: number;
  completed: number;
  total: number;
}
