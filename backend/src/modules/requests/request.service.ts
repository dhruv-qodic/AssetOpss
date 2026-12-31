import mongoose from 'mongoose';
import { ROLES } from '../../constants/roles';
import {
  ALLOCATION_STATUS,
  ASSET_STATUS,
  AUDIT_ENTITY_TYPE,
  REQUEST_STATUS,
} from '../../constants/statuses';
import { Allocation } from '../../models/Allocation.model';
import { Asset, AssetDocument } from '../../models/Asset.model';
import { AssetRequest, AssetRequestDocument } from '../../models/AssetRequest.model';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { CreateRequestInput, ListRequestsQuery } from './request.validation';

function buildPaginationMeta(page: number, limit: number, totalItems: number) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

async function generateUniqueRequestCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const existing = await AssetRequest.exists({ requestCode: code });
    if (!existing) return code;
  }
  return `REQ-${Date.now().toString().slice(-6)}`;
}

async function resolveAssetByIdOrTag(assetIdentifier: string): Promise<AssetDocument | null> {
  const trimmed = assetIdentifier.trim();
  if (!trimmed) return null;

  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    const byId = await Asset.findById(trimmed);
    if (byId) return byId;
  }

  return Asset.findOne({ assetTag: trimmed.toUpperCase() });
}

export async function createRequest(
  input: CreateRequestInput,
  actor: IUser,
): Promise<AssetRequestDocument> {
  const isIssueReport =
    input.workflowMode === 'REPORT_ISSUE' ||
    input.type === 'MAINTENANCE' ||
    input.type === 'DAMAGE_REPORT';

  let resolvedAsset: AssetDocument | null = null;

  if (input.assetId) {
    resolvedAsset = await resolveAssetByIdOrTag(input.assetId);
    if (!resolvedAsset) {
      throw new ApiError(404, 'Selected asset was not found.');
    }

    if (isIssueReport) {
      // Verify the asset is currently allocated to this employee (unless admin/manager)
      if (actor.role === ROLES.EMPLOYEE) {
        const activeAllocation = await Allocation.findOne({
          assetId: resolvedAsset._id,
          employeeId: actor._id,
          status: ALLOCATION_STATUS.ACTIVE,
        });
        if (!activeAllocation) {
          throw new ApiError(
            403,
            'You can only report damage or issues for assets currently allocated to you.',
          );
        }
      }
    } else if (resolvedAsset.status !== ASSET_STATUS.AVAILABLE) {
      throw new ApiError(
        409,
        `Asset "${resolvedAsset.name}" is no longer available (current status: ${resolvedAsset.status}).`,
      );
    }
  } else if (isIssueReport) {
    throw new ApiError(400, 'Please select an allocated asset to report an issue.');
  }

  const requestCode = await generateUniqueRequestCode();

  const requestDoc = await AssetRequest.create({
    requestCode,
    employeeId: actor._id,
    employeeCode: actor.employeeCode || '',
    employeeName: actor.fullName,
    employeeEmail: actor.email,
    department: actor.department || 'General',
    type: input.type,
    workflowMode: isIssueReport ? 'REPORT_ISSUE' : 'NEW_ASSET',
    issueCategory: input.issueCategory || '',
    title: input.title,
    description: input.description,
    assetId: resolvedAsset ? resolvedAsset._id : null,
    assetTag: resolvedAsset ? resolvedAsset.assetTag : '',
    assetName: resolvedAsset
      ? `${resolvedAsset.name} (${resolvedAsset.assetTag})`
      : input.assetName || '',
    priority: input.priority || 'MEDIUM',
    status: REQUEST_STATUS.PENDING,
  });

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: isIssueReport ? 'REPORT_ISSUE' : 'REQUEST_ASSET',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: isIssueReport
      ? `${actor.fullName} reported an issue (${requestCode}): ${requestDoc.title}`
      : `${actor.fullName} requested an asset (${requestCode}): ${requestDoc.title}`,
    metadata: {
      requestCode,
      workflowMode: requestDoc.workflowMode,
      type: requestDoc.type,
      priority: requestDoc.priority,
      assetId: resolvedAsset ? String(resolvedAsset._id) : null,
      assetTag: requestDoc.assetTag,
      assetName: requestDoc.assetName,
      employeeEmail: actor.email,
    },
  });

  return requestDoc;
}

