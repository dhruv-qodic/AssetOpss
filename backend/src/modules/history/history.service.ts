import { ROLES } from '../../constants/roles';
import { AUDIT_ENTITY_TYPE } from '../../constants/statuses';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, User } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { buildPaginationMeta } from '../../utils/ApiResponse';
import { ListHistoryQuery } from './history.validation';

const ACTOR_POPULATE_FIELDS = 'employeeCode fullName email role department';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getEntityTypesForCategory(category: ListHistoryQuery['category']): string[] | null {
  switch (category) {
    case 'asset':
      return [AUDIT_ENTITY_TYPE.ASSET, AUDIT_ENTITY_TYPE.TICKET];
    case 'employee':
      return [AUDIT_ENTITY_TYPE.EMPLOYEE, AUDIT_ENTITY_TYPE.PROFILE];
    case 'allocation':
      return [AUDIT_ENTITY_TYPE.ALLOCATION, AUDIT_ENTITY_TYPE.REQUEST];
    case 'all':
    default:
      return null;
  }
}

function buildDeterministicActCode(id: string): string {
  const hexTail = id.slice(-4);
  const parsed = Number.parseInt(hexTail, 16);
  const num = Number.isNaN(parsed) ? 1000 : (parsed % 9000) + 1000;
  return `ACT-${num}`;
}

function formatAuditLogForActor(log: { toJSON: () => unknown }, actorId: string) {
  const json = log.toJSON() as Record<string, unknown>;
  const readBy = Array.isArray(json.readBy) ? json.readBy.map((id) => String(id)) : [];
  const logCode =
    typeof json.logCode === 'string' && json.logCode.trim()
      ? json.logCode.trim().toUpperCase()
      : buildDeterministicActCode(String(json.id || ''));

  delete json.readBy;
  return {
    ...json,
    logCode,
    isUnread: !readBy.includes(actorId),
  };
}

export async function listHistory(query: ListHistoryQuery, actor: IUser) {
  const filter: Record<string, unknown> = {};

  if (actor.role === ROLES.EMPLOYEE) {
    filter.actorId = actor._id;
  }

  if (query.entityType && query.entityType !== 'all') {
    filter.entityType = query.entityType;
  } else if (query.category && query.category !== 'all') {
    const entityTypes = getEntityTypesForCategory(query.category);
    if (entityTypes) {
      filter.entityType = { $in: entityTypes };
    }
  }

  if (query.actionType && query.actionType.toLowerCase() !== 'all') {
    filter.actionType = new RegExp(escapeRegex(query.actionType), 'i');
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const matchingActors = await User.find({
      $or: [{ fullName: regex }, { email: regex }, { employeeCode: regex }],
    }).select('_id');

    filter.$or = [
      { summary: regex },
      { actionType: regex },
      { actorRole: regex },
      { 'metadata.assetTag': regex },
      { 'metadata.assetName': regex },
      { 'metadata.employeeName': regex },
      { 'metadata.employeeCode': regex },
      { 'metadata.ticketCode': regex },
      ...(matchingActors.length > 0
        ? [{ actorId: { $in: matchingActors.map((u) => u._id) } }]
        : []),
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const sortDirection = query.sortOrder === 'oldest' ? 1 : -1;

  const [logs, totalItems] = await Promise.all([
    AuditLog.find(filter)
      .populate('actorId', ACTOR_POPULATE_FIELDS)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(query.limit),
    AuditLog.countDocuments(filter),
  ]);

  return {
    logs: logs.map((log) => formatAuditLogForActor(log, String(actor._id))),
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function getHistorySummary(actor: IUser) {
  const matchStage: Record<string, unknown> = {};
  if (actor.role === ROLES.EMPLOYEE) {
    matchStage.actorId = actor._id;
  }

  const [summary] = (await AuditLog.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalHistory: { $sum: 1 },
        assetActions: {
          $sum: {
            $cond: [
              { $in: ['$entityType', [AUDIT_ENTITY_TYPE.ASSET, AUDIT_ENTITY_TYPE.TICKET]] },
              1,
              0,
            ],
          },
        },
        employeeActions: {
          $sum: {
            $cond: [
              { $in: ['$entityType', [AUDIT_ENTITY_TYPE.EMPLOYEE, AUDIT_ENTITY_TYPE.PROFILE]] },
              1,
              0,
            ],
          },
        },
        allocationActions: {
          $sum: {
            $cond: [
              { $in: ['$entityType', [AUDIT_ENTITY_TYPE.ALLOCATION, AUDIT_ENTITY_TYPE.REQUEST]] },
              1,
              0,
            ],
          },
        },
      },
    },
  ])) as Array<{
    totalHistory: number;
    assetActions: number;
    employeeActions: number;
    allocationActions: number;
  }>;

  return (
    summary ?? {
      totalHistory: 0,
      assetActions: 0,
      employeeActions: 0,
      allocationActions: 0,
    }
  );
}

export async function getHistoryById(id: string, actor: IUser) {
  const log = await AuditLog.findById(id).populate('actorId', ACTOR_POPULATE_FIELDS);
  if (!log) {
    throw new ApiError(404, 'Audit log entry not found.');
  }

  if (actor.role === ROLES.EMPLOYEE) {
    const logActorId =
      (log.actorId as unknown as { _id?: unknown })?._id ?? log.actorId;
    if (String(logActorId) !== String(actor._id)) {
      throw new ApiError(403, 'You can only view your own activity history.');
    }
  }

  return formatAuditLogForActor(log, String(actor._id));
}

export async function markHistoryAsRead(id: string, actor: IUser) {
  const filter: Record<string, unknown> = { _id: id };
  if (actor.role === ROLES.EMPLOYEE) {
    filter.actorId = actor._id;
  }

  const updated = await AuditLog.findOneAndUpdate(
    filter,
    { $addToSet: { readBy: actor._id } },
    { new: true },
  ).populate('actorId', ACTOR_POPULATE_FIELDS);

  if (!updated) {
    throw new ApiError(404, 'Audit log entry not found.');
  }

  return formatAuditLogForActor(updated, String(actor._id));
}

export async function markAllHistoryAsRead(actor: IUser) {
  const filter: Record<string, unknown> = {
    readBy: { $ne: actor._id },
  };
  if (actor.role === ROLES.EMPLOYEE) {
    filter.actorId = actor._id;
  }

  const result = await AuditLog.updateMany(filter, {
    $addToSet: { readBy: actor._id },
  });

  return {
    modifiedCount: result.modifiedCount,
  };
}
