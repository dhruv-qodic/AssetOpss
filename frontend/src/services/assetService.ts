import type { Asset, AssetSortOption, AssetStatus, CreateAssetInput, UpdateAssetInput } from '@/types/asset';
import { apiClient } from './apiClient';
import type { ApiResponsePayload } from './authService';

export type BackendAssetStatus = 'AVAILABLE' | 'ALLOCATED' | 'MAINTENANCE' | 'RETIRED';

export type BackendAssetSortBy =
  | 'recently_added'
  | 'name_asc'
  | 'name_desc'
  | 'asset_tag_asc'
  | 'asset_tag_desc'
  | 'purchase_date_desc';

export interface ApiPaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiPaginatedResponsePayload<T> extends ApiResponsePayload<T> {
  pagination?: ApiPaginationMeta;
}

export interface ApiAsset {
  id: string;
  assetTag: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber: string;
  purchaseDate: string;
  purchaseCost?: number;
  warrantyExpiry?: string | null;
  status: BackendAssetStatus;
  condition?: string;
  location: string;
  qrUrl?: string;
  image?: string;
  specifications?: Record<string, string>;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiAssetDetail extends ApiAsset {
  activeAllocation?: null | {
    employee?: {
      id: string;
      fullName?: string;
      name?: string;
      employeeCode?: string;
      email?: string;
      avatar?: string;
      department?: string;
      designation?: string;
    };
    assignedAt?: string;
  };
  maintenanceHistory?: unknown[];
}

export interface ListAssetsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  location?: string;
  minCost?: number;
  maxCost?: number;
  warrantyFilter?: 'all' | 'active' | 'expiring_soon' | 'expired';
  hasFilter?: boolean;
  sortBy?: BackendAssetSortBy;
}

export interface CreateAssetApiPayload {
  assetTag?: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber: string;
  purchaseDate: string;
  purchaseCost?: number;
  warrantyExpiry?: string | null;
  status?: BackendAssetStatus;
  condition?: string;
  location: string;
  image?: string;
  specifications?: Record<string, string>;
  notes?: string;
}

export type UpdateAssetApiPayload = Partial<CreateAssetApiPayload>;

export interface BulkUpdateAssetStatusApiPayload {
  assetIds: string[];
  status: 'AVAILABLE' | 'RETIRED';
}

export interface BulkUpdateAssetStatusResponseData {
  matchedCount: number;
  modifiedCount: number;
  status: 'AVAILABLE' | 'RETIRED';
}

export interface DeleteAssetResponseData {
  id: string;
  assetTag: string;
  name: string;
}

export interface BulkCreateAssetsResponseData {
  createdCount: number;
  skippedCount: number;
  created: ApiAsset[];
  skipped: Array<{ assetTag?: string; serialNumber: string; reason: string }>;
}

export interface ExportAssetsQueryParams extends Omit<ListAssetsQueryParams, 'page' | 'limit'> {
  ids?: string;
}

const MONGO_OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export function isMongoObjectId(value: string | undefined | null): boolean {
  return typeof value === 'string' && MONGO_OBJECT_ID_REGEX.test(value.trim());
}

export function toFrontendAssetStatus(status: string): AssetStatus {
  switch (status.toUpperCase()) {
    case 'ALLOCATED':
      return 'Allocated';
    case 'MAINTENANCE':
      return 'Maintenance';
    case 'RETIRED':
      return 'Retired';
    case 'LOST':
      return 'Lost';
    case 'AVAILABLE':
    default:
      return 'Available';
  }
}

export function toBackendAssetStatus(status: AssetStatus): BackendAssetStatus {
  switch (status) {
    case 'Allocated':
      return 'ALLOCATED';
    case 'Maintenance':
      return 'MAINTENANCE';
    case 'Retired':
      return 'RETIRED';
    case 'Available':
      return 'AVAILABLE';
    case 'Lost':
      throw new Error('Status "Lost" is not supported by the backend Asset API.');
  }
}

export function toBackendSortBy(sortBy: AssetSortOption | undefined): BackendAssetSortBy {
  switch (sortBy) {
    case 'name_asc':
      return 'name_asc';
    case 'name_desc':
      return 'name_desc';
    case 'asset_id_asc':
      return 'asset_tag_asc';
    case 'asset_id_desc':
      return 'asset_tag_desc';
    case 'purchase_date_desc':
      return 'purchase_date_desc';
    case 'recently_added':
    default:
      return 'recently_added';
  }
}

function formatDateOnly(isoOrDateString: string | null | undefined): string | undefined {
  if (!isoOrDateString) return undefined;
  const trimmed = isoOrDateString.trim();
  if (!trimmed) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }
  return parsed.toISOString().split('T')[0];
}

