import type { HistoryActionType, HistoryActor, HistoryRecord } from '@/types/activity';
import { formatRelativeTime } from '@/utils/date';
import { getInitials } from '@/utils/string';
import { apiClient } from './apiClient';
import type { ApiPaginatedResponsePayload, ApiPaginationMeta } from './assetService';
import type { ApiResponsePayload } from './authService';

export interface ApiAuditLogActorRef {
  id?: string;
  _id?: string;
  employeeCode?: string;
  fullName?: string;
  email?: string;
  role?: string;
  department?: string;
}

export interface ApiAuditLog {
  id: string;
  logCode?: string;
  actorId: string | ApiAuditLogActorRef;
  actorRole: string;
  actionType: string;
  entityType: 'ASSET' | 'REQUEST' | 'TICKET' | 'PROFILE' | 'ALLOCATION' | 'EMPLOYEE';
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  isUnread?: boolean;
  createdAt: string;
}

export interface ListHistoryQueryParams {
  page?: number;
  limit?: number;
  category?: 'all' | 'asset' | 'employee' | 'allocation';
  entityType?: string;
  actionType?: string;
  search?: string;
  sortOrder?: 'newest' | 'oldest';
}

export interface ApiHistorySummary {
  totalHistory: number;
  assetActions: number;
  employeeActions: number;
  allocationActions: number;
}

function mapCategory(entityType: ApiAuditLog['entityType']): HistoryRecord['category'] {
  switch (entityType) {
    case 'EMPLOYEE':
    case 'PROFILE':
      return 'employee';
    case 'ALLOCATION':
    case 'REQUEST':
      return 'allocation';
    case 'ASSET':
    case 'TICKET':
    default:
      return 'asset';
  }
}

function mapEntityType(entityType: ApiAuditLog['entityType']): HistoryRecord['entityType'] {
  switch (entityType) {
    case 'EMPLOYEE':
    case 'PROFILE':
      return 'Employee';
    case 'ALLOCATION':
    case 'REQUEST':
      return 'Allocation';
    case 'ASSET':
    case 'TICKET':
    default:
      return 'Asset';
  }
}

