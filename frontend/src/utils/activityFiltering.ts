import type { HistoryRecord } from '@/types/activity';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { EmployeeAssetRequest } from '@/types/employeePortal';

/**
 * @description: Extracts IDs of all hardware assets assigned to the specified user
 * @param {User | null} user - Authenticated user record
 * @param {Asset[]} [assets=[]] - List of all assets in the system
 * @returns {Set<string>} Set of lowercase asset IDs assigned to the user
 */
export function getAssignedAssetIdSet(user: User | null, assets: Asset[] = []): Set<string> {
  const idSet = new Set<string>();
  if (!user) return idSet;

  const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
  const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
  const cleanUserId = user.id ? user.id.trim().toLowerCase() : '';
  const cleanName = user.name ? user.name.trim().toLowerCase() : '';

  for (const asset of assets) {
    const assigned = asset.assignedTo;
    if (!assigned) continue;

    const assignedEmail = assigned.email ? assigned.email.trim().toLowerCase() : '';
    const assignedEmpId = assigned.employeeId ? assigned.employeeId.trim().toLowerCase() : '';
    const assignedId = assigned.id ? assigned.id.trim().toLowerCase() : '';
    const assignedName = assigned.name ? assigned.name.trim().toLowerCase() : '';

    const isMatch =
      (cleanEmail && assignedEmail === cleanEmail) ||
      (cleanEmpId && assignedEmpId === cleanEmpId) ||
      (cleanUserId && assignedId === cleanUserId) ||
      (cleanName && assignedName === cleanName);

    if (isMatch) {
      if (asset.id) idSet.add(asset.id.trim().toLowerCase());
      if (asset.assetId) idSet.add(asset.assetId.trim().toLowerCase());
    }
  }

  return idSet;
}

/**
 * @description: Extracts IDs of all requisitions and reports belonging to the specified user
 * @param {User | null} user - Authenticated user record
 * @param {EmployeeAssetRequest[]} [requests=[]] - List of all employee requests
 * @returns {Set<string>} Set of lowercase request IDs belonging to the user
 */
export function getUserRequestIdSet(
  user: User | null,
  requests: EmployeeAssetRequest[] = [],
): Set<string> {
  const idSet = new Set<string>();
  if (!user) return idSet;

  const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
  const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
  const cleanName = user.name ? user.name.trim().toLowerCase() : '';

  for (const req of requests) {
    const reqEmail = req.employeeEmail ? req.employeeEmail.trim().toLowerCase() : '';
    const reqEmpId = req.employeeId ? req.employeeId.trim().toLowerCase() : '';
    const reqName = req.employeeName ? req.employeeName.trim().toLowerCase() : '';

    const isMatch =
      (cleanEmail && reqEmail === cleanEmail) ||
      (cleanEmpId && reqEmpId === cleanEmpId) ||
      (cleanName && reqName === cleanName);

    if (isMatch) {
      if (req.id) idSet.add(req.id.trim().toLowerCase());
      if (req.requestId) idSet.add(req.requestId.trim().toLowerCase());
    }
  }

  return idSet;
}

/**
 * @description: Determines if an activity record is specifically relevant to the specified employee user
 * @param {HistoryRecord} activity - History activity record
 * @param {User | null} user - Authenticated employee user
 * @param {Set<string>} [assignedAssetIds] - Precomputed set of asset IDs assigned to this employee
 * @param {Set<string>} [userRequestIds] - Precomputed set of request IDs belonging to this employee
 * @returns {boolean} True if the activity is directly tied to the employee
 */
