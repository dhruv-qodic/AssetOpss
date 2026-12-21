/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useOptimistic,
  useTransition,
  type ReactNode,
} from 'react';
import type { Asset, AssetStatus, AssignedEmployee } from '@/types/asset';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { toast } from 'sonner';
import { validateSessionForAction } from '@/utils/session';

export type OptimisticAssetAction =
  | { type: 'allocate'; assetId: string; employee: AssignedEmployee }
  | { type: 'deallocate'; assetId: string }
  | { type: 'maintenance'; assetId: string; status?: AssetStatus }
  | { type: 'delete'; assetId: string }
  | { type: 'bulkStatusChange'; assetIds: string[]; status: AssetStatus }
  | { type: 'bulkDeallocate'; assetIds: string[] }
  | { type: 'bulkRetire'; assetIds: string[] }
  | { type: 'bulkDelete'; assetIds: string[] };

/**
 * @description: Pure reducer for calculating optimistic asset state during transitions
 * @param {Asset[]} currentAssets - The current collection of assets
 * @param {OptimisticAssetAction} action - The optimistic action to apply
 * @returns {Asset[]} New optimistic collection of assets
 */
export function optimisticAssetReducer(
  currentAssets: Asset[],
  action: OptimisticAssetAction,
): Asset[] {
  switch (action.type) {
    case 'allocate': {
      const nowStr = new Date().toISOString().split('T')[0];
      return currentAssets.map((asset) => {
        if (asset.id !== action.assetId) return asset;
        const assignedEmployee: AssignedEmployee = {
          ...action.employee,
          assignedDate: action.employee.assignedDate || nowStr,
        };
        return {
          ...asset,
          status: 'Allocated' as const,
          assignedTo: assignedEmployee,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case 'deallocate':
      return currentAssets.map((asset) => {
        if (asset.id !== action.assetId) return asset;
        return {
          ...asset,
          status: 'Available' as const,
          assignedTo: null,
          updatedAt: new Date().toISOString(),
        };
      });

    case 'maintenance':
      return currentAssets.map((asset) => {
        if (asset.id !== action.assetId) return asset;
        const targetStatus: AssetStatus =
          action.status ?? (asset.status === 'Maintenance' ? 'Available' : 'Maintenance');
        return {
          ...asset,
          status: targetStatus,
          updatedAt: new Date().toISOString(),
        };
      });

    case 'bulkStatusChange': {
      const idSet = new Set(action.assetIds);
      return currentAssets.map((asset) => {
        if (!idSet.has(asset.id)) return asset;
        return {
          ...asset,
          status: action.status,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case 'bulkDeallocate': {
      const idSet = new Set(action.assetIds);
      return currentAssets.map((asset) => {
        if (!idSet.has(asset.id)) return asset;
        return {
          ...asset,
          status: 'Available' as const,
          assignedTo: null,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case 'bulkRetire': {
      const idSet = new Set(action.assetIds);
      return currentAssets.map((asset) => {
        if (!idSet.has(asset.id)) return asset;
        return {
          ...asset,
          status: 'Retired' as const,
          assignedTo: null,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case 'bulkDelete': {
      const idSet = new Set(action.assetIds);
      return currentAssets.filter((asset) => !idSet.has(asset.id));
    }

    case 'delete':
      return currentAssets.filter((asset) => asset.id !== action.assetId);

    default:
      return currentAssets;
  }
}

export interface OptimisticAssetContextValue {
  optimisticAssets: Asset[];
  isPending: boolean;
  optimisticAllocate: (assetId: string, employee: AssignedEmployee) => Promise<boolean>;
  optimisticDeallocate: (assetId: string, employeeId?: string) => Promise<boolean>;
  optimisticToggleMaintenance: (assetId: string, status?: AssetStatus) => Promise<boolean>;
  optimisticDelete: (assetId: string, employeeId?: string) => Promise<boolean>;
  optimisticBulkUpdateStatus: (assetIds: string[], status: AssetStatus) => Promise<boolean>;
  optimisticBulkDeallocate: (assetIds: string[]) => Promise<boolean>;
  optimisticBulkRetire: (assetIds: string[]) => Promise<boolean>;
  optimisticBulkDelete: (assetIds: string[]) => Promise<boolean>;
}

const OptimisticAssetContext = createContext<OptimisticAssetContextValue | null>(null);

export interface OptimisticAssetProviderProps {
  children: ReactNode;
}

/**
 * @description: Context Provider wrapping children with useOptimistic hook for immediate asset mutations
 * @param {OptimisticAssetProviderProps} props - Children components
 * @returns {JSX.Element} React Provider component
 */
export const OptimisticAssetProvider: React.FC<OptimisticAssetProviderProps> = ({ children }) => {
  const storeAssets = useAssetStore((state) => state.assets);
  const allocateAssetAsync = useAssetStore((state) => state.allocateAssetAsync);
  const deallocateAssetAsync = useAssetStore((state) => state.deallocateAssetAsync);
  const updateAssetAsync = useAssetStore((state) => state.updateAssetAsync);
  const deleteAssetAsync = useAssetStore((state) => state.deleteAssetAsync);
  const bulkUpdateStatusAsync = useAssetStore((state) => state.bulkUpdateStatusAsync);
  const bulkDeallocateAssetsAsync = useAssetStore((state) => state.bulkDeallocateAssetsAsync);
  const bulkRetireAssetsAsync = useAssetStore((state) => state.bulkRetireAssetsAsync);
  const bulkDeleteAssetsAsync = useAssetStore((state) => state.bulkDeleteAssetsAsync);
  const assignAssetToEmployee = useEmployeeStore((state) => state.assignAssetToEmployee);
  const unassignAssetFromEmployee = useEmployeeStore((state) => state.unassignAssetFromEmployee);

  const [isPending, startTransition] = useTransition();

  const [optimisticAssets, dispatchOptimistic] = useOptimistic(storeAssets, optimisticAssetReducer);

  /**
   * @description: Optimistically assign asset to employee with automatic rollback on error
   * @param {string} assetId - ID of asset to allocate
   * @param {AssignedEmployee} employee - Employee to assign asset to
   * @returns {Promise<boolean>} True if allocation was successfully committed
   */
  const optimisticAllocate = (assetId: string, employee: AssignedEmployee): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_allocate')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'allocate', assetId, employee });
        try {
          const currentAsset = storeAssets.find((asset) => asset.id === assetId);
          const success = await allocateAssetAsync(assetId, employee);
          if (success) {
            if (currentAsset?.assignedTo?.id && currentAsset.assignedTo.id !== employee.id) {
              unassignAssetFromEmployee(currentAsset.assignedTo.id, currentAsset.id);
            }
            assignAssetToEmployee(employee.id, assetId);
            resolve(true);
          } else {
            const err = new Error(`Failed to allocate asset ${assetId}`);
            toast.error('Failed to allocate asset. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred during allocation. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically deallocate asset to Available status with automatic rollback on error
   * @param {string} assetId - ID of asset to deallocate
   * @param {string} [employeeId] - ID of employee to unassign
   * @returns {Promise<boolean>} True if deallocation was successful
   */
  const optimisticDeallocate = (assetId: string, employeeId?: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_deallocate')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'deallocate', assetId });
        try {
          const currentAsset = storeAssets.find((asset) => asset.id === assetId);
          const targetEmpId =
            employeeId || currentAsset?.assignedTo?.id || currentAsset?.assignedTo?.employeeId;
          const success = await deallocateAssetAsync(assetId);
          if (success) {
            if (targetEmpId) {
              unassignAssetFromEmployee(targetEmpId, assetId);
            }
            resolve(true);
          } else {
            const err = new Error(`Failed to deallocate asset ${assetId}`);
            toast.error('Failed to deallocate asset. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred during deallocation. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically toggle or set maintenance status with automatic rollback on error
   * @param {string} assetId - ID of asset to update
   * @param {AssetStatus} [status] - Target status
   * @returns {Promise<boolean>} True if status update was successful
   */
  const optimisticToggleMaintenance = (assetId: string, status?: AssetStatus): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_maintenance')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'maintenance', assetId, status });
        try {
          const currentAsset = storeAssets.find((asset) => asset.id === assetId);
          const newStatus =
            status ?? (currentAsset?.status === 'Maintenance' ? 'Available' : 'Maintenance');
          const updated = await updateAssetAsync(assetId, { status: newStatus });
          if (updated) {
            resolve(true);
          } else {
            const err = new Error(`Failed to update maintenance status for ${assetId}`);
            toast.error('Failed to update maintenance status. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while updating status. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically remove asset from UI with automatic rollback on error
   * @param {string} assetId - ID of asset to delete
   * @param {string} [employeeId] - ID of employee to unassign
   * @returns {Promise<boolean>} True if deletion was successful
   */
  const optimisticDelete = (assetId: string, employeeId?: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_delete')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'delete', assetId });
        try {
          const currentAsset = storeAssets.find((asset) => asset.id === assetId);
          const targetEmpId =
            employeeId || currentAsset?.assignedTo?.id || currentAsset?.assignedTo?.employeeId;
          const success = await deleteAssetAsync(assetId);
          if (success) {
            if (targetEmpId) {
              unassignAssetFromEmployee(targetEmpId, assetId);
            }
            resolve(true);
          } else {
            const err = new Error(`Failed to delete asset ${assetId}`);
            toast.error('Failed to delete asset. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while deleting asset. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically update status for multiple assets with automatic rollback on error
   * @param {string[]} assetIds - Array of asset IDs
   * @param {AssetStatus} status - Target status
   * @returns {Promise<boolean>} True if bulk status update was successful
   */
  const optimisticBulkUpdateStatus = (
    assetIds: string[],
    status: AssetStatus,
  ): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_bulk_status')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'bulkStatusChange', assetIds, status });
        try {
          const success = await bulkUpdateStatusAsync(assetIds, status);
          if (success) {
            resolve(true);
          } else {
            const err = new Error('Failed to update status for selected assets');
            toast.error('Failed to update asset statuses. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while updating status. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically deallocate multiple assets and clear assignments with automatic rollback on error
   * @param {string[]} assetIds - Array of asset IDs to deallocate
   * @returns {Promise<boolean>} True if bulk deallocation was successful
   */
  const optimisticBulkDeallocate = (assetIds: string[]): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_bulk_deallocate')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'bulkDeallocate', assetIds });
        try {
          const currentAssets = storeAssets.filter((asset) => assetIds.includes(asset.id));
          const success = await bulkDeallocateAssetsAsync(assetIds);
          if (success) {
            currentAssets.forEach((asset) => {
              const targetEmpId = asset.assignedTo?.id || asset.assignedTo?.employeeId;
              if (targetEmpId) {
                unassignAssetFromEmployee(targetEmpId, asset.id);
              }
            });
            resolve(true);
          } else {
            const err = new Error('Failed to deallocate selected assets');
            toast.error('Failed to deallocate selected assets. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while deallocating assets. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically retire multiple assets and clear assignments with automatic rollback on error
   * @param {string[]} assetIds - Array of asset IDs to retire
   * @returns {Promise<boolean>} True if bulk retire was successful
   */
  const optimisticBulkRetire = (assetIds: string[]): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_bulk_retire')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'bulkRetire', assetIds });
        try {
          const success = await bulkRetireAssetsAsync(assetIds);
          if (success) {
            resolve(true);
          } else {
            const err = new Error('Failed to retire selected assets');
            toast.error('Failed to retire selected assets. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while retiring assets. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  /**
   * @description: Optimistically delete multiple assets with automatic rollback on error
   * @param {string[]} assetIds - Array of asset IDs to delete
   * @returns {Promise<boolean>} True if bulk delete was successful
   */
  const optimisticBulkDelete = (assetIds: string[]): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (!validateSessionForAction('optimistic_bulk_delete')) {
        reject(new Error('Session has expired'));
        return;
      }

      startTransition(async () => {
        dispatchOptimistic({ type: 'bulkDelete', assetIds });
        try {
          const success = await bulkDeleteAssetsAsync(assetIds);
          if (success) {
            resolve(true);
          } else {
            const err = new Error('Failed to delete selected assets');
            toast.error('Failed to delete selected assets. Reverting changes.');
            reject(err);
          }
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'An error occurred while deleting assets. Changes reverted.',
          );
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    });
  };

  const value: OptimisticAssetContextValue = {
    optimisticAssets,
    isPending,
    optimisticAllocate,
    optimisticDeallocate,
    optimisticToggleMaintenance,
    optimisticDelete,
    optimisticBulkUpdateStatus,
    optimisticBulkDeallocate,
    optimisticBulkRetire,
    optimisticBulkDelete,
  };

  return (
    <OptimisticAssetContext.Provider value={value}>{children}</OptimisticAssetContext.Provider>
  );
};

/**
 * @description: Hook to access optimistic asset state and mutations, with graceful fallback for standalone unit tests
 * @returns {OptimisticAssetContextValue} Optimistic state and action methods
 */
export const useOptimisticAssets = (): OptimisticAssetContextValue => {
  const context = useContext(OptimisticAssetContext);
  const storeAssets = useAssetStore((state) => state.assets);
  const allocateAssetAsync = useAssetStore((state) => state.allocateAssetAsync);
  const deallocateAssetAsync = useAssetStore((state) => state.deallocateAssetAsync);
  const assignAssetToEmployee = useEmployeeStore((state) => state.assignAssetToEmployee);
  const unassignAssetFromEmployee = useEmployeeStore((state) => state.unassignAssetFromEmployee);

  if (!context) {
    // Graceful fallback for isolated unit tests rendered without OptimisticAssetProvider
    return {
      optimisticAssets: storeAssets,
      isPending: false,
      optimisticAllocate: async (assetId, employee) => {
        const current = useAssetStore.getState().assets.find((asset) => asset.id === assetId);
        const success = await allocateAssetAsync(assetId, employee);
        if (success) {
          if (current?.assignedTo?.id && current.assignedTo.id !== employee.id) {
            unassignAssetFromEmployee(current.assignedTo.id, current.id);
          }
          assignAssetToEmployee(employee.id, assetId);
        }
        return success;
      },
      optimisticDeallocate: async (assetId, employeeId) => {
        const current = useAssetStore.getState().assets.find((asset) => asset.id === assetId);
        const targetEmpId =
          employeeId || current?.assignedTo?.id || current?.assignedTo?.employeeId;
        const success = await deallocateAssetAsync(assetId);
        if (success && targetEmpId) {
          unassignAssetFromEmployee(targetEmpId, assetId);
        }
        return success;
      },
      optimisticToggleMaintenance: async (assetId, status) => {
        const current = useAssetStore.getState().assets.find((asset) => asset.id === assetId);
        const newStatus =
          status ?? (current?.status === 'Maintenance' ? 'Available' : 'Maintenance');
        const updated = await useAssetStore.getState().updateAssetAsync(assetId, {
          status: newStatus,
        });
        return Boolean(updated);
      },
      optimisticDelete: async (assetId, employeeId) => {
        const current = useAssetStore.getState().assets.find((asset) => asset.id === assetId);
        const targetEmpId =
          employeeId || current?.assignedTo?.id || current?.assignedTo?.employeeId;
        const success = await useAssetStore.getState().deleteAssetAsync(assetId);
        if (success && targetEmpId) {
          unassignAssetFromEmployee(targetEmpId, assetId);
        }
        return success;
      },
      optimisticBulkUpdateStatus: (assetIds, status) => {
        return useAssetStore.getState().bulkUpdateStatusAsync(assetIds, status);
      },
      optimisticBulkDeallocate: async (assetIds) => {
        const currentAssets = useAssetStore
          .getState()
          .assets.filter((asset) => assetIds.includes(asset.id));
        const success = await useAssetStore.getState().bulkDeallocateAssetsAsync(assetIds);
        if (success) {
          currentAssets.forEach((asset) => {
            const targetEmpId = asset.assignedTo?.id || asset.assignedTo?.employeeId;
            if (targetEmpId) {
              unassignAssetFromEmployee(targetEmpId, asset.id);
            }
          });
        }
        return success;
      },
      optimisticBulkRetire: (assetIds) => {
        return useAssetStore.getState().bulkRetireAssetsAsync(assetIds);
      },
      optimisticBulkDelete: (assetIds) => {
        return useAssetStore.getState().bulkDeleteAssetsAsync(assetIds);
      },
    };
  }

  return context;
};