function mapActionMeta(rawActionType: string): {
  actionType: HistoryActionType;
  action: string;
  badgeLabel: string;
  variant: NonNullable<HistoryRecord['statusBadge']>['variant'];
  badgeClass: string;
} {
  switch (rawActionType.toUpperCase()) {
    case 'ASSET_CREATED':
      return {
        actionType: 'asset_created',
        action: 'Asset Created',
        badgeLabel: 'Created',
        variant: 'emerald',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'ASSET_UPDATED':
    case 'ASSET_BULK_STATUS_UPDATED':
      return {
        actionType: 'asset_updated',
        action: 'Asset Updated',
        badgeLabel: 'Updated',
        variant: 'blue',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'ASSET_DELETED':
      return {
        actionType: 'asset_deleted',
        action: 'Asset Deleted',
        badgeLabel: 'Deleted',
        variant: 'rose',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'ASSET_ALLOCATED':
      return {
        actionType: 'allocation_assigned',
        action: 'Hardware Allocated',
        badgeLabel: 'Allocated',
        variant: 'indigo',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    case 'ASSET_REALLOCATED':
      return {
        actionType: 'allocation_reallocated',
        action: 'Hardware Reallocated',
        badgeLabel: 'Reallocated',
        variant: 'purple',
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      };
    case 'ASSET_DEALLOCATED':
    case 'ASSET_BULK_DEALLOCATED':
      return {
        actionType: 'allocation_returned',
        action: 'Hardware Returned',
        badgeLabel: 'Returned',
        variant: 'blue',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 'ALLOCATION_RETURN_REQUESTED':
      return {
        actionType: 'allocation_returned',
        action: 'Return Requested',
        badgeLabel: 'Return Requested',
        variant: 'amber',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'EMPLOYEE_CREATED':
    case 'EMPLOYEES_BULK_IMPORTED':
      return {
        actionType: 'employee_created',
        action: 'Employee Onboarded',
        badgeLabel: 'Created',
        variant: 'emerald',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'EMPLOYEE_UPDATED':
      return {
        actionType: 'employee_updated',
        action: 'Employee Updated',
        badgeLabel: 'Updated',
        variant: 'blue',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'EMPLOYEE_DEACTIVATED':
      return {
        actionType: 'employee_offboarded',
        action: 'Employee Deactivated',
        badgeLabel: 'Deactivated',
        variant: 'rose',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'MAINTENANCE_TICKET_CREATED':
      return {
        actionType: 'asset_maintenance',
        action: 'Maintenance Ticket Created',
        badgeLabel: 'Maintenance',
        variant: 'amber',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'MAINTENANCE_TICKET_UPDATED':
      return {
        actionType: 'asset_maintenance',
        action: 'Maintenance Ticket Updated',
        badgeLabel: 'Maintenance',
        variant: 'amber',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'MAINTENANCE_TICKET_DELETED':
      return {
        actionType: 'asset_deleted',
        action: 'Maintenance Ticket Deleted',
        badgeLabel: 'Deleted',
        variant: 'rose',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    default:
      return {
        actionType: 'updated',
        action: rawActionType.replace(/_/g, ' '),
        badgeLabel: 'Updated',
        variant: 'slate',
        badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
      };
  }
}

function flattenMetadata(
  raw: Record<string, unknown> | undefined,
): Record<string, string | number | boolean | undefined> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const result: Record<string, string | number | boolean | undefined> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value === undefined
    ) {
      result[key] = value;
    } else if (value !== null) {
      result[key] = JSON.stringify(value);
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function mapApiAuditLogToHistoryRecord(log: ApiAuditLog): HistoryRecord {
  const actorRef =
    typeof log.actorId === 'object' && log.actorId !== null ? log.actorId : null;
  const actorName = actorRef?.fullName || log.actorRole || 'System User';
  const actor: HistoryActor = {
    name: actorName,
    email: actorRef?.email || `${actorName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@assetops.local`,
    role: actorRef?.role || log.actorRole || 'STAFF',
    avatarInitials: getInitials(actorName),
  };

  const meta = log.metadata ?? {};
  const actionMeta = mapActionMeta(log.actionType);
  const entityName =
    (typeof meta.assetName === 'string' && meta.assetName) ||
    (typeof meta.employeeName === 'string' && meta.employeeName) ||
    (typeof meta.ticketCode === 'string' && meta.ticketCode) ||
    log.summary;

  const entityId =
    (typeof meta.assetTag === 'string' && meta.assetTag) ||
    (typeof meta.employeeCode === 'string' && meta.employeeCode) ||
    (typeof meta.ticketCode === 'string' && meta.ticketCode) ||
    String(log.entityId);

  const logCode =
    (typeof log.logCode === 'string' && log.logCode.trim()) ||
    `ACT-${String(log.id).slice(-4).toUpperCase()}`;

  return {
    id: log.id,
    logCode,
    category: mapCategory(log.entityType),
    action: actionMeta.action,
    actionType: actionMeta.actionType,
    type: actionMeta.actionType,
    title: log.summary,
    description: log.summary,
    entityName,
    entityId,
    entityType: mapEntityType(log.entityType),
    actor,
    department: actorRef?.department,
    timestamp: log.createdAt,
    relativeTime: formatRelativeTime(log.createdAt),
    statusBadge: {
      label: actionMeta.badgeLabel,
      variant: actionMeta.variant,
    },
    badge: actionMeta.badgeLabel,
    badgeClass: actionMeta.badgeClass,
    isUnread: log.isUnread ?? false,
    metadata: flattenMetadata(log.metadata),
  };
}

export async function listHistoryApi(
  params: ListHistoryQueryParams = {},
): Promise<{ records: HistoryRecord[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAuditLog[]>>('/history', {
    params,
  });

  return {
    records: Array.isArray(data.data) ? data.data.map(mapApiAuditLogToHistoryRecord) : [],
    pagination: data.pagination,
  };
}

export async function fetchAllHistoryApi(
  params: Omit<ListHistoryQueryParams, 'page' | 'limit'> = {},
): Promise<HistoryRecord[]> {
  const firstPage = await listHistoryApi({ ...params, page: 1, limit: 100 });
  const allRecords = [...firstPage.records];
  const totalPages = Math.min(firstPage.pagination?.totalPages ?? 1, 5);

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await listHistoryApi({ ...params, page, limit: 100 });
    allRecords.push(...nextPage.records);
  }

  return allRecords;
}

export async function getHistorySummaryApi(): Promise<ApiHistorySummary> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiHistorySummary>>('/history/summary');
  return data.data;
}

export async function getHistoryByIdApi(id: string): Promise<HistoryRecord> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiAuditLog>>(
    `/history/${encodeURIComponent(id)}`,
  );
  return mapApiAuditLogToHistoryRecord(data.data);
}

export async function markHistoryAsReadApi(id: string): Promise<HistoryRecord> {
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAuditLog>>(
    `/history/${encodeURIComponent(id)}/read`,
  );
  return mapApiAuditLogToHistoryRecord(data.data);
}

export async function markAllHistoryAsReadApi(): Promise<{ modifiedCount: number }> {
  const { data } = await apiClient.patch<ApiResponsePayload<{ modifiedCount: number }>>(
    '/history/read-all',
  );
  return data.data;
}