export function mapApiAssetToFrontendAsset(apiAsset: ApiAsset | ApiAssetDetail): Asset {
  const detail = apiAsset as ApiAssetDetail;
  const activeEmp = detail.activeAllocation?.employee;

  return {
    id: apiAsset.id,
    assetId: apiAsset.assetTag,
    name: apiAsset.name,
    brand: apiAsset.brand || undefined,
    model: apiAsset.model || undefined,
    category: apiAsset.category,
    status: toFrontendAssetStatus(apiAsset.status),
    condition: apiAsset.condition || undefined,
    location: apiAsset.location,
    qrUrl: apiAsset.qrUrl || undefined,
    assignedTo: activeEmp
      ? {
        id: activeEmp.id,
        name: activeEmp.fullName || activeEmp.name || '',
        employeeId: activeEmp.employeeCode,
        email: activeEmp.email,
        avatar: activeEmp.avatar,
        department: activeEmp.department,
        position: activeEmp.designation,
        assignedDate: formatDateOnly(detail.activeAllocation?.assignedAt),
      }
      : null,
    serialNumber: apiAsset.serialNumber,
    purchaseDate: formatDateOnly(apiAsset.purchaseDate) ?? apiAsset.purchaseDate,
    purchaseCost: apiAsset.purchaseCost ?? 0,
    warrantyExpiry: formatDateOnly(apiAsset.warrantyExpiry),
    image: apiAsset.image || undefined,
    specifications:
      apiAsset.specifications && Object.keys(apiAsset.specifications).length > 0
        ? apiAsset.specifications
        : undefined,
    notes: apiAsset.notes || undefined,
    createdAt: apiAsset.createdAt,
    updatedAt: apiAsset.updatedAt,
  };
}

export function mapCreateInputToApiPayload(input: CreateAssetInput): CreateAssetApiPayload {
  const payload: CreateAssetApiPayload = {
    name: input.name.trim(),
    category: input.category.trim(),
    serialNumber: input.serialNumber.trim(),
    purchaseDate: input.purchaseDate,
    location: input.location.trim(),
    status: toBackendAssetStatus(input.status),
  };

  if (input.assetId && input.assetId.trim().length >= 2) {
    payload.assetTag = input.assetId.trim().toUpperCase();
  }
  if (input.brand !== undefined && input.brand.trim()) {
    payload.brand = input.brand.trim();
  }
  if (input.model !== undefined && input.model.trim()) {
    payload.model = input.model.trim();
  }
  if (input.purchaseCost !== undefined && !Number.isNaN(input.purchaseCost)) {
    payload.purchaseCost = input.purchaseCost;
  }
  if (input.warrantyExpiry && input.warrantyExpiry.trim()) {
    payload.warrantyExpiry = input.warrantyExpiry.trim();
  }
  if (input.condition !== undefined && input.condition.trim()) {
    payload.condition = input.condition.trim();
  }
  if (input.image !== undefined && input.image.trim()) {
    payload.image = input.image.trim();
  }
  if (input.specifications && Object.keys(input.specifications).length > 0) {
    payload.specifications = input.specifications;
  }
  if (input.notes !== undefined && input.notes.trim()) {
    payload.notes = input.notes.trim();
  }

  return payload;
}

export function mapUpdateInputToApiPayload(
  updates: Partial<UpdateAssetInput>,
): UpdateAssetApiPayload {
  const payload: UpdateAssetApiPayload = {};

  if (updates.assetId !== undefined && updates.assetId.trim().length >= 2) {
    payload.assetTag = updates.assetId.trim().toUpperCase();
  }
  if (updates.name !== undefined) {
    payload.name = updates.name.trim();
  }
  if (updates.category !== undefined) {
    payload.category = updates.category.trim();
  }
  if (updates.brand !== undefined) {
    payload.brand = updates.brand.trim();
  }
  if (updates.model !== undefined) {
    payload.model = updates.model.trim();
  }
  if (updates.serialNumber !== undefined) {
    payload.serialNumber = updates.serialNumber.trim();
  }
  if (updates.purchaseDate !== undefined) {
    payload.purchaseDate = updates.purchaseDate;
  }
  if (updates.purchaseCost !== undefined && !Number.isNaN(updates.purchaseCost)) {
    payload.purchaseCost = updates.purchaseCost;
  }
  if (updates.warrantyExpiry !== undefined) {
    payload.warrantyExpiry = updates.warrantyExpiry.trim() ? updates.warrantyExpiry.trim() : null;
  }
  if (updates.status !== undefined) {
    payload.status = toBackendAssetStatus(updates.status);
  }
  if (updates.condition !== undefined) {
    payload.condition = updates.condition.trim();
  }
  if (updates.location !== undefined) {
    payload.location = updates.location.trim();
  }
  if (updates.image !== undefined && updates.image.trim()) {
    payload.image = updates.image.trim();
  }
  if (updates.specifications !== undefined) {
    payload.specifications = updates.specifications;
  }
  if (updates.notes !== undefined) {
    payload.notes = updates.notes.trim();
  }

  return payload;
}

