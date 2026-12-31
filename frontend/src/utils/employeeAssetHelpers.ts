import type { Asset } from '@/types/asset';
import type { User } from '@/types/auth';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';

/**
 * @description: Return all company assets currently allocated to the given employee user
 * @param {User | null} user - Authenticated user or null
 * @param {Asset[]} [overrideAssets] - Optional asset list to filter from instead of store
 * @returns {Asset[]} Filtered array of assets allocated to the user
 */
export function getAssetsForEmployee(user: User | null, overrideAssets?: Asset[]): Asset[] {
  if (!user) return [];

  if (!overrideAssets) {
    const portalMyAssets = useEmployeePortalStore.getState().myAssets;
    if (portalMyAssets.length > 0) {
      return portalMyAssets;
    }
  }

  const allAssets = overrideAssets || useAssetStore.getState().assets;
  const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
  const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
  const userId = user.id;

  // Find employee record in employee store for assignedAssets list
  const employeeRecord = useEmployeeStore
    .getState()
    .employees.find(
      (employee) =>
        (cleanEmail && employee.email.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpId && employee.employeeId.trim().toLowerCase() === cleanEmpId) ||
        employee.id === userId,
    );

  const assignedAssetIds = new Set(employeeRecord?.assignedAssets || []);

  const allocatedAssets = allAssets.filter((asset) => {
    // 1. Direct match on assignedTo sub-object
    const assigned = asset.assignedTo;
    if (assigned) {
      if (cleanEmail && assigned.email?.trim().toLowerCase() === cleanEmail) {
        return true;
      }
      if (cleanEmpId && assigned.employeeId?.trim().toLowerCase() === cleanEmpId) {
        return true;
      }
      if (assigned.id === userId || (employeeRecord && assigned.id === employeeRecord.id)) {
        return true;
      }
      if (
        user.name &&
        assigned.name &&
        assigned.name.trim().toLowerCase() === user.name.trim().toLowerCase()
      ) {
        return true;
      }
    }

    // 2. Match against employee record's assignedAssets list
    if (assignedAssetIds.has(asset.id) || assignedAssetIds.has(asset.assetId)) {
      return true;
    }

    return false;
  });

  return allocatedAssets;
}

/**
 * Dynamic status rule for allocated/assigned assets:
 * - If an assigned asset's status is set to "Maintenance", it is automatically marked as "Unused" (or inactive)
 * - Otherwise, actively assigned assets remain marked as "In Use"
 */
export function getAllocatedAssetStatus(asset: Asset): 'Unused' | 'In Use' {
  if (asset.status === 'Maintenance') {
    return 'Unused';
  }
  return 'In Use';
}
