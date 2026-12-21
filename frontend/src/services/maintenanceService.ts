import type { AssetCategory, AssetStatus } from '@/types/asset';
import type {
  CreateMaintenanceTicketInput,
  MaintenancePriority,
  MaintenanceStatus,
  MaintenanceTicket,
  UpdateMaintenanceTicketInput,
} from '@/types/maintenance';
import { apiClient } from './apiClient';
import type { ApiPaginatedResponsePayload, ApiPaginationMeta } from './assetService';
import type { ApiResponsePayload } from './authService';

export type BackendTicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESOLVED'
  | 'CLOSED';

export type BackendTicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL';

export interface ApiTicketAssetRef {
  id: string;
  assetTag: string;
  name: string;
  category?: string;
  location?: string;
  serialNumber?: string;
  status?: string;
}

export interface ApiTicket {
  id: string;
  ticketCode: string;
  assetId: string | ApiTicketAssetRef;
  reportedBy?: string | { id: string; employeeCode?: string; fullName?: string; email?: string };
  assignedTech?: string;
  issueTitle: string;
  description?: string;
  priority: BackendTicketPriority;
  status: BackendTicketStatus;
  dueDate?: string | null;
  repairCost?: number;
  previousAssetStatus?: string;
  linkedRequestId?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListTicketsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  assetId?: string;
  search?: string;
}

export interface CreateTicketApiPayload {
  assetId: string;
  issueTitle: string;
  description?: string;
  priority?: BackendTicketPriority;
  assignedTech?: string;
  dueDate?: string | null;
  repairCost?: number;
  linkedRequestId?: string | null;
}

export interface UpdateTicketApiPayload {
  issueTitle?: string;
  description?: string;
  priority?: BackendTicketPriority;
  status?: BackendTicketStatus;
  assignedTech?: string;
  dueDate?: string | null;
  repairCost?: number;
}

export function toFrontendTicketStatus(status: string): MaintenanceStatus {
  switch (status.toUpperCase()) {
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'COMPLETED':
    case 'RESOLVED':
      return 'Completed';
    case 'CANCELLED':
    case 'CLOSED':
      return 'Cancelled';
    case 'OPEN':
    default:
      return 'Open';
  }
}

export function toBackendTicketStatus(status: MaintenanceStatus): BackendTicketStatus {
  switch (status) {
    case 'In Progress':
      return 'IN_PROGRESS';
    case 'Completed':
      return 'COMPLETED';
    case 'Cancelled':
      return 'CANCELLED';
    case 'Open':
    default:
      return 'OPEN';
  }
}

export function toFrontendTicketPriority(priority: string | undefined): MaintenancePriority {
  switch ((priority || 'MEDIUM').toUpperCase()) {
    case 'LOW':
      return 'Low';
    case 'HIGH':
      return 'High';
    case 'CRITICAL':
    case 'URGENT':
      return 'Critical';
    case 'MEDIUM':
    default:
      return 'Medium';
  }
}

export function toBackendTicketPriority(
  priority: MaintenancePriority | undefined,
): BackendTicketPriority {
  switch (priority) {
    case 'Low':
      return 'LOW';
    case 'High':
      return 'HIGH';
    case 'Critical':
      return 'CRITICAL';
    case 'Medium':
    default:
      return 'MEDIUM';
  }
}

function toFrontendAssetStatus(status: string | undefined): AssetStatus | undefined {
  if (!status) return undefined;
  switch (status.toUpperCase()) {
    case 'ALLOCATED':
      return 'Allocated';
    case 'MAINTENANCE':
      return 'Maintenance';
    case 'RETIRED':
      return 'Retired';
    case 'AVAILABLE':
    default:
      return 'Available';
  }
}

function formatDateOnly(isoOrDate: string | null | undefined, fallback: string): string {
  if (!isoOrDate) return fallback;
  const trimmed = isoOrDate.trim();
  if (!trimmed) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().split('T')[0];
}

