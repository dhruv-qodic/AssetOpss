import { create } from 'zustand';
import type {
  Asset,
  AssetCategory,
  AssetStatus,
  AssetSortOption,
  AssetFilters,
  CreateAssetInput,
  UpdateAssetInput,
  AssetStats,
  AssignedEmployee,
  AllocationHistoryRecord,
} from '@/types/asset';
import { DEFAULT_ASSET_FILTERS } from '@/constant/asset.constants';
import {
  filterAssets,
  useAssetFilterStore,
  type AssetFilterStateValues,
} from './useAssetFilterStore';
import { useActivityStore } from './useActivityStore';
import { useEmployeeStore } from './useEmployeeStore';
import { formatCurrency } from '@/utils/currency';
import { validateSessionForAction } from '@/utils/session';
import type { MaintenanceTicket } from '@/types/maintenance';
import type { Employee } from '@/types/employee';
import { useMaintenanceStore } from './useMaintenanceStore';
import { STORE_CONSTANTS, type AssetViewMode } from '@/store/constants/useStoreConstant';
import { extractApiErrorMessage, getAccessToken } from '@/services/apiClient';
import {
  bulkDeallocateAssetsApi,
  checkInAllocationApi,
  deallocateAssetApi,
} from '@/services/allocationService';
import {
  bulkCreateAssetsApi,
  bulkUpdateAssetStatusApi,
  createAssetApi,
  deleteAssetApi,
  fetchAllAssetsApi,
  getAssetByIdApi,
  isMongoObjectId,
  listAssetsApi,
  toBackendAssetStatus,
  updateAssetApi,
  type ListAssetsQueryParams,
} from '@/services/assetService';

interface AssetStoreState {
  assets: Asset[];
  filters: AssetFilters;
  isLoading: boolean;
  hasFetched: boolean;
  error: string | null;
  selectedAsset: Asset | null;

  // Multi-row selection
  selectedAssetIds: string[];
  setSelectedAssetIds: (ids: string[]) => void;
  toggleSelectAsset: (id: string) => void;
  toggleSelectAllPage: (pageAssetIds: string[]) => void;
  clearSelectedAssets: () => void;

  // Modal dialog states
  isAddModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  isViewModalOpen: boolean;
  isImportModalOpen: boolean;
  isAllocateModalOpen: boolean;
  selectedEmployeeForAllocation: Employee | null;
  linkedRequestIdForAllocation: string | null;
  isQrModalOpen: boolean;

  // State actions
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAssets: () => void;
  fetchAssets: (params?: Omit<ListAssetsQueryParams, 'page' | 'limit'>) => Promise<Asset[]>;
  fetchAssetById: (idOrTag: string) => Promise<Asset | undefined>;
  reloadAssets: () => Promise<void>;

  // Filter & Pagination actions
  setSearch: (search: string) => void;
  setCategory: (category: AssetCategory | 'All') => void;
  setStatus: (status: AssetStatus | 'All') => void;
  setLocation: (location: string) => void;
  setSortBy: (sortBy: AssetSortOption) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  resetFilters: () => void;

  // API-backed async CRUD actions
  createAsset: (input: CreateAssetInput) => Promise<Asset>;
  updateAssetAsync: (id: string, updates: Partial<UpdateAssetInput>) => Promise<Asset | null>;
  deleteAssetAsync: (id: string) => Promise<boolean>;
  bulkAddAssetsAsync: (
    assets: CreateAssetInput[],
  ) => Promise<{ addedCount: number; failedCount: number; errors: string[] }>;
  bulkUpdateStatusAsync: (ids: string[], status: AssetStatus) => Promise<boolean>;
  bulkRetireAssetsAsync: (ids: string[]) => Promise<boolean>;
  bulkDeleteAssetsAsync: (ids: string[]) => Promise<boolean>;
  allocateAssetAsync: (
    id: string,
    employee: AssignedEmployee,
    options?: { expectedReturnDate?: string | null; notes?: string },
  ) => Promise<boolean>;
  deallocateAssetAsync: (id: string, notes?: string) => Promise<boolean>;
  bulkDeallocateAssetsAsync: (ids: string[], notes?: string) => Promise<boolean>;

  // CRUD actions
  addAsset: (input: CreateAssetInput) => Asset;
  updateAsset: (id: string, updates: Partial<UpdateAssetInput>) => boolean;
  deleteAsset: (id: string) => boolean;
  allocateAsset: (id: string, employee: AssignedEmployee) => boolean;
  deallocateAsset: (id: string) => boolean;
  bulkAddAssets: (assets: CreateAssetInput[]) => number;
  bulkUpdateStatus: (ids: string[], status: AssetStatus) => boolean;
  bulkDeallocateAssets: (ids: string[]) => boolean;
  bulkDeallocate: (ids: string[]) => boolean;
  bulkRetireAssets: (ids: string[]) => boolean;
  bulkRetire: (ids: string[]) => boolean;
  bulkDeleteAssets: (ids: string[]) => boolean;
  bulkDelete: (ids: string[]) => boolean;

  // Query helpers
  getFilteredAssets: (
    overrideFilters?: Partial<AssetFilterStateValues> & { overrideAssets?: Asset[] },
  ) => {
    allFilteredAssets: Asset[];
    paginatedAssets: Asset[];
    totalFiltered: number;
    totalPages: number;
    startIndex: number;
    endIndex: number;
  };
  getStats: () => AssetStats;
  getAssetById: (id: string) => Asset | undefined;
  getAssetAllocationHistory: (idOrAsset: string | Asset) => AllocationHistoryRecord[];
  getMaintenanceTickets: (idOrAsset: string | Asset) => MaintenanceTicket[];

  // Modal actions
  openAddModal: () => void;
  openEditModal: (asset: Asset) => void;
  openDeleteModal: (asset: Asset) => void;
  openViewModal: (asset: Asset) => void;
  openImportModal: () => void;
  openAllocateModal: (
    asset?: Asset | null,
    employee?: Employee | null,
    linkedRequestId?: string | null,
  ) => void;
  openQrModal: (asset?: Asset | null) => void;
  closeQrModal: () => void;
  closeModals: () => void;

  viewMode: AssetViewMode;
  setViewMode: (mode: AssetViewMode) => void;
}

