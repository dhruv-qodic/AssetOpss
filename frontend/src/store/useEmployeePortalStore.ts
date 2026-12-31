import { create } from 'zustand';
import type {
  EmployeeAssetRequest,
  CreateEmployeeRequestInput,
  EmployeeRequestStatus,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import type { Asset, AssetStatus } from '@/types/asset';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';
import {
  actionRequestApi,
  createRequestApi,
  deleteRequestApi,
  getMyRequestsApi,
  listAllRequestsApi,
  rejectRequestApi,
  resolveRequestApi,
  reviewRequestApi,
} from '@/services/requestService';
import { fetchAllAvailableAssetsApi } from '@/services/assetService';
import {
  getMyAllocationsApi,
  type ApiAllocation,
  type ApiAllocationAssetRef,
  type ApiAllocationEmployeeRef,
} from '@/services/allocationService';
import { extractApiErrorMessage } from '@/services/apiClient';

function mapBackendAssetStatus(status: string | undefined): AssetStatus {
  switch ((status || '').toUpperCase()) {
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

function mapAllocationToAsset(allocation: ApiAllocation): Asset | null {
  const assetRef = allocation.assetId;
  if (!assetRef || typeof assetRef === 'string') {
    return null;
  }

  const empRef =
    allocation.employeeId && typeof allocation.employeeId !== 'string'
      ? (allocation.employeeId as ApiAllocationEmployeeRef)
      : null;

  const asset = assetRef as ApiAllocationAssetRef;

  return {
    id: asset.id,
    assetId: asset.assetTag,
    name: asset.name,
    brand: asset.brand || undefined,
    model: asset.model || undefined,
    category: asset.category || 'Other',
    status: mapBackendAssetStatus(asset.status),
    location: asset.location || 'Headquarters',
    serialNumber: asset.serialNumber || '',
    purchaseDate: allocation.checkedInAt || allocation.createdAt,
    image: asset.image || undefined,
    assignedTo: empRef
      ? {
          id: empRef.id,
          name: empRef.fullName,
          employeeId: empRef.employeeCode,
          email: empRef.email,
          avatar: empRef.avatar,
          department: empRef.department,
          position: empRef.designation,
          assignedDate: allocation.checkedInAt,
        }
      : undefined,
    createdAt: allocation.createdAt,
    updatedAt: allocation.updatedAt,
  };
}

interface EmployeePortalState {
  requests: EmployeeAssetRequest[];
  myAssets: Asset[];
  availableAssets: Asset[];
  isLoadingRequests: boolean;
  isLoadingAssets: boolean;
  hasFetchedRequests: boolean;
  hasFetchedAssets: boolean;
  requestError: string | null;

  isRequestModalOpen: boolean;
  selectedAssetForRequest: { id: string; name: string } | null;
  requestWorkflowMode: EmployeeRequestWorkflowMode;

  // Modal Actions
  openRequestModal: (
    asset?: { id: string; name: string },
    initialMode?: EmployeeRequestWorkflowMode,
  ) => void;
  closeRequestModal: () => void;
  setRequestWorkflowMode: (mode: EmployeeRequestWorkflowMode) => void;

  // API-backed Data Fetchers
  fetchMyRequests: () => Promise<EmployeeAssetRequest[]>;
  fetchAllRequests: () => Promise<EmployeeAssetRequest[]>;
  fetchEmployeeAssets: () => Promise<{ myAssets: Asset[]; availableAssets: Asset[] }>;
  clearPortalData: () => void;

  // API-backed Request Lifecycle Actions
  createRequest: (
    input: CreateEmployeeRequestInput,
    employee?: { id: string; name: string; email: string; employeeId?: string; department?: string },
  ) => Promise<EmployeeAssetRequest>;
  updateRequestStatus: (requestId: string, status: EmployeeRequestStatus, notes?: string) => void;
  markAsReviewed: (
    requestId: string,
    admin?: { name: string; id?: string },
    notes?: string,
  ) => Promise<EmployeeAssetRequest | null>;
  markActionTaken: (
    requestId: string,
    admin?: { name: string; id?: string },
    notes?: string,
  ) => Promise<EmployeeAssetRequest | null>;
  markAsResolved: (
    requestId: string,
    admin?: { name: string; id?: string },
    notes?: string,
  ) => Promise<EmployeeAssetRequest | null>;
  rejectRequest: (
    requestId: string,
    admin: { name: string; id?: string },
    reason: string,
  ) => Promise<EmployeeAssetRequest | null>;
  deleteRequest: (requestId: string) => Promise<boolean>;

  getRequestsForEmployee: (email: string, employeeId?: string) => EmployeeAssetRequest[];
}

/**
 * @description: In-memory Zustand store managing employee asset requisitions, issue tickets,
 * allocated/available assets, and lifecycle review actions via backend APIs (no localStorage).
 */
export const useEmployeePortalStore = create<EmployeePortalState>()((set, get) => ({
  requests: [],
  myAssets: [],
  availableAssets: [],
  isLoadingRequests: false,
  isLoadingAssets: false,
  hasFetchedRequests: false,
  hasFetchedAssets: false,
  requestError: null,

  isRequestModalOpen: false,
  selectedAssetForRequest: null,
  requestWorkflowMode: STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE,

  openRequestModal: (asset, initialMode) => {
    const mode =
      initialMode ||
      (asset
        ? STORE_CONSTANTS.EMPLOYEE_PORTAL.WORKFLOW_MODES.REPORT_ISSUE
        : STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE);
    set({
      isRequestModalOpen: true,
      selectedAssetForRequest: asset || null,
      requestWorkflowMode: mode,
    });
  },

  closeRequestModal: () =>
    set({
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE,
    }),

  setRequestWorkflowMode: (mode) => set({ requestWorkflowMode: mode }),

  fetchMyRequests: async () => {
    set({ isLoadingRequests: true, requestError: null });
    try {
      const { requests } = await getMyRequestsApi({ limit: 200 });
      set({ requests, isLoadingRequests: false, hasFetchedRequests: true });
      return requests;
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Failed to fetch your requests.');
      set({ isLoadingRequests: false, requestError: message });
      return [];
    }
  },

  fetchAllRequests: async () => {
    set({ isLoadingRequests: true, requestError: null });
    try {
      const { requests } = await listAllRequestsApi({ limit: 200 });
      set({ requests, isLoadingRequests: false, hasFetchedRequests: true });
      return requests;
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Failed to fetch asset requests.');
      set({ isLoadingRequests: false, requestError: message });
      return [];
    }
  },

  fetchEmployeeAssets: async () => {
    set({ isLoadingAssets: true });
    try {
      const [allocResult, available] = await Promise.all([
        getMyAllocationsApi({ status: 'ACTIVE', limit: 100 }),
        fetchAllAvailableAssetsApi(),
      ]);

      const mappedMyAssets = allocResult.allocations
        .map(mapAllocationToAsset)
        .filter((asset): asset is Asset => asset !== null);

      set({
        myAssets: mappedMyAssets,
        availableAssets: available,
        isLoadingAssets: false,
        hasFetchedAssets: true,
      });

      return { myAssets: mappedMyAssets, availableAssets: available };
    } catch {
      set({ isLoadingAssets: false });
      return { myAssets: get().myAssets, availableAssets: get().availableAssets };
    }
  },

  clearPortalData: () =>
    set({
      requests: [],
      myAssets: [],
      availableAssets: [],
      isLoadingRequests: false,
      isLoadingAssets: false,
      hasFetchedRequests: false,
      hasFetchedAssets: false,
      requestError: null,
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
    }),

  createRequest: async (input) => {
    const created = await createRequestApi(input);
    set((state) => ({
      requests: [created, ...state.requests],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
    }));
    return created;
  },

  updateRequestStatus: (requestId, status, notes) => {
    const now = new Date().toISOString();
    set((state) => ({
      requests: state.requests.map((requestItem) => {
        if (requestItem.id !== requestId && requestItem.requestId !== requestId) return requestItem;
        return {
          ...requestItem,
          status,
          resolutionNotes: notes || requestItem.resolutionNotes,
          updatedAt: now,
        };
      }),
    }));
  },

  markAsReviewed: async (requestId, _admin, notes) => {
    const updated = await reviewRequestApi(requestId, notes);
    set((state) => ({
      requests: state.requests.map((r) => (r.id === updated.id ? updated : r)),
    }));
    return updated;
  },

  markActionTaken: async (requestId, _admin, notes) => {
    const updated = await actionRequestApi(requestId, notes);
    set((state) => ({
      requests: state.requests.map((r) => (r.id === updated.id ? updated : r)),
    }));
    return updated;
  },

  markAsResolved: async (requestId, _admin, notes) => {
    const updated = await resolveRequestApi(requestId, notes);
    set((state) => ({
      requests: state.requests.map((r) => (r.id === updated.id ? updated : r)),
    }));
    return updated;
  },

  rejectRequest: async (requestId, _admin, reason) => {
    const updated = await rejectRequestApi(requestId, reason);
    set((state) => ({
      requests: state.requests.map((r) => (r.id === updated.id ? updated : r)),
    }));
    return updated;
  },

  deleteRequest: async (requestId) => {
    await deleteRequestApi(requestId);
    set((state) => ({
      requests: state.requests.filter(
        (r) => r.id !== requestId && r.requestId !== requestId,
      ),
    }));
    return true;
  },

  getRequestsForEmployee: (email, employeeId) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanEmpId = employeeId?.trim().toLowerCase();

    return get().requests.filter((requestItem) => {
      const matchEmail = requestItem.employeeEmail.trim().toLowerCase() === cleanEmail;
      const matchEmpId = Boolean(
        cleanEmpId && requestItem.employeeId.trim().toLowerCase() === cleanEmpId,
      );
      return matchEmail || matchEmpId;
    });
  },
}));