function buildRequestFilter(query: ListRequestsQuery, employeeId?: string) {
  const filter: Record<string, unknown> = {};

  if (employeeId) {
    filter.employeeId = employeeId;
  }

  if (query.status && query.status !== 'ALL') {
    const upper = query.status.toUpperCase();
    if (upper === 'RESOLVED') {
      filter.$or = [{ status: 'RESOLVED' }, { status: 'COMPLETED' }, { isResolved: true }];
    } else if (upper === 'ACTION_TAKEN') {
      filter.$or = [
        { status: 'ACTION_TAKEN' },
        { status: 'IN_PROGRESS' },
        { status: 'APPROVED' },
        { isActionTaken: true },
      ];
    } else if (upper === 'REVIEWED') {
      filter.$or = [{ status: 'REVIEWED' }, { isReviewed: true }];
    } else {
      filter.status = upper;
    }
  }

  if (query.workflowMode && query.workflowMode !== 'ALL') {
    filter.workflowMode = query.workflowMode;
  }

  if (query.priority && query.priority !== 'ALL') {
    filter.priority = query.priority.toUpperCase();
  }

  if (query.type && query.type !== 'ALL') {
    filter.type = query.type.toUpperCase();
  }

  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const searchClause = [
      { requestCode: regex },
      { title: regex },
      { description: regex },
      { employeeName: regex },
      { employeeEmail: regex },
      { department: regex },
      { assetName: regex },
      { assetTag: regex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchClause }];
      delete filter.$or;
    } else {
      filter.$or = searchClause;
    }
  }

  return filter;
}

export async function getMyRequests(userId: string, query: ListRequestsQuery) {
  const filter = buildRequestFilter(query, userId);
  const skip = (query.page - 1) * query.limit;

  const [requests, totalItems] = await Promise.all([
    AssetRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    AssetRequest.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function listAllRequests(query: ListRequestsQuery) {
  const filter = buildRequestFilter(query);
  const skip = (query.page - 1) * query.limit;

  const [requests, totalItems] = await Promise.all([
    AssetRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    AssetRequest.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function getRequestById(requestId: string, actor: IUser) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  if (
    actor.role === ROLES.EMPLOYEE &&
    String(requestDoc.employeeId) !== String(actor._id)
  ) {
    throw new ApiError(403, 'You do not have permission to view this request.');
  }

  return requestDoc;
}

function formatAdminActorName(actor: IUser): string {
  return `${actor.fullName} (${actor.role})`;
}

export async function markAsReviewed(requestId: string, actor: IUser, notes?: string) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  const now = new Date();
  requestDoc.isReviewed = true;
  requestDoc.reviewedAt = requestDoc.reviewedAt || now;
  requestDoc.reviewedBy = formatAdminActorName(actor);
  requestDoc.reviewedById = actor._id;
  if (notes) {
    requestDoc.reviewNotes = notes;
  }
  if (requestDoc.status === REQUEST_STATUS.PENDING) {
    requestDoc.status = REQUEST_STATUS.REVIEWED;
  }

  await requestDoc.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'REVIEW_REQUEST',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: `${actor.fullName} marked request ${requestDoc.requestCode} as reviewed`,
    metadata: {
      requestCode: requestDoc.requestCode,
      notes: notes || '',
    },
  });

  return requestDoc;
}

export async function markActionTaken(requestId: string, actor: IUser, notes?: string) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  const now = new Date();
  requestDoc.isReviewed = true;
  requestDoc.reviewedAt = requestDoc.reviewedAt || now;
  requestDoc.reviewedBy = requestDoc.reviewedBy || formatAdminActorName(actor);

  requestDoc.isActionTaken = true;
  requestDoc.actionTakenAt = now;
  requestDoc.actionTakenBy = formatAdminActorName(actor);
  requestDoc.actionTakenById = actor._id;
  if (notes) {
    requestDoc.actionNotes = notes;
  }
  if (!requestDoc.isResolved && requestDoc.status !== REQUEST_STATUS.REJECTED) {
    requestDoc.status = REQUEST_STATUS.ACTION_TAKEN;
  }

  await requestDoc.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ACTION_REQUEST',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: `${actor.fullName} took action on request ${requestDoc.requestCode}`,
    metadata: {
      requestCode: requestDoc.requestCode,
      notes: notes || '',
    },
  });

  return requestDoc;
}