if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem(STORE_CONSTANTS.ASSET.STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * @description: In-memory Zustand store managing inventory assets, CRUD operations, allocation history, and modal states
 */
export const useAssetStore = create<AssetStoreState>()((set, get) => ({
      assets: [],
      filters: DEFAULT_ASSET_FILTERS,
      isLoading: false,
      hasFetched: false,
      error: null as string | null,
      selectedAsset: null,
      selectedAssetIds: [],

      isAddModalOpen: false,
      isEditModalOpen: false,
      isDeleteModalOpen: false,
      isViewModalOpen: false,
      isImportModalOpen: false,
      isAllocateModalOpen: false,
      selectedEmployeeForAllocation: null,
      linkedRequestIdForAllocation: null,
      isQrModalOpen: false,

      viewMode: STORE_CONSTANTS.ASSET.DEFAULT_VIEW_MODE,
      setViewMode: (mode) => set({ viewMode: mode }),

      // State Actions
      setIsLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      clearAssets: () => set({ assets: [], hasFetched: false, error: null }),
      fetchAssets: async (params) => {
        set({ isLoading: true, error: null });
        try {
          const assets = await fetchAllAssetsApi(params);
          set({ assets, isLoading: false, hasFetched: true, error: null });
          return assets;
        } catch (error) {
          const message = extractApiErrorMessage(
            error,
            STORE_CONSTANTS.ASSET.ERRORS.RELOAD_FAILED,
          );
          set({ isLoading: false, error: message });
          return get().assets;
        }
      },
      fetchAssetById: async (idOrTag) => {
        if (!idOrTag || typeof idOrTag !== 'string') return undefined;
        const trimmed = idOrTag.trim();
        if (!trimmed) return undefined;

        set({ isLoading: true, error: null });
        try {
          let targetId = trimmed;
          if (!isMongoObjectId(trimmed)) {
            const localMatch = get().getAssetById(trimmed);
            if (localMatch && isMongoObjectId(localMatch.id)) {
              targetId = localMatch.id;
            } else {
              const searchRes = await listAssetsApi({ search: trimmed, limit: 20 });
              const exactMatch = searchRes.assets.find(
                (item) => item.assetId.toLowerCase() === trimmed.toLowerCase(),
              );
              if (!exactMatch) {
                set({ isLoading: false });
                return undefined;
              }
              targetId = exactMatch.id;
            }
          }

          const asset = await getAssetByIdApi(targetId);
          set((state) => {
            const exists = state.assets.some((item) => item.id === asset.id);
            return {
              assets: exists
                ? state.assets.map((item) => (item.id === asset.id ? asset : item))
                : [asset, ...state.assets],
              selectedAsset: state.selectedAsset?.id === asset.id ? asset : state.selectedAsset,
              isLoading: false,
              error: null,
            };
          });
          return asset;
        } catch (error) {
          const message = extractApiErrorMessage(
            error,
            STORE_CONSTANTS.ASSET.ERRORS.RELOAD_FAILED,
          );
          set({ isLoading: false, error: message });
          return get().getAssetById(trimmed);
        }
      },
      reloadAssets: async () => {
        if (getAccessToken()) {
          await get().fetchAssets();
          return;
        }
        set({ isLoading: true, error: null });
        try {
          // Simulate async fetch / store refresh in offline/test mode
          await new Promise((resolve) =>
            setTimeout(resolve, STORE_CONSTANTS.ASSET.RELOAD_DELAY_MS),
          );
          set({ isLoading: false, error: null });
        } catch {
          set({ isLoading: false, error: STORE_CONSTANTS.ASSET.ERRORS.RELOAD_FAILED });
        }
      },

      // Filter Actions
      setSearch: (search) =>
        set((state) => ({
          filters: { ...state.filters, search, page: 1 },
        })),

      setCategory: (category) =>
        set((state) => ({
          filters: { ...state.filters, category, page: 1 },
        })),

      setStatus: (status) =>
        set((state) => ({
          filters: { ...state.filters, status, page: 1 },
        })),

      setLocation: (location) =>
        set((state) => ({
          filters: { ...state.filters, location, page: 1 },
        })),

      setSortBy: (sortBy) =>
        set((state) => ({
          filters: { ...state.filters, sortBy, page: 1 },
        })),

      setPage: (page) =>
        set((state) => ({
          filters: { ...state.filters, page },
        })),

      setPageSize: (pageSize) =>
        set((state) => ({
          filters: { ...state.filters, pageSize, page: 1 },
        })),

      resetFilters: () => {
        useAssetFilterStore.getState().resetFilters();
        set(() => ({
          filters: DEFAULT_ASSET_FILTERS,
        }));
      },

      // Multi-row Selection Actions
      setSelectedAssetIds: (ids) => set({ selectedAssetIds: ids }),

      toggleSelectAsset: (id) =>
        set((state) => {
          const isSelected = state.selectedAssetIds.includes(id);
          return {
            selectedAssetIds: isSelected
              ? state.selectedAssetIds.filter((item) => item !== id)
              : [...state.selectedAssetIds, id],
          };
        }),

      toggleSelectAllPage: (pageAssetIds) =>
        set((state) => {
          if (pageAssetIds.length === 0) return state;
          const allSelected = pageAssetIds.every((id) => state.selectedAssetIds.includes(id));
          if (allSelected) {
            const pageSet = new Set(pageAssetIds);
            return {
              selectedAssetIds: state.selectedAssetIds.filter((id) => !pageSet.has(id)),
            };
          } else {
            const combined = new Set([...state.selectedAssetIds, ...pageAssetIds]);
            return {
              selectedAssetIds: Array.from(combined),
            };
          }
        }),

      clearSelectedAssets: () => set({ selectedAssetIds: [] }),

      // API-backed async CRUD Actions
      createAsset: async (input) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.CREATE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          return get().addAsset(input);
        }

        try {
          const createdAsset = await createAssetApi(input);
          set((state) => ({
            assets: [createdAsset, ...state.assets],
          }));

          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.CREATED,
            action: ASSET.ACTIVITY_ACTIONS.NEW_ASSET_ADDED,
            title: ASSET.MESSAGES.ADD_TITLE(createdAsset.name),
            description: ASSET.MESSAGES.ADD_DESCRIPTION(
              createdAsset.category,
              createdAsset.assetId,
              createdAsset.serialNumber,
              createdAsset.location,
            ),
            entityName: `${createdAsset.name} (${createdAsset.assetId})`,
            entityId: createdAsset.assetId,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.ADMIN_USER,
            department: createdAsset.location,
            location: createdAsset.location,
            statusBadge: { label: ASSET.BADGES.CREATED, variant: SHARED.BADGE_VARIANTS.EMERALD },
            badge: ASSET.BADGES.CREATED,
            badgeClass: SHARED.BADGE_CLASSES.EMERALD,
            metadata: {
              [ASSET.METADATA_KEYS.CATEGORY]: createdAsset.category,
              [ASSET.METADATA_KEYS.MODEL]: createdAsset.name,
              [ASSET.METADATA_KEYS.SERIAL_NUMBER]: createdAsset.serialNumber,
              [ASSET.METADATA_KEYS.COST]: createdAsset.purchaseCost
                ? formatCurrency(createdAsset.purchaseCost)
                : ASSET.NOT_AVAILABLE,
            },
          });

          return createdAsset;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to create asset.'), { cause: error });
        }
      },

      updateAssetAsync: async (id, updates) => {
        const { SHARED, ASSET, ACTIVITY } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          const ok = get().updateAsset(id, updates);
          return ok ? (get().getAssetById(id) ?? null) : null;
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);

        try {
          const updatedAssetItem = await updateAssetApi(id, updates);
          set((state) => ({
            assets: state.assets.map((asset) => (asset.id === id ? updatedAssetItem : asset)),
            selectedAsset:
              state.selectedAsset?.id === id ? updatedAssetItem : state.selectedAsset,
          }));

          const isMaintenance = updatedAssetItem.status === SHARED.ASSET_STATUS.MAINTENANCE;
          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: isMaintenance ? ASSET.ACTION_TYPES.MAINTENANCE : ASSET.ACTION_TYPES.UPDATED,
            action: isMaintenance
              ? ASSET.ACTIVITY_ACTIONS.MAINTENANCE_SCHEDULED
              : ASSET.ACTIVITY_ACTIONS.SPECIFICATIONS_UPDATED,
            title: isMaintenance
              ? ASSET.MESSAGES.MAINTENANCE_TITLE(updatedAssetItem.name)
              : ASSET.MESSAGES.UPDATE_TITLE(updatedAssetItem.name),
            description: isMaintenance
              ? ASSET.MESSAGES.MAINTENANCE_DESCRIPTION(updatedAssetItem.assetId)
              : ASSET.MESSAGES.UPDATE_DESCRIPTION(updatedAssetItem.assetId),
            entityName: `${updatedAssetItem.name} (${updatedAssetItem.assetId})`,
            entityId: updatedAssetItem.assetId,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: isMaintenance ? SHARED.ACTORS.IT_HARDWARE_LAB : SHARED.ACTORS.IT_OPERATIONS,
            department: updatedAssetItem.location,
            location: updatedAssetItem.location,
            statusBadge: {
              label: isMaintenance ? ASSET.BADGES.MAINTENANCE : ASSET.BADGES.UPDATED,
              variant: isMaintenance ? SHARED.BADGE_VARIANTS.AMBER : SHARED.BADGE_VARIANTS.SLATE,
            },
            badge: isMaintenance ? ASSET.BADGES.MAINTENANCE : ASSET.BADGES.UPDATED,
            badgeClass: isMaintenance ? SHARED.BADGE_CLASSES.AMBER : SHARED.BADGE_CLASSES.SLATE,
            revertPayload: currentAsset
              ? {
                  actionKind: updates.status
                    ? ACTIVITY.REVERT_KINDS.STATUS_UPDATE
                    : ACTIVITY.REVERT_KINDS.ASSET_UPDATE,
                  assetId: id,
                  previousAsset: currentAsset,
                  updatedAsset: updatedAssetItem,
                }
              : undefined,
          });

          return updatedAssetItem;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to update asset.'), { cause: error });
        }
      },

      deleteAssetAsync: async (id) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DELETE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          return get().deleteAsset(id);
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);

        try {
          const deleted = await deleteAssetApi(id);
          set((state) => ({
            assets: state.assets.filter((asset) => asset.id !== id),
            selectedAsset: state.selectedAsset?.id === id ? null : state.selectedAsset,
            selectedAssetIds: state.selectedAssetIds.filter((item) => item !== id),
          }));

          const assetName = currentAsset?.name ?? deleted.name;
          const assetTag = currentAsset?.assetId ?? deleted.assetTag;
          const assetLocation = currentAsset?.location ?? SHARED.IT_DEPARTMENT;

          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.DELETED,
            action: ASSET.ACTIVITY_ACTIONS.ASSET_DELETED,
            title: ASSET.MESSAGES.DELETE_TITLE(assetName),
            description: ASSET.MESSAGES.DELETE_DESCRIPTION(assetTag),
            entityName: `${assetName} (${assetTag})`,
            entityId: assetTag,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.ADMIN_USER,
            department: assetLocation,
            location: assetLocation,
            statusBadge: { label: ASSET.BADGES.DELETED, variant: SHARED.BADGE_VARIANTS.ROSE },
            badge: ASSET.BADGES.DELETED,
            badgeClass: SHARED.BADGE_CLASSES.ROSE,
          });

          return true;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to delete asset.'), { cause: error });
        }
      },

      bulkAddAssetsAsync: async (newItems) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.BULK_ADD_ASSETS)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          const addedCount = get().bulkAddAssets(newItems);
          return { addedCount, failedCount: 0, errors: [] };
        }

        const result = await bulkCreateAssetsApi(newItems);
        const createdAssets = result.created;
        const errors = result.skipped.map((item) =>
          item.assetTag ? `${item.assetTag}: ${item.reason}` : item.reason,
        );

        if (createdAssets.length > 0) {
          set((state) => ({
            assets: [...createdAssets, ...state.assets],
          }));

          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.CREATED,
            action: ASSET.ACTIVITY_ACTIONS.NEW_ASSET_ADDED,
            title: ASSET.MESSAGES.BULK_ADD_TITLE,
            description: ASSET.MESSAGES.BULK_ADD_DESCRIPTION(createdAssets.length),
            entityName: ASSET.MESSAGES.BULK_ADD_ENTITY_NAME(createdAssets.length),
            entityId: `${ASSET.BULK_ID_PREFIXES.ADD}${createdAssets.length}`,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.ADMIN_USER,
            department: SHARED.IT_DEPARTMENT,
            statusBadge: { label: ASSET.BADGES.CREATED, variant: SHARED.BADGE_VARIANTS.EMERALD },
            badge: ASSET.BADGES.CREATED,
            badgeClass: SHARED.BADGE_CLASSES.EMERALD,
          });
        }

        return {
          addedCount: result.createdCount,
          failedCount: result.skippedCount,
          errors,
        };
      },

      bulkUpdateStatusAsync: async (ids, status) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          return get().bulkUpdateStatus(ids, status);
        }

        if (status !== 'Available' && status !== 'Retired') {
          throw new Error('Bulk status update only supports Available or Retired.');
        }

        try {
          const backendStatus = toBackendAssetStatus(status) as 'AVAILABLE' | 'RETIRED';
          await bulkUpdateAssetStatusApi({ assetIds: ids, status: backendStatus });

          const idSet = new Set(ids);
          const now = new Date().toISOString();
          set((state) => ({
            assets: state.assets.map((asset) =>
              idSet.has(asset.id) ? { ...asset, status, updatedAt: now } : asset,
            ),
            selectedAsset:
              state.selectedAsset && idSet.has(state.selectedAsset.id)
                ? { ...state.selectedAsset, status, updatedAt: now }
                : state.selectedAsset,
          }));

          const count = ids.length;
          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.UPDATED,
            action: ASSET.ACTIVITY_ACTIONS.STATUS_UPDATED,
            title: ASSET.MESSAGES.BULK_STATUS_TITLE(count, status, false),
            description: ASSET.MESSAGES.BULK_STATUS_DESCRIPTION(count, status, false),
            entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
            entityId: `${ASSET.BULK_ID_PREFIXES.STATUS}${count}`,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.IT_OPERATIONS,
            department: SHARED.IT_OPERATIONS_DEPARTMENT,
            statusBadge: {
              label: status,
              variant: SHARED.BADGE_VARIANTS.SLATE,
            },
            badge: status,
            badgeClass: SHARED.BADGE_CLASSES.SLATE,
            metadata: {
              [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
              [ASSET.METADATA_KEYS.NEW_STATUS]: status,
            },
          });

          return true;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to update asset statuses.'), {
            cause: error,
          });
        }
      },

      bulkRetireAssetsAsync: async (ids) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.RETIRE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          return get().bulkRetireAssets(ids);
        }

        try {
          await bulkUpdateAssetStatusApi({ assetIds: ids, status: 'RETIRED' });

          const idSet = new Set(ids);
          const targetAssets = get().assets.filter((asset) => idSet.has(asset.id));
          const now = new Date();
          const dateStr = now.toISOString().split('T')[0];
          const nowIso = now.toISOString();

          targetAssets.forEach((asset) => {
            const prevEmp = asset.assignedTo;
            const targetEmpId = prevEmp?.id || prevEmp?.employeeId;
            if (targetEmpId) {
              try {
                useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, asset.id);
              } catch {
                // Ignore if employee store fails in standalone tests
              }
            }
          });

          set((state) => ({
            assets: state.assets.map((asset) => {
              if (!idSet.has(asset.id)) return asset;
              const prevEmp = asset.assignedTo;
              const deallocRecord: AllocationHistoryRecord | null = prevEmp
                ? {
                    id: `${ASSET.HIST_ID_PREFIX}${crypto.randomUUID()}`,
                    assetId: asset.assetId,
                    employeeId: prevEmp.id || prevEmp.employeeId,
                    employeeName: prevEmp.name,
                    employeeEmail: prevEmp.email,
                    department: prevEmp.department,
                    avatar: prevEmp.avatar,
                    action: ASSET.ALLOCATION_ACTIONS.DEALLOCATED,
                    date: dateStr,
                    performedBy: SHARED.ACTORS.IT_OPERATIONS,
                    notes: ASSET.RETIRE_NOTE,
                  }
                : null;
              const existingHistory = asset.allocationHistory || [];
              return {
                ...asset,
                status: SHARED.ASSET_STATUS.RETIRED,
                assignedTo: null,
                allocationHistory: deallocRecord
                  ? [deallocRecord, ...existingHistory]
                  : existingHistory,
                updatedAt: nowIso,
              };
            }),
            selectedAsset:
              state.selectedAsset && idSet.has(state.selectedAsset.id)
                ? {
                    ...state.selectedAsset,
                    status: SHARED.ASSET_STATUS.RETIRED,
                    assignedTo: null,
                    updatedAt: nowIso,
                  }
                : state.selectedAsset,
            selectedAssetIds: state.selectedAssetIds.filter((id) => !idSet.has(id)),
          }));

          const count = ids.length;
          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.RETIRED,
            action: ASSET.ACTIVITY_ACTIONS.ASSET_DECOMMISSIONED,
            title: ASSET.MESSAGES.BULK_RETIRE_TITLE(count),
            description: ASSET.MESSAGES.BULK_RETIRE_DESCRIPTION(count),
            entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
            entityId: `${ASSET.BULK_ID_PREFIXES.RETIRE}${count}`,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.ADMIN_USER,
            department: SHARED.IT_OPERATIONS_DEPARTMENT,
            statusBadge: {
              label: ASSET.BADGES.RETIRED,
              variant: SHARED.BADGE_VARIANTS.ROSE,
            },
            badge: ASSET.BADGES.RETIRED,
            badgeClass: SHARED.BADGE_CLASSES.ROSE,
            metadata: {
              [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
            },
          });

          return true;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to retire selected assets.'), {
            cause: error,
          });
        }
      },

      bulkDeleteAssetsAsync: async (ids) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.BULK_DELETE_ASSETS)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken()) {
          return get().bulkDeleteAssets(ids);
        }

        const results = await Promise.allSettled(ids.map((id) => deleteAssetApi(id)));
        const deletedIds: string[] = [];
        const errors: string[] = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            deletedIds.push(ids[index]);
          } else {
            errors.push(extractApiErrorMessage(result.reason, 'Failed to delete asset'));
          }
        });

        if (deletedIds.length > 0) {
          const deletedIdSet = new Set(deletedIds);
          const deletedAssets = get().assets.filter((asset) => deletedIdSet.has(asset.id));

          deletedAssets.forEach((asset) => {
            const prevEmp = asset.assignedTo;
            const targetEmpId = prevEmp?.id || prevEmp?.employeeId;
            if (targetEmpId) {
              try {
                useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, asset.id);
              } catch {
                // Ignore if employee store fails in standalone tests
              }
            }
          });

          set((state) => ({
            assets: state.assets.filter((asset) => !deletedIdSet.has(asset.id)),
            selectedAsset:
              state.selectedAsset && deletedIdSet.has(state.selectedAsset.id)
                ? null
                : state.selectedAsset,
            selectedAssetIds: state.selectedAssetIds.filter((id) => !deletedIdSet.has(id)),
          }));

          const count = deletedIds.length;
          useActivityStore.getState().logActivity({
            category: SHARED.CATEGORIES.ASSET,
            actionType: ASSET.ACTION_TYPES.DELETED,
            action: ASSET.ACTIVITY_ACTIONS.ASSET_DELETED,
            title: ASSET.MESSAGES.BULK_DELETE_TITLE(count),
            description: ASSET.MESSAGES.BULK_DELETE_DESCRIPTION(count),
            entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
            entityId: `${ASSET.BULK_ID_PREFIXES.DELETE}${count}`,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: SHARED.ACTORS.ADMIN_USER,
            department: SHARED.IT_OPERATIONS_DEPARTMENT,
            statusBadge: {
              label: ASSET.BADGES.DELETED,
              variant: SHARED.BADGE_VARIANTS.ROSE,
            },
            badge: ASSET.BADGES.DELETED,
            badgeClass: SHARED.BADGE_CLASSES.ROSE,
            metadata: {
              [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
            },
          });
        }

        if (errors.length > 0) {
          throw new Error(errors[0]);
        }

        return deletedIds.length > 0;
      },

      // CRUD Actions
      addAsset: (input) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.CREATE_ASSET)) {
          return null as unknown as Asset;
        }

        const now = new Date().toISOString();
        const newAsset: Asset = {
          ...input,
          id: `${ASSET.ID_PREFIX}${crypto.randomUUID()}`,
          assignedTo: null,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          assets: [newAsset, ...state.assets],
        }));

        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: ASSET.ACTION_TYPES.CREATED,
          action: ASSET.ACTIVITY_ACTIONS.NEW_ASSET_ADDED,
          title: ASSET.MESSAGES.ADD_TITLE(newAsset.name),
          description: ASSET.MESSAGES.ADD_DESCRIPTION(
            newAsset.category,
            newAsset.assetId,
            newAsset.serialNumber,
            newAsset.location,
          ),
          entityName: `${newAsset.name} (${newAsset.assetId})`,
          entityId: newAsset.assetId,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: SHARED.ACTORS.ADMIN_USER,
          department: newAsset.location,
          location: newAsset.location,
          statusBadge: { label: ASSET.BADGES.CREATED, variant: SHARED.BADGE_VARIANTS.EMERALD },
          badge: ASSET.BADGES.CREATED,
          badgeClass: SHARED.BADGE_CLASSES.EMERALD,
          metadata: {
            [ASSET.METADATA_KEYS.CATEGORY]: newAsset.category,
            [ASSET.METADATA_KEYS.MODEL]: newAsset.name,
            [ASSET.METADATA_KEYS.SERIAL_NUMBER]: newAsset.serialNumber,
            [ASSET.METADATA_KEYS.COST]: newAsset.purchaseCost
              ? formatCurrency(newAsset.purchaseCost)
              : ASSET.NOT_AVAILABLE,
          },
        });

        return newAsset;
      },

      updateAsset: (id, updates) => {
        const { SHARED, ASSET, ACTIVITY } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_ASSET)) {
          return false;
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);
        if (
          !currentAsset ||
          currentAsset.status === SHARED.ASSET_STATUS.LOST ||
          currentAsset.status === SHARED.ASSET_STATUS.RETIRED
        ) {
          return false;
        }

        const updatedAssetItem: Asset = {
          ...currentAsset,
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          assets: state.assets.map((asset) => (asset.id === id ? updatedAssetItem : asset)),
        }));

        const isMaintenance = updatedAssetItem.status === SHARED.ASSET_STATUS.MAINTENANCE;
        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: isMaintenance ? ASSET.ACTION_TYPES.MAINTENANCE : ASSET.ACTION_TYPES.UPDATED,
          action: isMaintenance
            ? ASSET.ACTIVITY_ACTIONS.MAINTENANCE_SCHEDULED
            : ASSET.ACTIVITY_ACTIONS.SPECIFICATIONS_UPDATED,
          title: isMaintenance
            ? ASSET.MESSAGES.MAINTENANCE_TITLE(updatedAssetItem.name)
            : ASSET.MESSAGES.UPDATE_TITLE(updatedAssetItem.name),
          description: isMaintenance
            ? ASSET.MESSAGES.MAINTENANCE_DESCRIPTION(updatedAssetItem.assetId)
            : ASSET.MESSAGES.UPDATE_DESCRIPTION(updatedAssetItem.assetId),
          entityName: `${updatedAssetItem.name} (${updatedAssetItem.assetId})`,
          entityId: updatedAssetItem.assetId,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: isMaintenance ? SHARED.ACTORS.IT_HARDWARE_LAB : SHARED.ACTORS.IT_OPERATIONS,
          department: updatedAssetItem.location,
          location: updatedAssetItem.location,
          statusBadge: {
            label: isMaintenance ? ASSET.BADGES.MAINTENANCE : ASSET.BADGES.UPDATED,
            variant: isMaintenance ? SHARED.BADGE_VARIANTS.AMBER : SHARED.BADGE_VARIANTS.SLATE,
          },
          badge: isMaintenance ? ASSET.BADGES.MAINTENANCE : ASSET.BADGES.UPDATED,
          badgeClass: isMaintenance ? SHARED.BADGE_CLASSES.AMBER : SHARED.BADGE_CLASSES.SLATE,
          revertPayload: {
            actionKind: updates.status
              ? ACTIVITY.REVERT_KINDS.STATUS_UPDATE
              : ACTIVITY.REVERT_KINDS.ASSET_UPDATE,
            assetId: id,
            previousAsset: currentAsset,
            updatedAsset: updatedAssetItem,
          },
        });

        return true;
      },

      deleteAsset: (id) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DELETE_ASSET)) {
          return false;
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);
        if (
          !currentAsset ||
          currentAsset.status === SHARED.ASSET_STATUS.LOST ||
          currentAsset.status === SHARED.ASSET_STATUS.RETIRED
        ) {
          return false;
        }

        set((state) => ({
          assets: state.assets.filter((asset) => asset.id !== id),
          selectedAsset: state.selectedAsset?.id === id ? null : state.selectedAsset,
          selectedAssetIds: state.selectedAssetIds.filter((item) => item !== id),
        }));

        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: ASSET.ACTION_TYPES.DELETED,
          action: ASSET.ACTIVITY_ACTIONS.ASSET_DELETED,
          title: ASSET.MESSAGES.DELETE_TITLE(currentAsset.name),
          description: ASSET.MESSAGES.DELETE_DESCRIPTION(currentAsset.assetId),
          entityName: `${currentAsset.name} (${currentAsset.assetId})`,
          entityId: currentAsset.assetId,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: SHARED.ACTORS.ADMIN_USER,
          department: currentAsset.location,
          location: currentAsset.location,
          statusBadge: { label: ASSET.BADGES.DELETED, variant: SHARED.BADGE_VARIANTS.ROSE },
          badge: ASSET.BADGES.DELETED,
          badgeClass: SHARED.BADGE_CLASSES.ROSE,
        });

        return true;
      },

      allocateAssetAsync: async (id, employee, options) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.ALLOCATE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken() || !isMongoObjectId(id) || !isMongoObjectId(employee.id)) {
          return get().allocateAsset(id, employee);
        }

        try {
          await checkInAllocationApi({
            assetId: id,
            employeeId: employee.id,
            expectedReturnDate: options?.expectedReturnDate ?? null,
            notes: options?.notes,
          });

          const success = get().allocateAsset(id, employee);
          if (success) {
            try {
              useEmployeeStore.getState().assignAssetToEmployee(employee.id, id);
            } catch {
              // Ignore if employee store is unavailable in standalone tests
            }
          }
          return success;
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to allocate asset.'), {
            cause: error,
          });
        }
      },

      deallocateAssetAsync: async (id, notes) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DEALLOCATE_ASSET)) {
          throw new Error('Session has expired');
        }

        if (!getAccessToken() || !isMongoObjectId(id)) {
          return get().deallocateAsset(id);
        }

        try {
          await deallocateAssetApi(id, notes ? { notes } : {});
          return get().deallocateAsset(id);
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to deallocate asset.'), {
            cause: error,
          });
        }
      },

      bulkDeallocateAssetsAsync: async (ids, notes) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DEALLOCATE_ASSET)) {
          throw new Error('Session has expired');
        }

        const mongoIds = ids.filter((id) => isMongoObjectId(id));
        if (!getAccessToken() || mongoIds.length === 0) {
          return get().bulkDeallocateAssets(ids);
        }

        try {
          await bulkDeallocateAssetsApi({ assetIds: mongoIds, notes });
          return get().bulkDeallocateAssets(ids);
        } catch (error) {
          throw new Error(extractApiErrorMessage(error, 'Failed to deallocate selected assets.'), {
            cause: error,
          });
        }
      },

      allocateAsset: (id, employee) => {
        const { SHARED, ASSET, ACTIVITY } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.ALLOCATE_ASSET)) {
          return false;
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);
        if (
          !currentAsset ||
          currentAsset.status === SHARED.ASSET_STATUS.LOST ||
          currentAsset.status === SHARED.ASSET_STATUS.RETIRED
        ) {
          return false;
        }

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const newRecord: AllocationHistoryRecord = {
          id: `${ASSET.HIST_ID_PREFIX}${crypto.randomUUID()}`,
          assetId: currentAsset.assetId,
          employeeId: employee.id || employee.employeeId,
          employeeName: employee.name,
          employeeEmail: employee.email,
          department: employee.department,
          avatar: employee.avatar,
          action: ASSET.ALLOCATION_ACTIONS.ALLOCATED,
          date: dateStr,
          performedBy: SHARED.ACTORS.IT_OPERATIONS,
        };

        const existingHistory = currentAsset.allocationHistory || [];
        const updatedAsset: Asset = {
          ...currentAsset,
          status: SHARED.ASSET_STATUS.ALLOCATED,
          assignedTo: {
            ...employee,
            assignedDate: dateStr,
          },
          allocationHistory: [newRecord, ...existingHistory],
          updatedAt: now.toISOString(),
        };

        set((state) => ({
          assets: state.assets.map((asset) => (asset.id === id ? updatedAsset : asset)),
        }));

        useActivityStore.getState().logActivity({
          type: ASSET.ACTION_TYPES.ALLOCATED,
          category: SHARED.CATEGORIES.ALLOCATION,
          actionType: ASSET.ACTION_TYPES.ALLOCATION_ASSIGNED,
          action: ASSET.ACTIVITY_ACTIONS.HARDWARE_ALLOCATED,
          title: ASSET.MESSAGES.ALLOCATE_TITLE(updatedAsset.name, employee.name),
          description: ASSET.MESSAGES.ALLOCATE_DESCRIPTION(
            updatedAsset.assetId,
            employee.name,
            employee.department || SHARED.OPERATIONS_DEPARTMENT,
          ),
          entityName: `${updatedAsset.name} (${updatedAsset.assetId})`,
          entityId: updatedAsset.assetId,
          entityType: SHARED.ENTITY_TYPES.ALLOCATION,
          actor: employee.name || SHARED.ACTORS.STAFF_MEMBER,
          department: employee.department || updatedAsset.location,
          location: updatedAsset.location,
          statusBadge: { label: ASSET.BADGES.ALLOCATED, variant: SHARED.BADGE_VARIANTS.INDIGO },
          badge: ASSET.BADGES.ALLOCATED,
          badgeClass: SHARED.BADGE_CLASSES.INDIGO,
          metadata: {
            [ASSET.METADATA_KEYS.SERIAL_NUMBER]: updatedAsset.serialNumber,
            [ASSET.METADATA_KEYS.ASSIGNED_EMPLOYEE]:
              `${employee.name} (${employee.id || employee.employeeId})`,
            employeeId: employee.id || employee.employeeId || '',
            employeeEmail: employee.email || '',
            assetId: updatedAsset.assetId,
          },
          revertPayload: {
            actionKind: ACTIVITY.REVERT_KINDS.ALLOCATION,
            assetId: currentAsset.id,
            employeeId: employee.id || employee.employeeId,
            previousAsset: currentAsset,
            updatedAsset: updatedAsset,
          },
        });

        return true;
      },

      deallocateAsset: (id) => {
        const { SHARED, ASSET, ACTIVITY } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DEALLOCATE_ASSET)) {
          return false;
        }

        const currentAsset = get().assets.find((asset) => asset.id === id);
        if (
          !currentAsset ||
          currentAsset.status === SHARED.ASSET_STATUS.LOST ||
          currentAsset.status === SHARED.ASSET_STATUS.RETIRED
        ) {
          return false;
        }

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const prevEmp = currentAsset.assignedTo;
        const deallocRecord: AllocationHistoryRecord | null = prevEmp
          ? {
              id: `${ASSET.HIST_ID_PREFIX}${crypto.randomUUID()}`,
              assetId: currentAsset.assetId,
              employeeId: prevEmp.id || prevEmp.employeeId,
              employeeName: prevEmp.name,
              employeeEmail: prevEmp.email,
              department: prevEmp.department,
              avatar: prevEmp.avatar,
              action: ASSET.ALLOCATION_ACTIONS.DEALLOCATED,
              date: dateStr,
              performedBy: SHARED.ACTORS.IT_OPERATIONS,
            }
          : null;

        const existingHistory = currentAsset.allocationHistory || [];
        const updatedHistory = deallocRecord
          ? [deallocRecord, ...existingHistory]
          : existingHistory;

        const updatedAsset: Asset = {
          ...currentAsset,
          status: SHARED.ASSET_STATUS.AVAILABLE,
          assignedTo: null,
          allocationHistory: updatedHistory,
          updatedAt: now.toISOString(),
        };

        if (prevEmp) {
          const targetEmpId = prevEmp.id || prevEmp.employeeId;
          if (targetEmpId) {
            useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, currentAsset.id);
            useEmployeeStore
              .getState()
              .unassignAssetFromEmployee(targetEmpId, currentAsset.assetId);
          }
        }

        set((state) => ({
          assets: state.assets.map((asset) => (asset.id === id ? updatedAsset : asset)),
        }));

        useActivityStore.getState().logActivity({
          type: ASSET.ACTION_TYPES.DEALLOCATED,
          category: SHARED.CATEGORIES.ALLOCATION,
          actionType: ASSET.ACTION_TYPES.ALLOCATION_RETURNED,
          action: ASSET.ACTIVITY_ACTIONS.HARDWARE_RETURNED,
          title: ASSET.MESSAGES.DEALLOCATE_TITLE(updatedAsset.name),
          description: ASSET.MESSAGES.DEALLOCATE_DESCRIPTION(
            updatedAsset.assetId,
            prevEmp?.name || SHARED.ACTORS.STAFF_FALLBACK,
          ),
          entityName: `${updatedAsset.name} (${updatedAsset.assetId})`,
          entityId: updatedAsset.assetId,
          entityType: SHARED.ENTITY_TYPES.ALLOCATION,
          actor: prevEmp?.name || SHARED.ACTORS.INVENTORY_CUSTODIAN,
          department: prevEmp?.department || updatedAsset.location,
          location: updatedAsset.location,
          statusBadge: { label: ASSET.BADGES.RETURNED, variant: SHARED.BADGE_VARIANTS.BLUE },
          badge: ASSET.BADGES.RETURNED,
          badgeClass: SHARED.BADGE_CLASSES.SKY,
          metadata: {
            employeeId: prevEmp?.id || prevEmp?.employeeId || '',
            employeeEmail: prevEmp?.email || '',
            assetId: updatedAsset.assetId,
          },
          revertPayload: {
            actionKind: ACTIVITY.REVERT_KINDS.DEALLOCATION,
            assetId: currentAsset.id,
            employeeId: prevEmp?.id || prevEmp?.employeeId,
            previousAsset: currentAsset,
            updatedAsset: updatedAsset,
          },
        });

        return true;
      },

      bulkAddAssets: (newItems) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.BULK_ADD_ASSETS)) {
          return 0;
        }

        const now = new Date().toISOString();
        const formatted: Asset[] = newItems.map((item) => ({
          ...item,
          id: `${ASSET.ID_PREFIX}${crypto.randomUUID()}`,
          assignedTo: null,
          createdAt: now,
          updatedAt: now,
        }));

        set((state) => ({
          assets: [...formatted, ...state.assets],
        }));

        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: ASSET.ACTION_TYPES.CREATED,
          action: ASSET.ACTIVITY_ACTIONS.NEW_ASSET_ADDED,
          title: ASSET.MESSAGES.BULK_ADD_TITLE,
          description: ASSET.MESSAGES.BULK_ADD_DESCRIPTION(newItems.length),
          entityName: ASSET.MESSAGES.BULK_ADD_ENTITY_NAME(newItems.length),
          entityId: `${ASSET.BULK_ID_PREFIXES.ADD}${newItems.length}`,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: SHARED.ACTORS.ADMIN_USER,
          department: SHARED.IT_DEPARTMENT,
          statusBadge: { label: ASSET.BADGES.CREATED, variant: SHARED.BADGE_VARIANTS.EMERALD },
          badge: ASSET.BADGES.CREATED,
          badgeClass: SHARED.BADGE_CLASSES.EMERALD,
        });

        return formatted.length;
      },

      bulkUpdateStatus: (ids, status) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_ASSET)) {
          return false;
        }

        const idSet = new Set(ids);
        const currentAssets = get().assets;
        const targetAssets = currentAssets.filter((asset) => idSet.has(asset.id));

        if (targetAssets.length === 0) {
          return false;
        }

        const now = new Date().toISOString();
        set((state) => ({
          assets: state.assets.map((asset) =>
            idSet.has(asset.id)
              ? {
                  ...asset,
                  status,
                  updatedAt: now,
                }
              : asset,
          ),
          selectedAsset:
            state.selectedAsset && idSet.has(state.selectedAsset.id)
              ? { ...state.selectedAsset, status, updatedAt: now }
              : state.selectedAsset,
        }));

        // Exactly ONE bulk history entry reporting affected count - no duplicate per-asset entries
        const count = targetAssets.length;
        const isMaintenance = status === SHARED.ASSET_STATUS.MAINTENANCE;
        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: isMaintenance ? ASSET.ACTION_TYPES.MAINTENANCE : ASSET.ACTION_TYPES.UPDATED,
          action: isMaintenance
            ? ASSET.ACTIVITY_ACTIONS.MAINTENANCE_SCHEDULED
            : ASSET.ACTIVITY_ACTIONS.STATUS_UPDATED,
          title: ASSET.MESSAGES.BULK_STATUS_TITLE(count, status, isMaintenance),
          description: ASSET.MESSAGES.BULK_STATUS_DESCRIPTION(count, status, isMaintenance),
          entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
          entityId: isMaintenance
            ? `${ASSET.BULK_ID_PREFIXES.MAINTENANCE}${count}`
            : `${ASSET.BULK_ID_PREFIXES.STATUS}${count}`,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: isMaintenance ? SHARED.ACTORS.IT_HARDWARE_LAB : SHARED.ACTORS.IT_OPERATIONS,
          department: SHARED.IT_OPERATIONS_DEPARTMENT,
          statusBadge: {
            label: status,
            variant: isMaintenance ? SHARED.BADGE_VARIANTS.AMBER : SHARED.BADGE_VARIANTS.SLATE,
          },
          badge: status,
          badgeClass: isMaintenance ? SHARED.BADGE_CLASSES.AMBER : SHARED.BADGE_CLASSES.SLATE,
          metadata: {
            [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
            [ASSET.METADATA_KEYS.NEW_STATUS]: status,
          },
        });

        return true;
      },

      bulkDeallocateAssets: (ids) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DEALLOCATE_ASSET)) {
          return false;
        }

        const idSet = new Set(ids);
        const currentAssets = get().assets;
        const targetAssets = currentAssets.filter((asset) => idSet.has(asset.id));

        if (targetAssets.length === 0) {
          return false;
        }

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const nowIso = now.toISOString();

        // 1. Unassign each assigned asset from employee directory
        targetAssets.forEach((asset) => {
          const prevEmp = asset.assignedTo;
          const targetEmpId = prevEmp?.id || prevEmp?.employeeId;
          if (targetEmpId) {
            try {
              useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, asset.id);
            } catch {
              // Ignore if employee store fails in standalone tests
            }
          }
        });

        // 2. Mark assets as Available, clear assignments, and record deallocation in allocation history
        set((state) => ({
          assets: state.assets.map((asset) => {
            if (!idSet.has(asset.id)) return asset;

            const prevEmp = asset.assignedTo;
            const deallocRecord: AllocationHistoryRecord | null = prevEmp
              ? {
                  id: `${ASSET.HIST_ID_PREFIX}${crypto.randomUUID()}`,
                  assetId: asset.assetId,
                  employeeId: prevEmp.id || prevEmp.employeeId,
                  employeeName: prevEmp.name,
                  employeeEmail: prevEmp.email,
                  department: prevEmp.department,
                  avatar: prevEmp.avatar,
                  action: ASSET.ALLOCATION_ACTIONS.DEALLOCATED,
                  date: dateStr,
                  performedBy: SHARED.ACTORS.IT_OPERATIONS,
                }
              : null;

            const existingHistory = asset.allocationHistory || [];
            const updatedHistory = deallocRecord
              ? [deallocRecord, ...existingHistory]
              : existingHistory;

            return {
              ...asset,
              status: SHARED.ASSET_STATUS.AVAILABLE,
              assignedTo: null,
              allocationHistory: updatedHistory,
              updatedAt: nowIso,
            };
          }),
          selectedAsset:
            state.selectedAsset && idSet.has(state.selectedAsset.id)
              ? {
                  ...state.selectedAsset,
                  status: SHARED.ASSET_STATUS.AVAILABLE,
                  assignedTo: null,
                  updatedAt: nowIso,
                }
              : state.selectedAsset,
          selectedAssetIds: state.selectedAssetIds.filter((id) => !idSet.has(id)),
        }));

        // 3. Exactly ONE bulk history entry reporting affected count
        const count = targetAssets.length;
        useActivityStore.getState().logActivity({
          type: ASSET.ACTION_TYPES.DEALLOCATED,
          category: SHARED.CATEGORIES.ALLOCATION,
          actionType: ASSET.ACTION_TYPES.ALLOCATION_RETURNED,
          action: ASSET.ACTIVITY_ACTIONS.HARDWARE_RETURNED,
          title: ASSET.MESSAGES.BULK_DEALLOCATE_TITLE(count),
          description: ASSET.MESSAGES.BULK_DEALLOCATE_DESCRIPTION(count),
          entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
          entityId: `${ASSET.BULK_ID_PREFIXES.DEALLOCATE}${count}`,
          entityType: SHARED.ENTITY_TYPES.ALLOCATION,
          actor: SHARED.ACTORS.IT_OPERATIONS,
          department: SHARED.IT_OPERATIONS_DEPARTMENT,
          statusBadge: { label: ASSET.BADGES.RETURNED, variant: SHARED.BADGE_VARIANTS.BLUE },
          badge: ASSET.BADGES.RETURNED,
          badgeClass: SHARED.BADGE_CLASSES.SKY,
          metadata: {
            [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
          },
        });

        return true;
      },

      bulkDeallocate: (ids) => get().bulkDeallocateAssets(ids),

      bulkRetireAssets: (ids) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.RETIRE_ASSET)) {
          return false;
        }

        const idSet = new Set(ids);
        const currentAssets = get().assets;
        const targetAssets = currentAssets.filter((asset) => idSet.has(asset.id));

        if (targetAssets.length === 0) {
          return false;
        }

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const nowIso = now.toISOString();

        // 1. Unassign each assigned asset from employee directory
        targetAssets.forEach((asset) => {
          const prevEmp = asset.assignedTo;
          const targetEmpId = prevEmp?.id || prevEmp?.employeeId;
          if (targetEmpId) {
            try {
              useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, asset.id);
            } catch {
              // Ignore if employee store fails in standalone tests
            }
          }
        });

        // 2. Mark assets as Retired, clear assignments, and record deallocation in allocation history
        set((state) => ({
          assets: state.assets.map((asset) => {
            if (!idSet.has(asset.id)) return asset;

            const prevEmp = asset.assignedTo;
            const deallocRecord: AllocationHistoryRecord | null = prevEmp
              ? {
                  id: `${ASSET.HIST_ID_PREFIX}${crypto.randomUUID()}`,
                  assetId: asset.assetId,
                  employeeId: prevEmp.id || prevEmp.employeeId,
                  employeeName: prevEmp.name,
                  employeeEmail: prevEmp.email,
                  department: prevEmp.department,
                  avatar: prevEmp.avatar,
                  action: ASSET.ALLOCATION_ACTIONS.DEALLOCATED,
                  date: dateStr,
                  performedBy: SHARED.ACTORS.IT_OPERATIONS,
                  notes: ASSET.RETIRE_NOTE,
                }
              : null;

            const existingHistory = asset.allocationHistory || [];
            const updatedHistory = deallocRecord
              ? [deallocRecord, ...existingHistory]
              : existingHistory;

            return {
              ...asset,
              status: SHARED.ASSET_STATUS.RETIRED,
              assignedTo: null,
              allocationHistory: updatedHistory,
              updatedAt: nowIso,
            };
          }),
          selectedAsset:
            state.selectedAsset && idSet.has(state.selectedAsset.id)
              ? {
                  ...state.selectedAsset,
                  status: SHARED.ASSET_STATUS.RETIRED,
                  assignedTo: null,
                  updatedAt: nowIso,
                }
              : state.selectedAsset,
          selectedAssetIds: state.selectedAssetIds.filter((id) => !idSet.has(id)),
        }));

        // 3. Exactly ONE bulk history entry reporting affected count - no duplicate per-asset entries
        const count = targetAssets.length;
        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: ASSET.ACTION_TYPES.RETIRED,
          action: ASSET.ACTIVITY_ACTIONS.ASSET_DECOMMISSIONED,
          title: ASSET.MESSAGES.BULK_RETIRE_TITLE(count),
          description: ASSET.MESSAGES.BULK_RETIRE_DESCRIPTION(count),
          entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
          entityId: `${ASSET.BULK_ID_PREFIXES.RETIRE}${count}`,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: SHARED.ACTORS.ADMIN_USER,
          department: SHARED.IT_OPERATIONS_DEPARTMENT,
          statusBadge: {
            label: ASSET.BADGES.RETIRED,
            variant: SHARED.BADGE_VARIANTS.ROSE,
          },
          badge: ASSET.BADGES.RETIRED,
          badgeClass: SHARED.BADGE_CLASSES.ROSE,
          metadata: {
            [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
          },
        });

        return true;
      },

      bulkRetire: (ids) => get().bulkRetireAssets(ids),

      bulkDeleteAssets: (ids) => {
        const { SHARED, ASSET } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.BULK_DELETE_ASSETS)) {
          return false;
        }

        const idSet = new Set(ids);
        const currentAssets = get().assets;
        const targetAssets = currentAssets.filter((asset) => idSet.has(asset.id));

        if (targetAssets.length === 0) {
          return false;
        }

        // 1. Unassign each assigned asset from employee directory
        targetAssets.forEach((asset) => {
          const prevEmp = asset.assignedTo;
          const targetEmpId = prevEmp?.id || prevEmp?.employeeId;
          if (targetEmpId) {
            try {
              useEmployeeStore.getState().unassignAssetFromEmployee(targetEmpId, asset.id);
            } catch {
              // Ignore if employee store fails in standalone tests
            }
          }
        });

        // 2. Permanently delete assets from store, clear selectedAsset if deleted, and clear selectedAssetIds
        set((state) => ({
          assets: state.assets.filter((asset) => !idSet.has(asset.id)),
          selectedAsset:
            state.selectedAsset && idSet.has(state.selectedAsset.id) ? null : state.selectedAsset,
          selectedAssetIds: state.selectedAssetIds.filter((id) => !idSet.has(id)),
        }));

        // 3. Exactly ONE bulk history entry reporting affected count - no duplicate per-asset entries
        const count = targetAssets.length;
        useActivityStore.getState().logActivity({
          category: SHARED.CATEGORIES.ASSET,
          actionType: ASSET.ACTION_TYPES.DELETED,
          action: ASSET.ACTIVITY_ACTIONS.ASSET_DELETED,
          title: ASSET.MESSAGES.BULK_DELETE_TITLE(count),
          description: ASSET.MESSAGES.BULK_DELETE_DESCRIPTION(count),
          entityName: ASSET.MESSAGES.BULK_ENTITY_NAME(count),
          entityId: `${ASSET.BULK_ID_PREFIXES.DELETE}${count}`,
          entityType: SHARED.ENTITY_TYPES.ASSET,
          actor: SHARED.ACTORS.ADMIN_USER,
          department: SHARED.IT_OPERATIONS_DEPARTMENT,
          statusBadge: {
            label: ASSET.BADGES.DELETED,
            variant: SHARED.BADGE_VARIANTS.ROSE,
          },
          badge: ASSET.BADGES.DELETED,
          badgeClass: SHARED.BADGE_CLASSES.ROSE,
          metadata: {
            [ASSET.METADATA_KEYS.AFFECTED_ASSETS]: count,
          },
        });

        return true;
      },

      bulkDelete: (ids) => get().bulkDeleteAssets(ids),

      // Query Helpers
      getFilteredAssets: (
        overrideFilters?: Partial<AssetFilterStateValues> & { overrideAssets?: Asset[] },
      ) => {
        const { assets: storeAssets, filters } = get();
        const assets = overrideFilters?.overrideAssets ?? storeAssets;
        const multiFacetFilters = {
          ...useAssetFilterStore.getState(),
          ...overrideFilters,
        };
        const { search, category, status, location, sortBy, page, pageSize } = filters;

        // Apply multi-facet filters combined with legacy filters (pure derivation)
        const filtered = filterAssets(assets, multiFacetFilters, {
          search,
          category,
          status,
          location,
        });

        // Sorting
        const { SORT_OPTIONS } = STORE_CONSTANTS.ASSET;
        filtered.sort((firstAsset, secondAsset) => {
          switch (sortBy) {
            case SORT_OPTIONS.NAME_ASC:
              return firstAsset.name.localeCompare(secondAsset.name);
            case SORT_OPTIONS.NAME_DESC:
              return secondAsset.name.localeCompare(firstAsset.name);
            case SORT_OPTIONS.ASSET_ID_ASC:
              return firstAsset.assetId.localeCompare(secondAsset.assetId, undefined, {
                numeric: true,
              });
            case SORT_OPTIONS.ASSET_ID_DESC:
              return secondAsset.assetId.localeCompare(firstAsset.assetId, undefined, {
                numeric: true,
              });
            case SORT_OPTIONS.PURCHASE_DATE_DESC:
              return (
                new Date(secondAsset.purchaseDate).getTime() -
                new Date(firstAsset.purchaseDate).getTime()
              );
            case SORT_OPTIONS.RECENTLY_ADDED:
            default:
              return (
                new Date(secondAsset.createdAt).getTime() - new Date(firstAsset.createdAt).getTime()
              );
          }
        });

        const totalFiltered = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
        const safePage = Math.min(page, totalPages);
        const startIndex = (safePage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalFiltered);
        const paginatedAssets = filtered.slice(startIndex, endIndex);

        return {
          allFilteredAssets: filtered,
          paginatedAssets,
          totalFiltered,
          totalPages,
          startIndex: totalFiltered === 0 ? 0 : startIndex + 1,
          endIndex,
        };
      },

      getStats: () => {
        const { assets } = get();
        const { ASSET_STATUS } = STORE_CONSTANTS.SHARED;
        return {
          totalAssets: assets.length,
          allocated: assets.filter((asset) => asset.status === ASSET_STATUS.ALLOCATED).length,
          available: assets.filter((asset) => asset.status === ASSET_STATUS.AVAILABLE).length,
          maintenance: assets.filter((asset) => asset.status === ASSET_STATUS.MAINTENANCE).length,
          retired: assets.filter((asset) => asset.status === ASSET_STATUS.RETIRED).length,
        };
      },

      getAssetById: (id) => {
        if (!id || typeof id !== 'string') return undefined;
        const normalized = id.toLowerCase().trim();
        return get().assets.find(
          (asset) =>
            asset.id.toLowerCase() === normalized || asset.assetId.toLowerCase() === normalized,
        );
      },

      getAssetAllocationHistory: (idOrAsset) => {
        const asset = typeof idOrAsset === 'string' ? get().getAssetById(idOrAsset) : idOrAsset;
        if (!asset) return [];

        if (asset.allocationHistory && asset.allocationHistory.length > 0) {
          return [...asset.allocationHistory].sort(
            (firstRecord, secondRecord) =>
              new Date(secondRecord.date).getTime() - new Date(firstRecord.date).getTime(),
          );
        }

        // Fallback: If currently assigned, synthesize an allocation event
        if (asset.assignedTo) {
          return [
            {
              id: `${STORE_CONSTANTS.ASSET.HIST_ID_PREFIX}${asset.id}${STORE_CONSTANTS.ASSET.HIST_CURRENT_SUFFIX}`,
              assetId: asset.assetId,
              employeeId: asset.assignedTo.id || asset.assignedTo.employeeId,
              employeeName: asset.assignedTo.name,
              employeeEmail: asset.assignedTo.email,
              department: asset.assignedTo.department,
              avatar: asset.assignedTo.avatar,
              action: STORE_CONSTANTS.ASSET.ALLOCATION_ACTIONS.ALLOCATED,
              date: asset.assignedTo.assignedDate || asset.purchaseDate,
              performedBy: STORE_CONSTANTS.SHARED.ACTORS.IT_OPERATIONS,
            },
          ];
        }

        return [];
      },

      getMaintenanceTickets: (idOrAsset: string | Asset): MaintenanceTicket[] => {
        const assetId = typeof idOrAsset === 'string' ? idOrAsset : idOrAsset.id;
        const maintenanceStore = useMaintenanceStore.getState() as unknown as {
          getTicketsByAssetId: (id: string) => MaintenanceTicket[];
        };
        return maintenanceStore.getTicketsByAssetId(assetId);
      },

      // Modal Actions
      openAddModal: () => set({ isAddModalOpen: true, selectedAsset: null }),
      openEditModal: (asset) => set({ isEditModalOpen: true, selectedAsset: asset }),
      openDeleteModal: (asset) => set({ isDeleteModalOpen: true, selectedAsset: asset }),
      openViewModal: (asset) => set({ isViewModalOpen: true, selectedAsset: asset }),
      openImportModal: () => set({ isImportModalOpen: true }),
      openAllocateModal: (asset, employee, linkedRequestId) => {
        if (
          asset &&
          (asset.status === STORE_CONSTANTS.SHARED.ASSET_STATUS.LOST ||
            asset.status === STORE_CONSTANTS.SHARED.ASSET_STATUS.RETIRED)
        ) {
          return;
        }
        set({
          isAllocateModalOpen: true,
          selectedAsset: asset || null,
          selectedEmployeeForAllocation: employee || null,
          linkedRequestIdForAllocation: linkedRequestId || null,
        });
      },
      openQrModal: (asset) =>
        set((state) => ({
          isQrModalOpen: true,
          selectedAsset: asset !== undefined ? asset : state.selectedAsset,
        })),
      closeQrModal: () => set({ isQrModalOpen: false }),
      closeModals: () =>
        set({
          isAddModalOpen: false,
          isEditModalOpen: false,
          isDeleteModalOpen: false,
          isViewModalOpen: false,
          isImportModalOpen: false,
          isAllocateModalOpen: false,
          selectedEmployeeForAllocation: null,
          linkedRequestIdForAllocation: null,
          isQrModalOpen: false,
          selectedAsset: null,
        }),
}));