export function mapApiTicketToFrontendTicket(apiTicket: ApiTicket): MaintenanceTicket {
  const assetRef =
    typeof apiTicket.assetId === 'object' && apiTicket.assetId !== null
      ? apiTicket.assetId
      : null;

  const resolvedAssetId = assetRef ? assetRef.id : String(apiTicket.assetId);
  const createdDateFallback = formatDateOnly(apiTicket.createdAt, new Date().toISOString().split('T')[0]);

  return {
    id: apiTicket.id,
    ticketId: apiTicket.ticketCode,
    assetId: resolvedAssetId,
    title: apiTicket.issueTitle,
    description: apiTicket.description || undefined,
    dueDate: formatDateOnly(apiTicket.dueDate, createdDateFallback),
    cost: apiTicket.repairCost ?? 0,
    status: toFrontendTicketStatus(apiTicket.status),
    priority: toFrontendTicketPriority(apiTicket.priority),
    assignedTechnician: apiTicket.assignedTech || undefined,
    previousAssetStatus: toFrontendAssetStatus(apiTicket.previousAssetStatus),
    assetName: assetRef?.name,
    assetCategory: assetRef?.category as AssetCategory | undefined,
    assetLocation: assetRef?.location,
    assetDisplayId: assetRef?.assetTag,
    linkedRequestId: apiTicket.linkedRequestId || undefined,
    createdAt: apiTicket.createdAt,
    updatedAt: apiTicket.updatedAt,
  };
}

export async function listTicketsApi(
  params: ListTicketsQueryParams = {},
): Promise<{ tickets: MaintenanceTicket[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiTicket[]>>('/maintenance', {
    params,
  });

  return {
    tickets: Array.isArray(data.data) ? data.data.map(mapApiTicketToFrontendTicket) : [],
    pagination: data.pagination,
  };
}

export async function fetchAllTicketsApi(
  params: Omit<ListTicketsQueryParams, 'page' | 'limit'> = {},
): Promise<MaintenanceTicket[]> {
  const firstPage = await listTicketsApi({ ...params, page: 1, limit: 100 });
  const allTickets = [...firstPage.tickets];
  const totalPages = firstPage.pagination?.totalPages ?? 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await listTicketsApi({ ...params, page, limit: 100 });
    allTickets.push(...nextPage.tickets);
  }

  return allTickets;
}

export async function createTicketApi(
  input: CreateMaintenanceTicketInput,
): Promise<MaintenanceTicket> {
  const payload: CreateTicketApiPayload = {
    assetId: input.assetId,
    issueTitle: input.title.trim(),
    description: input.description?.trim() || '',
    priority: toBackendTicketPriority(input.priority),
    assignedTech: input.assignedTechnician?.trim() || '',
    dueDate: input.dueDate || null,
    repairCost: input.cost ?? 0,
    linkedRequestId: input.linkedRequestId || null,
  };

  const { data } = await apiClient.post<ApiResponsePayload<ApiTicket>>('/maintenance', payload);
  return mapApiTicketToFrontendTicket(data.data);
}

export async function updateTicketApi(
  id: string,
  updates: UpdateMaintenanceTicketInput,
): Promise<MaintenanceTicket> {
  const payload: UpdateTicketApiPayload = {};

  if (updates.title !== undefined) payload.issueTitle = updates.title.trim();
  if (updates.description !== undefined) payload.description = updates.description.trim();
  if (updates.priority !== undefined) payload.priority = toBackendTicketPriority(updates.priority);
  if (updates.status !== undefined) payload.status = toBackendTicketStatus(updates.status);
  if (updates.assignedTechnician !== undefined)
    payload.assignedTech = updates.assignedTechnician.trim();
  if (updates.dueDate !== undefined) payload.dueDate = updates.dueDate || null;
  if (updates.cost !== undefined) payload.repairCost = updates.cost;

  const { data } = await apiClient.patch<ApiResponsePayload<ApiTicket>>(
    `/maintenance/${encodeURIComponent(id)}`,
    payload,
  );
  return mapApiTicketToFrontendTicket(data.data);
}

export async function deleteTicketApi(id: string): Promise<{ id: string; ticketCode: string }> {
  const { data } = await apiClient.delete<
    ApiResponsePayload<{ id: string; ticketCode: string; assetId: string }>
  >(`/maintenance/${encodeURIComponent(id)}`);
  return { id: data.data.id, ticketCode: data.data.ticketCode };
}