export async function markAsResolved(requestId: string, actor: IUser, notes?: string) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  const isAssetRequest = requestDoc.workflowMode === 'NEW_ASSET';
  if (isAssetRequest) {
    const allocationQuery: Record<string, unknown> = {
      employeeId: requestDoc.employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
    };
    if (requestDoc.assetId) {
      allocationQuery.assetId = requestDoc.assetId;
    }

    const activeAllocation = await Allocation.findOne(allocationQuery);
    if (!activeAllocation) {
      throw new ApiError(
        400,
        'Cannot resolve this asset request until the requested asset is allocated to the requesting employee.',
      );
    }
  }

  const now = new Date();
  requestDoc.isReviewed = true;
  requestDoc.reviewedAt = requestDoc.reviewedAt || now;
  requestDoc.reviewedBy = requestDoc.reviewedBy || formatAdminActorName(actor);

  requestDoc.isActionTaken = true;
  requestDoc.actionTakenAt = requestDoc.actionTakenAt || now;
  requestDoc.actionTakenBy = requestDoc.actionTakenBy || formatAdminActorName(actor);

  requestDoc.isResolved = true;
  requestDoc.resolvedAt = now;
  requestDoc.resolvedBy = formatAdminActorName(actor);
  requestDoc.resolvedById = actor._id;
  if (notes) {
    requestDoc.resolutionNotes = notes;
  }
  requestDoc.status = REQUEST_STATUS.RESOLVED;

  await requestDoc.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'RESOLVE_REQUEST',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: `${actor.fullName} resolved request ${requestDoc.requestCode}`,
    metadata: {
      requestCode: requestDoc.requestCode,
      notes: notes || '',
    },
  });

  return requestDoc;
}

export async function rejectRequest(requestId: string, actor: IUser, reason: string) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  const now = new Date();
  requestDoc.isRejected = true;
  requestDoc.rejectedAt = now;
  requestDoc.rejectedBy = formatAdminActorName(actor);
  requestDoc.rejectedById = actor._id;
  requestDoc.rejectionReason = reason;
  requestDoc.status = REQUEST_STATUS.REJECTED;

  await requestDoc.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'REJECT_REQUEST',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: `${actor.fullName} rejected request ${requestDoc.requestCode}`,
    metadata: {
      requestCode: requestDoc.requestCode,
      reason,
    },
  });

  return requestDoc;
}

export async function deleteRequest(requestId: string, actor: IUser) {
  const requestDoc = await AssetRequest.findById(requestId);
  if (!requestDoc) {
    throw new ApiError(404, 'Asset request not found.');
  }

  const isAdminOrManager = actor.role === ROLES.ADMIN || actor.role === ROLES.MANAGER;
  const isOwner = String(requestDoc.employeeId) === String(actor._id);

  if (!isAdminOrManager && !isOwner) {
    throw new ApiError(403, 'You do not have permission to delete this request.');
  }

  if (!isAdminOrManager && requestDoc.status !== REQUEST_STATUS.PENDING) {
    throw new ApiError(400, 'Only pending requests can be withdrawn/deleted.');
  }

  await AssetRequest.deleteOne({ _id: requestDoc._id });

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'DELETE_REQUEST',
    entityType: AUDIT_ENTITY_TYPE.REQUEST,
    entityId: requestDoc._id,
    summary: `${actor.fullName} deleted request ${requestDoc.requestCode}`,
    metadata: {
      requestCode: requestDoc.requestCode,
    },
  });

  return { id: String(requestDoc._id), requestCode: requestDoc.requestCode };
}
