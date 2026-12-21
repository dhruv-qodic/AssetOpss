import { apiClient } from './apiClient';
import type { ApiPaginatedResponsePayload, ApiPaginationMeta } from './assetService';
import type { ApiResponsePayload } from './authService';

export type BackendAllocationStatus = 'ACTIVE' | 'RETURN_REQUESTED' | 'COMPLETED';

export interface ApiAllocationAssetRef {
  id: string;
  assetTag: string;
  name: string;
  category?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  status: string;
  location?: string;
  image?: string;
}

export interface ApiAllocationEmployeeRef {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  department?: string;
  designation?: string;
  avatar?: string;
  status?: string;
  role?: string;
}

export interface ApiAllocation {
  id: string;
  assetId: string | ApiAllocationAssetRef;
  employeeId: string | ApiAllocationEmployeeRef;
  assignedBy?: string | Partial<ApiAllocationEmployeeRef>;
  checkedInAt: string;
  expectedReturnDate?: string | null;
  checkedOutAt?: string | null;
  status: BackendAllocationStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListAllocationsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  employeeId?: string;
  assetId?: string;
  search?: string;
}

export interface CheckInAllocationApiPayload {
  assetId: string;
  employeeId: string;
  expectedReturnDate?: string | null;
  notes?: string;
}

export interface CheckOutAllocationApiPayload {
  notes?: string;
}

export interface BulkCheckOutApiPayload {
  assetIds: string[];
  notes?: string;
}

export interface BulkCheckOutResponseData {
  deallocatedCount: number;
  allocationsCompleted: number;
  assetsRestored: number;
  assetIds: string[];
}

export async function listAllocationsApi(
  params: ListAllocationsQueryParams = {},
): Promise<{ allocations: ApiAllocation[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAllocation[]>>(
    '/allocations',
    { params },
  );

  return {
    allocations: Array.isArray(data.data) ? data.data : [],
    pagination: data.pagination,
  };
}

export async function getMyAllocationsApi(
  params: { page?: number; limit?: number; status?: 'all' | BackendAllocationStatus } = {},
): Promise<{ allocations: ApiAllocation[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAllocation[]>>(
    '/allocations/my',
    { params },
  );

  return {
    allocations: Array.isArray(data.data) ? data.data : [],
    pagination: data.pagination,
  };
}

export async function checkInAllocationApi(
  payload: CheckInAllocationApiPayload,
): Promise<ApiAllocation> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiAllocation>>(
    '/allocations/check-in',
    payload,
  );
  return data.data;
}

export async function checkOutAllocationApi(
  allocationId: string,
  payload: CheckOutAllocationApiPayload = {},
): Promise<ApiAllocation> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiAllocation>>(
    `/allocations/${encodeURIComponent(allocationId)}/check-out`,
    payload,
  );
  return data.data;
}

export async function deallocateAssetApi(
  assetId: string,
  payload: CheckOutAllocationApiPayload = {},
): Promise<ApiAllocation> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiAllocation>>(
    `/allocations/asset/${encodeURIComponent(assetId)}/check-out`,
    payload,
  );
  return data.data;
}

export async function bulkDeallocateAssetsApi(
  payload: BulkCheckOutApiPayload,
): Promise<BulkCheckOutResponseData> {
  const { data } = await apiClient.post<ApiResponsePayload<BulkCheckOutResponseData>>(
    '/allocations/bulk-check-out',
    payload,
  );
  return data.data;
}

export async function requestAllocationReturnApi(
  allocationId: string,
  payload: CheckOutAllocationApiPayload = {},
): Promise<ApiAllocation> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiAllocation>>(
    `/allocations/${encodeURIComponent(allocationId)}/request-return`,
    payload,
  );
  return data.data;
}
