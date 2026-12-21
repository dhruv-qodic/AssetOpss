import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  bulkUpdateAssetStatusApi,
  createAssetApi,
  deleteAssetApi,
  getAssetByIdApi,
  isMongoObjectId,
  listAssetsApi,
  mapApiAssetToFrontendAsset,
  mapCreateInputToApiPayload,
  mapUpdateInputToApiPayload,
  toBackendAssetStatus,
  toBackendSortBy,
  toFrontendAssetStatus,
  updateAssetApi,
  type ApiAsset,
} from '@/services/assetService';
import { apiClient } from '@/services/apiClient';

vi.mock('@/services/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const sampleApiAsset: ApiAsset = {
  id: '675f1a2b3c4d5e6f7a8b9c0d',
  assetTag: 'AST-1001',
  name: 'MacBook Pro 16',
  category: 'Laptop',
  brand: 'Apple',
  model: 'M3 Max',
  serialNumber: 'SN-MBP-001',
  purchaseDate: '2025-01-15T00:00:00.000Z',
  purchaseCost: 3499,
  warrantyExpiry: '2028-01-15T00:00:00.000Z',
  status: 'AVAILABLE',
  condition: 'GOOD',
  location: 'Headquarters',
  qrUrl: 'http://localhost:5173/assets/675f1a2b3c4d5e6f7a8b9c0d?scan=true',
  specifications: { RAM: '32GB' },
  notes: 'Primary dev machine',
  createdAt: '2025-01-15T10:00:00.000Z',
  updatedAt: '2025-01-15T10:00:00.000Z',
};

describe('services/assetService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates MongoDB ObjectId strings', () => {
    expect(isMongoObjectId('675f1a2b3c4d5e6f7a8b9c0d')).toBe(true);
    expect(isMongoObjectId('AST-1001')).toBe(false);
    expect(isMongoObjectId('')).toBe(false);
  });

  it('maps asset statuses and sort options between frontend and backend', () => {
    expect(toFrontendAssetStatus('AVAILABLE')).toBe('Available');
    expect(toFrontendAssetStatus('ALLOCATED')).toBe('Allocated');
    expect(toFrontendAssetStatus('MAINTENANCE')).toBe('Maintenance');
    expect(toFrontendAssetStatus('RETIRED')).toBe('Retired');

    expect(toBackendAssetStatus('Available')).toBe('AVAILABLE');
    expect(toBackendAssetStatus('Allocated')).toBe('ALLOCATED');
    expect(toBackendAssetStatus('Maintenance')).toBe('MAINTENANCE');
    expect(toBackendAssetStatus('Retired')).toBe('RETIRED');
    expect(() => toBackendAssetStatus('Lost')).toThrow();

    expect(toBackendSortBy('asset_id_asc')).toBe('asset_tag_asc');
    expect(toBackendSortBy('asset_id_desc')).toBe('asset_tag_desc');
    expect(toBackendSortBy('name_asc')).toBe('name_asc');
  });

  it('maps ApiAsset to frontend Asset format', () => {
    const mapped = mapApiAssetToFrontendAsset(sampleApiAsset);
    expect(mapped.id).toBe(sampleApiAsset.id);
    expect(mapped.assetId).toBe('AST-1001');
    expect(mapped.status).toBe('Available');
    expect(mapped.purchaseDate).toBe('2025-01-15');
    expect(mapped.warrantyExpiry).toBe('2028-01-15');
    expect(mapped.assignedTo).toBeNull();
  });

  it('maps create and update inputs to backend payloads', () => {
    const createPayload = mapCreateInputToApiPayload({
      assetId: 'ast-2001',
      name: 'Dell Monitor',
      category: 'Monitor',
      status: 'Available',
      location: 'Remote',
      serialNumber: 'SN-MON-2001',
      purchaseDate: '2025-02-01',
      purchaseCost: 500,
    });
    expect(createPayload.assetTag).toBe('AST-2001');
    expect(createPayload.status).toBe('AVAILABLE');

    const updatePayload = mapUpdateInputToApiPayload({
      name: 'Dell UltraSharp',
      warrantyExpiry: '',
      status: 'Retired',
    });
    expect(updatePayload.name).toBe('Dell UltraSharp');
    expect(updatePayload.warrantyExpiry).toBeNull();
    expect(updatePayload.status).toBe('RETIRED');
  });

  it('calls all 6 Asset API endpoints with expected paths and payloads', async () => {
    const getSpy = vi.spyOn(apiClient, 'get');
    const postSpy = vi.spyOn(apiClient, 'post');
    const patchSpy = vi.spyOn(apiClient, 'patch');
    const deleteSpy = vi.spyOn(apiClient, 'delete');

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [sampleApiAsset],
        pagination: {
          page: 1,
          limit: 10,
          totalItems: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      },
    });
    const listResult = await listAssetsApi({ page: 1, limit: 10 });
    expect(getSpy).toHaveBeenCalledWith('/assets', { params: { page: 1, limit: 10 } });
    expect(listResult.assets).toHaveLength(1);
    expect(listResult.assets[0].assetId).toBe('AST-1001');

    postSpy.mockResolvedValueOnce({
      data: { success: true, message: 'created', data: sampleApiAsset },
    });
    const created = await createAssetApi({
      assetId: 'AST-1001',
      name: 'MacBook Pro 16',
      category: 'Laptop',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'SN-MBP-001',
      purchaseDate: '2025-01-15',
    });
    expect(postSpy).toHaveBeenCalledWith('/assets', expect.objectContaining({ assetTag: 'AST-1001' }));
    expect(created.id).toBe(sampleApiAsset.id);

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: { ...sampleApiAsset, activeAllocation: null, maintenanceHistory: [] },
      },
    });
    const detail = await getAssetByIdApi(sampleApiAsset.id);
    expect(getSpy).toHaveBeenCalledWith(`/assets/${sampleApiAsset.id}`);
    expect(detail.assetId).toBe('AST-1001');

    patchSpy.mockResolvedValueOnce({
      data: { success: true, message: 'updated', data: { ...sampleApiAsset, name: 'Updated MBP' } },
    });
    const updated = await updateAssetApi(sampleApiAsset.id, { name: 'Updated MBP' });
    expect(patchSpy).toHaveBeenCalledWith(`/assets/${sampleApiAsset.id}`, {
      name: 'Updated MBP',
    });
    expect(updated.name).toBe('Updated MBP');

    patchSpy.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'bulk updated',
        data: { matchedCount: 1, modifiedCount: 1, status: 'RETIRED' },
      },
    });
    const bulkResult = await bulkUpdateAssetStatusApi({
      assetIds: [sampleApiAsset.id],
      status: 'RETIRED',
    });
    expect(patchSpy).toHaveBeenCalledWith('/assets/bulk-status', {
      assetIds: [sampleApiAsset.id],
      status: 'RETIRED',
    });
    expect(bulkResult.modifiedCount).toBe(1);

    deleteSpy.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'deleted',
        data: { id: sampleApiAsset.id, assetTag: 'AST-1001', name: 'MacBook Pro 16' },
      },
    });
    const deleted = await deleteAssetApi(sampleApiAsset.id);
    expect(deleteSpy).toHaveBeenCalledWith(`/assets/${sampleApiAsset.id}`);
    expect(deleted.id).toBe(sampleApiAsset.id);
  });
});
