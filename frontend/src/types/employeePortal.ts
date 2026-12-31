export type EmployeeRequestType =
  | 'NEW_HARDWARE'
  | 'ACCESSORY'
  | 'MAINTENANCE'
  | 'EQUIPMENT_RETURN'
  | 'UPGRADE'
  | 'DAMAGE_REPORT'
  | 'OTHER';

export type EmployeeRequestStatus =
  | 'PENDING'
  | 'REVIEWED'
  | 'ACTION_TAKEN'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'RESOLVED'
  | 'REJECTED';

export type EmployeeRequestPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type EmployeeRequestWorkflowMode = 'NEW_ASSET' | 'REPORT_ISSUE';

export interface EmployeeAssetRequest {
  id: string;
  requestId: string;
  employeeId: string;
  employeeUserId?: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  type: EmployeeRequestType;
  title: string;
  description: string;
  assetId?: string;
  assetName?: string;
  priority: EmployeeRequestPriority;
  status: EmployeeRequestStatus;
  createdAt: string;
  updatedAt: string;
  resolutionNotes?: string;

  // Mode/Workflow indicator
  workflowMode?: EmployeeRequestWorkflowMode;
  issueCategory?: string;

  // Real-time lifecycle step indicators
  isReviewed?: boolean;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;

  isActionTaken?: boolean;
  actionTakenAt?: string;
  actionTakenBy?: string;
  actionNotes?: string;

  isResolved?: boolean;
  resolvedAt?: string;
  resolvedBy?: string;

  isRejected?: boolean;
  rejectedAt?: string;
  rejectedBy?: string;
  rejectionReason?: string;
}

export interface CreateEmployeeRequestInput {
  type: EmployeeRequestType;
  title: string;
  description: string;
  assetId?: string;
  assetName?: string;
  priority?: EmployeeRequestPriority;
  workflowMode?: EmployeeRequestWorkflowMode;
  issueCategory?: string;
}

/**
 * Checks whether an asset request has reached the "Reviewed" stage
 */
export function isRequestReviewed(request: EmployeeAssetRequest): boolean {
  return (
    request.isReviewed === true ||
    request.status === 'REVIEWED' ||
    request.status === 'ACTION_TAKEN' ||
    request.status === 'APPROVED' ||
    request.status === 'IN_PROGRESS' ||
    request.status === 'COMPLETED' ||
    request.status === 'RESOLVED'
  );
}

/**
 * Checks whether an asset request has reached the "Action Taken" stage
 */
export function isRequestActionTaken(request: EmployeeAssetRequest): boolean {
  return (
    request.isActionTaken === true ||
    request.status === 'ACTION_TAKEN' ||
    request.status === 'IN_PROGRESS' ||
    request.status === 'COMPLETED' ||
    request.status === 'RESOLVED'
  );
}

/**
 * Checks whether an asset request has reached the "Resolved" stage
 */
export function isRequestResolved(request: EmployeeAssetRequest): boolean {
  return (
    request.isResolved === true || request.status === 'RESOLVED' || request.status === 'COMPLETED'
  );
}

/**
 * Checks whether a maintenance ticket has already been created for the reported request or asset
 */
export function hasMaintenanceTicketForRequest(
  request: EmployeeAssetRequest,
  tickets: Array<{
    id?: string;
    ticketId?: string;
    linkedRequestId?: string;
    assetId?: string;
    assetDisplayId?: string;
    status?: string;
  }> = [],
  assets: Array<{ id: string; assetId?: string; name?: string }> = [],
): boolean {
  // 1. If request itself is already in action taken, in progress, or resolved
  if (isRequestActionTaken(request) || isRequestResolved(request)) {
    return true;
  }

  // 2. Direct linkedRequestId in maintenance tickets
  const hasLinkedTicket = tickets.some(
    (t) =>
      t.status !== 'Cancelled' &&
      t.linkedRequestId &&
      (t.linkedRequestId === request.id || t.linkedRequestId === request.requestId),
  );
  if (hasLinkedTicket) {
    return true;
  }

  // 3. Resolve target asset from request, prioritizing exact assetId over assetName
  let targetAsset: (typeof assets)[0] | undefined;
  if (request.assetId && assets.length > 0) {
    const cleanId = request.assetId.trim().toLowerCase();
    targetAsset = assets.find(
      (a) => a.id.toLowerCase() === cleanId || (a.assetId && a.assetId.toLowerCase() === cleanId),
    );
  }

  if (!targetAsset && request.assetName && !request.assetId && assets.length > 0) {
    const cleanName = request.assetName.trim().toLowerCase();
    targetAsset = assets.find(
      (a) =>
        (a.name && a.name.toLowerCase() === cleanName) ||
        (a.name && cleanName.startsWith(a.name.toLowerCase())) ||
        (a.name && a.name.toLowerCase().startsWith(cleanName)),
    );
  }

  if (targetAsset) {
    const hasAssetTicket = tickets.some((t) => {
      const isActive = t.status === 'Open' || t.status === 'In Progress';
      return (
        isActive &&
        (t.assetId === targetAsset.id ||
          (targetAsset.assetId && t.assetDisplayId === targetAsset.assetId) ||
          (targetAsset.assetId && t.assetId === targetAsset.assetId))
      );
    });
    if (hasAssetTicket) {
      return true;
    }
  } else if (request.assetId) {
    // Fallback if asset record was not found or assets array was empty
    const cleanId = request.assetId.trim().toLowerCase();
    const hasAssetTicket = tickets.some((t) => {
      const isActive = t.status === 'Open' || t.status === 'In Progress';
      const ticketAssetId = (t.assetDisplayId || t.assetId || '').toLowerCase();
      return isActive && (ticketAssetId === cleanId || (t.assetId || '').toLowerCase() === cleanId);
    });
    if (hasAssetTicket) {
      return true;
    }
  }

  return false;
}

/**
 * Checks whether the target asset of an asset request is already allocated.
 */
export function isRequestTargetAssetAllocated(
  request: EmployeeAssetRequest,
  assets: Array<{
    id: string;
    assetId?: string;
    status?: string;
    assignedTo?: {
      id?: string;
      email?: string;
      employeeId?: string;
    } | null;
  }> = [],
): boolean {
  if (request.assetId) {
    const cleanId = request.assetId.trim().toLowerCase();
    const targetAsset = assets.find(
      (a) => a.id.toLowerCase() === cleanId || (a.assetId && a.assetId.toLowerCase() === cleanId),
    );
    if (targetAsset) {
      return (
        targetAsset.status === 'Allocated' ||
        targetAsset.status === 'ALLOCATED' ||
        Boolean(targetAsset.assignedTo)
      );
    }
  }

  const cleanEmail = request.employeeEmail?.trim().toLowerCase();
  const cleanEmpCode = request.employeeId?.trim().toLowerCase();
  const cleanEmpUserId = request.employeeUserId?.trim().toLowerCase();

  return assets.some((asset) => {
    if (asset.status !== 'Allocated' && asset.status !== 'ALLOCATED') return false;
    const assigned = asset.assignedTo;
    if (!assigned) return false;
    return Boolean(
      (cleanEmpUserId && assigned.id?.trim().toLowerCase() === cleanEmpUserId) ||
        (cleanEmail && assigned.email?.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpCode && assigned.employeeId?.trim().toLowerCase() === cleanEmpCode),
    );
  });
}