export function isEmployeeActivity(
  activity: HistoryRecord,
  user: User | null,
  assignedAssetIds?: Set<string>,
  userRequestIds?: Set<string>,
): boolean {
  if (!user) return false;

  const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
  const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
  const cleanUserId = user.id ? user.id.trim().toLowerCase() : '';
  const cleanName = user.name ? user.name.trim().toLowerCase() : '';

  // 1. Direct actor match (employee performed the action)
  const actorEmail = activity.actor.email ? activity.actor.email.trim().toLowerCase() : '';
  const actorName = activity.actor.name ? activity.actor.name.trim().toLowerCase() : '';

  if (cleanEmail && actorEmail === cleanEmail) {
    return true;
  }
  if (cleanName && actorName === cleanName) {
    return true;
  }

  // 2. Metadata employee identity matches
  if (activity.metadata) {
    const metaEmail = activity.metadata.employeeEmail
      ? String(activity.metadata.employeeEmail).trim().toLowerCase()
      : '';
    const metaEmpId = activity.metadata.employeeId
      ? String(activity.metadata.employeeId).trim().toLowerCase()
      : '';

    if (cleanEmail && metaEmail === cleanEmail) {
      return true;
    }
    if (cleanEmpId && metaEmpId === cleanEmpId) {
      return true;
    }
    if (cleanUserId && metaEmpId === cleanUserId) {
      return true;
    }

    // Check "Assigned Employee" string in metadata
    const assignedEmployeeMeta = activity.metadata['Assigned Employee'];
    if (assignedEmployeeMeta) {
      const metaStr = String(assignedEmployeeMeta).toLowerCase();
      if (cleanName && metaStr.includes(cleanName)) return true;
      if (cleanEmpId && metaStr.includes(cleanEmpId)) return true;
      if (cleanEmail && metaStr.includes(cleanEmail)) return true;
    }

    // Check request link in metadata
    if (activity.metadata.requestId && userRequestIds) {
      const metaReqId = String(activity.metadata.requestId).trim().toLowerCase();
      if (userRequestIds.has(metaReqId)) {
        return true;
      }
    }
  }

  // 3. Entity ID matches employee ID or user ID directly (e.g. employee profile update)
  if (activity.entityId) {
    const cleanEntityId = activity.entityId.trim().toLowerCase();
    if (cleanEmpId && cleanEntityId === cleanEmpId) {
      return true;
    }
    if (cleanUserId && cleanEntityId === cleanUserId) {
      return true;
    }
    if (userRequestIds && userRequestIds.has(cleanEntityId)) {
      return true;
    }
  }

  // 4. Revert payload employee matches
  if (activity.revertPayload?.employeeId) {
    const payloadEmpId = activity.revertPayload.employeeId.trim().toLowerCase();
    if (cleanEmpId && payloadEmpId === cleanEmpId) {
      return true;
    }
    if (cleanUserId && payloadEmpId === cleanUserId) {
      return true;
    }
  }

  // 5. Asset match for hardware assigned to this employee
  if (assignedAssetIds && assignedAssetIds.size > 0) {
    const entityId = activity.entityId ? activity.entityId.trim().toLowerCase() : '';
    const metaAssetId = activity.metadata?.assetId
      ? String(activity.metadata.assetId).trim().toLowerCase()
      : '';

    const matchesAssignedAsset =
      (entityId && assignedAssetIds.has(entityId)) ||
      (metaAssetId && assignedAssetIds.has(metaAssetId));

    if (matchesAssignedAsset) {
      // Hardware allocation / return / deallocation / alerts on this employee's hardware
      const isAllocationOrCustody =
        activity.category === 'allocation' ||
        activity.actionType.includes('allocat') ||
        activity.actionType.includes('return') ||
        activity.type?.includes('allocat') ||
        activity.type?.includes('return');

      const isAssetAlertOrIssue =
        activity.actionType === 'warranty_expiring_soon' ||
        activity.actionType === 'warranty_expired' ||
        activity.actionType === 'maintenance_due' ||
        activity.actionType === 'maintenance';

      if (isAllocationOrCustody || isAssetAlertOrIssue) {
        return true;
      }
    }
  }

  return false;
}

/**
 * @description: Filter activity records to include only those relevant to an employee user
 * @param {HistoryRecord[]} activities - All activities from useActivityStore
 * @param {User | null} user - Authenticated employee user
 * @param {Asset[]} [assets=[]] - System assets
 * @param {EmployeeAssetRequest[]} [requests=[]] - Employee requests
 * @returns {HistoryRecord[]} Filtered activities
 */
export function getEmployeeHistoryRecords(
  activities: HistoryRecord[],
  user: User | null,
  assets: Asset[] = [],
  requests: EmployeeAssetRequest[] = [],
): HistoryRecord[] {
  if (!user) return [];

  const assignedAssetIds = getAssignedAssetIdSet(user, assets);
  const userRequestIds = getUserRequestIdSet(user, requests);

  return activities.filter((activity) =>
    isEmployeeActivity(activity, user, assignedAssetIds, userRequestIds),
  );
}

/**
 * @description: Filter notification activities based on the active user role:
 * - If user is EMPLOYEE: returns only activities and alerts specific to that employee
 * - If user is ADMIN or MANAGER (or unauthenticated/test): returns admin/manager-scoped operational activities
 * @param {HistoryRecord[]} activities - All activities
 * @param {User | null} user - Current authenticated user
 * @param {Asset[]} [assets=[]] - System assets
 * @param {EmployeeAssetRequest[]} [requests=[]] - System requests
 * @returns {HistoryRecord[]} Role-filtered notification activities
 */
export function filterNotificationsForUser(
  activities: HistoryRecord[],
  user: User | null,
  assets: Asset[] = [],
  requests: EmployeeAssetRequest[] = [],
): HistoryRecord[] {
  // If no user or non-employee (Admin, Manager, Viewer), show admin/manager notifications
  if (!user || user.role !== 'EMPLOYEE') {
    return activities;
  }

  // For Employee, strictly return only notifications specific to this employee
  return getEmployeeHistoryRecords(activities, user, assets, requests);
}
