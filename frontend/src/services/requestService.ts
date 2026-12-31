import type {
  CreateEmployeeRequestInput,
  EmployeeAssetRequest,
  EmployeeRequestPriority,
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import { apiClient } from './apiClient';
import type { ApiPaginatedResponsePayload, ApiPaginationMeta } from './assetService';
import type { ApiResponsePayload } from './authService';

export interface ApiAssetRequest {
  id: string;
  requestCode: string;
  employeeId: string;
  employeeCode?: string;
  employeeName: string;
  employeeEmail: string;
  department?: string;
  type: EmployeeRequestType;
  workflowMode: EmployeeRequestWorkflowMode;
  issueCategory?: string;
  title: string;
  description: string;
  assetId?: string | null;
  assetTag?: string;
  assetName?: string;
  priority: EmployeeRequestPriority;
  status: EmployeeRequestStatus;

  isReviewed?: boolean;
  reviewedAt?: string | null;
  reviewedBy?: string;
  reviewNotes?: string;

  isActionTaken?: boolean;
  actionTakenAt?: string | null;
  actionTakenBy?: string;
  actionNotes?: string;

  isResolved?: boolean;
  resolvedAt?: string | null;
  resolvedBy?: string;
  resolutionNotes?: string;

  isRejected?: boolean;
  rejectedAt?: string | null;
  rejectedBy?: string;
  rejectionReason?: string;

  createdAt: string;
  updatedAt: string;
}

export interface ListRequestsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  workflowMode?: string;
  priority?: string;
  type?: string;
  search?: string;
}

export function mapApiRequestToFrontend(api: ApiAssetRequest): EmployeeAssetRequest {
  return {
    id: api.id,
    requestId: api.requestCode,
    employeeId: api.employeeCode || api.employeeId,
    employeeUserId: api.employeeId,
    employeeName: api.employeeName,
    employeeEmail: api.employeeEmail,
    department: api.department || 'General',
    type: api.type,
    workflowMode: api.workflowMode,
    issueCategory: api.issueCategory || undefined,
    title: api.title,
    description: api.description,
    assetId: api.assetTag || api.assetId || undefined,
    assetName: api.assetName || undefined,
    priority: api.priority,
    status: api.status,
    createdAt: api.createdAt,
    updatedAt: api.updatedAt,
    isReviewed: Boolean(api.isReviewed),
    reviewedAt: api.reviewedAt || undefined,
    reviewedBy: api.reviewedBy || undefined,
    reviewNotes: api.reviewNotes || undefined,
    isActionTaken: Boolean(api.isActionTaken),
    actionTakenAt: api.actionTakenAt || undefined,
    actionTakenBy: api.actionTakenBy || undefined,
    actionNotes: api.actionNotes || undefined,
    isResolved: Boolean(api.isResolved),
    resolvedAt: api.resolvedAt || undefined,
    resolvedBy: api.resolvedBy || undefined,
    resolutionNotes: api.resolutionNotes || undefined,
    isRejected: Boolean(api.isRejected),
    rejectedAt: api.rejectedAt || undefined,
    rejectedBy: api.rejectedBy || undefined,
    rejectionReason: api.rejectionReason || undefined,
  };
}

export async function createRequestApi(
  input: CreateEmployeeRequestInput,
): Promise<EmployeeAssetRequest> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiAssetRequest>>('/requests', input);
  return mapApiRequestToFrontend(data.data);
}

export async function getMyRequestsApi(
  params: ListRequestsQueryParams = {},
): Promise<{ requests: EmployeeAssetRequest[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAssetRequest[]>>(
    '/requests/my',
    { params },
  );
  return {
    requests: Array.isArray(data.data) ? data.data.map(mapApiRequestToFrontend) : [],
    pagination: data.pagination,
  };
}

export async function listAllRequestsApi(
  params: ListRequestsQueryParams = {},
): Promise<{ requests: EmployeeAssetRequest[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAssetRequest[]>>(
    '/requests',
    { params },
  );
  return {
    requests: Array.isArray(data.data) ? data.data.map(mapApiRequestToFrontend) : [],
    pagination: data.pagination,
  };
}

export async function reviewRequestApi(
  id: string,
  notes?: string,
): Promise<EmployeeAssetRequest> {
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAssetRequest>>(
    `/requests/${id}/review`,
    { notes: notes || '' },
  );
  return mapApiRequestToFrontend(data.data);
}

export async function actionRequestApi(
  id: string,
  notes?: string,
): Promise<EmployeeAssetRequest> {
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAssetRequest>>(
    `/requests/${id}/action`,
    { notes: notes || '' },
  );
  return mapApiRequestToFrontend(data.data);
}

export async function resolveRequestApi(
  id: string,
  notes?: string,
): Promise<EmployeeAssetRequest> {
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAssetRequest>>(
    `/requests/${id}/resolve`,
    { notes: notes || '' },
  );
  return mapApiRequestToFrontend(data.data);
}

export async function rejectRequestApi(
  id: string,
  reason: string,
): Promise<EmployeeAssetRequest> {
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAssetRequest>>(
    `/requests/${id}/reject`,
    { reason },
  );
  return mapApiRequestToFrontend(data.data);
}

export async function deleteRequestApi(id: string): Promise<{ id: string; requestCode: string }> {
  const { data } = await apiClient.delete<
    ApiResponsePayload<{ id: string; requestCode: string }>
  >(`/requests/${id}`);
  return data.data;
}