export async function listAvailableAssetsApi(
  params: ListAssetsQueryParams = {},
): Promise<{ assets: Asset[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAsset[]>>(
    '/assets/available',
    { params },
  );

  return {
    assets: Array.isArray(data.data) ? data.data.map(mapApiAssetToFrontendAsset) : [],
    pagination: data.pagination,
  };
}

export async function fetchAllAvailableAssetsApi(
  params: Omit<ListAssetsQueryParams, 'page' | 'limit'> = {},
): Promise<Asset[]> {
  const allAssets: Asset[] = [];
  let currentPage = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await listAvailableAssetsApi({
      ...params,
      page: currentPage,
      limit: 100,
    });
    allAssets.push(...result.assets);
    hasNextPage = Boolean(result.pagination?.hasNextPage);
    currentPage += 1;
    if (currentPage > 50) break;
  }

  return allAssets;
}

export async function listAssetsApi(
  params: ListAssetsQueryParams = {},
): Promise<{ assets: Asset[]; pagination?: ApiPaginationMeta }> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiAsset[]>>('/assets', {
    params,
  });

  return {
    assets: Array.isArray(data.data) ? data.data.map(mapApiAssetToFrontendAsset) : [],
    pagination: data.pagination,
  };
}

/**
 * Fetches all asset pages (backend caps limit at 100 per page) so client-side
 * KPIs, visualizers, hierarchy view, and multi-facet filters have the full inventory.
 */
export async function fetchAllAssetsApi(
  params: Omit<ListAssetsQueryParams, 'page' | 'limit'> = {},
): Promise<Asset[]> {
  const allAssets: Asset[] = [];
  let currentPage = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await listAssetsApi({
      ...params,
      page: currentPage,
      limit: 100,
    });
    allAssets.push(...result.assets);
    hasNextPage = Boolean(result.pagination?.hasNextPage);
    currentPage += 1;
    if (currentPage > 100) break;
  }

  return allAssets;
}

export async function createAssetApi(input: CreateAssetInput): Promise<Asset> {
  const payload = mapCreateInputToApiPayload(input);
  const { data } = await apiClient.post<ApiResponsePayload<ApiAsset>>('/assets', payload);
  return mapApiAssetToFrontendAsset(data.data);
}

export async function bulkCreateAssetsApi(inputs: CreateAssetInput[]): Promise<{
  createdCount: number;
  skippedCount: number;
  created: Asset[];
  skipped: Array<{ assetTag?: string; serialNumber: string; reason: string }>;
}> {
  const assetsPayload = inputs.map(mapCreateInputToApiPayload);
  const { data } = await apiClient.post<ApiResponsePayload<BulkCreateAssetsResponseData>>(
    '/assets/bulk',
    { assets: assetsPayload },
  );

  return {
    createdCount: data.data.createdCount,
    skippedCount: data.data.skippedCount,
    created: data.data.created.map(mapApiAssetToFrontendAsset),
    skipped: data.data.skipped,
  };
}

export async function exportAssetsApi(params: ExportAssetsQueryParams = {}): Promise<Asset[]> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiAssetDetail[]>>('/assets/export', {
    params,
  });
  return Array.isArray(data.data) ? data.data.map(mapApiAssetToFrontendAsset) : [];
}

export async function getAssetByIdApi(id: string): Promise<Asset> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiAssetDetail>>(`/assets/${id}`);
  return mapApiAssetToFrontendAsset(data.data);
}

export async function updateAssetApi(
  id: string,
  updates: Partial<UpdateAssetInput>,
): Promise<Asset> {
  const payload = mapUpdateInputToApiPayload(updates);
  const { data } = await apiClient.patch<ApiResponsePayload<ApiAsset>>(`/assets/${id}`, payload);
  return mapApiAssetToFrontendAsset(data.data);
}

export async function bulkUpdateAssetStatusApi(
  payload: BulkUpdateAssetStatusApiPayload,
): Promise<BulkUpdateAssetStatusResponseData> {
  const { data } = await apiClient.patch<
    ApiResponsePayload<BulkUpdateAssetStatusResponseData>
  >('/assets/bulk-status', payload);
  return data.data;
}

export async function deleteAssetApi(id: string): Promise<DeleteAssetResponseData> {
  const { data } = await apiClient.delete<ApiResponsePayload<DeleteAssetResponseData>>(
    `/assets/${id}`,
  );
  return data.data;
}
