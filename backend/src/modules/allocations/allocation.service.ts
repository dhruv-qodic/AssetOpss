import mongoose, { ClientSession } from 'mongoose';
import { ROLES } from '../../constants/roles';
import {
  ALLOCATION_STATUS,
  ASSET_STATUS,
  AUDIT_ENTITY_TYPE,
  EMPLOYEE_STATUS,
} from '../../constants/statuses';
import { Allocation } from '../../models/Allocation.model';
import { Asset } from '../../models/Asset.model';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, User } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { buildPaginationMeta } from '../../utils/ApiResponse';
import {
  BulkCheckOutInput,
  CheckInAllocationInput,
  CheckOutAllocationInput,
  ListAllocationsQuery,
  MyAllocationsQuery,
} from './allocation.validation';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ASSET_POPULATE_FIELDS = 'assetTag name category brand model serialNumber status location image';
const EMPLOYEE_POPULATE_FIELDS = 'employeeCode fullName email department designation avatar status role';
const ASSIGNER_POPULATE_FIELDS = 'employeeCode fullName email role';

/**
 * Executes a callback inside a Mongoose transaction when connected to a replica set,
 * falling back gracefully in unit tests or standalone MongoDB environments.
 */
async function runInTransaction<T>(work: (session: ClientSession | null) => Promise<T>): Promise<T> {
  if (mongoose.connection.readyState !== 1) {
    return work(null);
  }

  let session: ClientSession | null = null;
  try {
    session = await mongoose.startSession();
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isStandaloneError =
      message.includes('Transaction numbers are only allowed on a replica set') ||
      message.includes('does not support transactions');
    if (isStandaloneError) {
      return work(null);
    }
    throw err;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

export async function listAllocations(query: ListAllocationsQuery) {
  const filter: Record<string, unknown> = {};

  if (query.status && query.status.toLowerCase() !== 'all') {
    filter.status = query.status.toUpperCase();
  }

  if (query.employeeId) {
    filter.employeeId = query.employeeId;
  }

  if (query.assetId) {
    filter.assetId = query.assetId;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const [matchingAssets, matchingUsers] = await Promise.all([
      Asset.find({
        $or: [{ name: regex }, { assetTag: regex }, { serialNumber: regex }],
      }).select('_id'),
      User.find({
        $or: [{ fullName: regex }, { employeeCode: regex }, { email: regex }],
      }).select('_id'),
    ]);

    filter.$or = [
      { assetId: { $in: matchingAssets.map((a) => a._id) } },
      { employeeId: { $in: matchingUsers.map((u) => u._id) } },
      { notes: regex },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [allocations, totalItems] = await Promise.all([
    Allocation.find(filter)
      .populate('assetId', ASSET_POPULATE_FIELDS)
      .populate('employeeId', EMPLOYEE_POPULATE_FIELDS)
      .populate('assignedBy', ASSIGNER_POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Allocation.countDocuments(filter),
  ]);

  return {
    allocations: allocations.map((alloc) => alloc.toJSON()),
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function getMyAllocations(userId: string, query: MyAllocationsQuery) {
  const filter: Record<string, unknown> = {
    employeeId: userId,
  };

  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;

  const [allocations, totalItems] = await Promise.all([
    Allocation.find(filter)
      .populate('assetId', ASSET_POPULATE_FIELDS)
      .populate('assignedBy', ASSIGNER_POPULATE_FIELDS)
      .sort({ checkedInAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Allocation.countDocuments(filter),
  ]);

  return {
    allocations: allocations.map((alloc) => alloc.toJSON()),
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function checkInAllocation(input: CheckInAllocationInput, actor: IUser) {
  const allocationId = await runInTransaction(async (session) => {
    const assetQuery = Asset.findById(input.assetId);
    if (session) assetQuery.session(session);
    const asset = await assetQuery;

    if (!asset) {
      throw new ApiError(404, 'Asset not found.');
    }

    if (
      asset.status !== ASSET_STATUS.AVAILABLE &&
      asset.status !== ASSET_STATUS.ALLOCATED
    ) {
      throw new ApiError(
        400,
        `Asset ${asset.assetTag} is currently ${asset.status} and cannot be allocated.`,
      );
    }

    const empQuery = User.findById(input.employeeId);
    if (session) empQuery.session(session);
    const employee = await empQuery;

    if (!employee) {
      throw new ApiError(404, 'Employee not found.');
    }

    if (!employee.isActive || employee.status !== EMPLOYEE_STATUS.ACTIVE) {
      throw new ApiError(
        400,
        `Cannot allocate asset to employee ${employee.fullName} because their account is ${employee.status}.`,
      );
    }

    const existingQuery = Allocation.findOne({
      assetId: asset._id,
      status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
    });
    if (session) existingQuery.session(session);
    const existingActive = await existingQuery;

    const now = new Date();
    let previousEmployeeId: string | null = null;

    if (existingActive) {
      if (String(existingActive.employeeId) === String(employee._id)) {
        throw new ApiError(
          400,
          `Asset ${asset.assetTag} is already allocated to ${employee.fullName}.`,
        );
      }

      previousEmployeeId = String(existingActive.employeeId);
      existingActive.status = ALLOCATION_STATUS.COMPLETED;
      existingActive.checkedOutAt = now;
      await existingActive.save(session ? { session } : undefined);
    }

    const isReallocation = Boolean(previousEmployeeId) || asset.status === ASSET_STATUS.ALLOCATED;

    const [created] = await Allocation.create(
      [
        {
          assetId: asset._id,
          employeeId: employee._id,
          assignedBy: actor._id,
          checkedInAt: now,
          expectedReturnDate: input.expectedReturnDate ?? null,
          checkedOutAt: null,
          status: ALLOCATION_STATUS.ACTIVE,
          notes: input.notes ?? '',
        },
      ],
      session ? { session } : undefined,
    );

    if (asset.status !== ASSET_STATUS.ALLOCATED) {
      asset.status = ASSET_STATUS.ALLOCATED;
      await asset.save(session ? { session } : undefined);
    }

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: isReallocation ? 'ASSET_REALLOCATED' : 'ASSET_ALLOCATED',
          entityType: AUDIT_ENTITY_TYPE.ALLOCATION,
          entityId: created._id,
          summary: isReallocation
            ? `Reallocated ${asset.name} (${asset.assetTag}) to ${employee.fullName} (${employee.employeeCode})`
            : `Allocated ${asset.name} (${asset.assetTag}) to ${employee.fullName} (${employee.employeeCode})`,
          metadata: {
            allocationId: String(created._id),
            assetId: String(asset._id),
            assetTag: asset.assetTag,
            assetName: asset.name,
            employeeId: String(employee._id),
            employeeCode: employee.employeeCode,
            employeeName: employee.fullName,
            previousEmployeeId,
            checkedInAt: now.toISOString(),
            expectedReturnDate: input.expectedReturnDate ?? null,
          },
        },
      ],
      session ? { session } : undefined,
    );

    return String(created._id);
  });

  const populated = await Allocation.findById(allocationId)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('employeeId', EMPLOYEE_POPULATE_FIELDS)
    .populate('assignedBy', ASSIGNER_POPULATE_FIELDS);

  return populated ? populated.toJSON() : { id: allocationId };
}

export async function checkOutAllocationById(
  allocationId: string,
  input: CheckOutAllocationInput,
  actor: IUser,
) {
  const updatedId = await runInTransaction(async (session) => {
    const allocQuery = Allocation.findById(allocationId);
    if (session) allocQuery.session(session);
    const allocation = await allocQuery;

    if (!allocation) {
      throw new ApiError(404, 'Allocation record not found.');
    }

    if (actor.role === ROLES.EMPLOYEE && String(allocation.employeeId) !== String(actor._id)) {
      throw new ApiError(403, 'You can only check out your own assigned assets.');
    }

    if (allocation.status === ALLOCATION_STATUS.COMPLETED) {
      throw new ApiError(400, 'This allocation has already been checked out.');
    }

    const assetQuery = Asset.findById(allocation.assetId);
    if (session) assetQuery.session(session);
    const asset = await assetQuery;

    if (!asset) {
      throw new ApiError(404, 'Associated asset not found.');
    }

    const now = new Date();
    allocation.status = ALLOCATION_STATUS.COMPLETED;
    allocation.checkedOutAt = now;
    if (input.notes !== undefined) {
      allocation.notes = input.notes;
    }
    await allocation.save(session ? { session } : undefined);

    if (asset.status === ASSET_STATUS.ALLOCATED) {
      asset.status = ASSET_STATUS.AVAILABLE;
      await asset.save(session ? { session } : undefined);
    }

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: 'ASSET_DEALLOCATED',
          entityType: AUDIT_ENTITY_TYPE.ALLOCATION,
          entityId: allocation._id,
          summary: `Checked out / deallocated ${asset.name} (${asset.assetTag})`,
          metadata: {
            allocationId: String(allocation._id),
            assetId: String(asset._id),
            assetTag: asset.assetTag,
            assetName: asset.name,
            employeeId: String(allocation.employeeId),
            checkedOutAt: now.toISOString(),
            restoredAssetStatus: asset.status,
          },
        },
      ],
      session ? { session } : undefined,
    );

    return String(allocation._id);
  });

  const populated = await Allocation.findById(updatedId)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('employeeId', EMPLOYEE_POPULATE_FIELDS)
    .populate('assignedBy', ASSIGNER_POPULATE_FIELDS);

  return populated ? populated.toJSON() : { id: updatedId };
}

export async function checkOutAllocationByAssetId(
  assetId: string,
  input: CheckOutAllocationInput,
  actor: IUser,
) {
  const activeAllocation = await Allocation.findOne({
    assetId,
    status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
  });

  if (activeAllocation) {
    return checkOutAllocationById(String(activeAllocation._id), input, actor);
  }

  // Fallback for legacy/seeded assets marked ALLOCATED without an Allocation document
  const asset = await Asset.findById(assetId);
  if (!asset) {
    throw new ApiError(404, 'Asset not found.');
  }

  if (asset.status !== ASSET_STATUS.ALLOCATED) {
    throw new ApiError(400, `Asset ${asset.assetTag} does not have an active allocation.`);
  }

  asset.status = ASSET_STATUS.AVAILABLE;
  await asset.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSET_DEALLOCATED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: asset._id,
    summary: `Deallocated ${asset.name} (${asset.assetTag})`,
    metadata: {
      assetId: String(asset._id),
      assetTag: asset.assetTag,
      assetName: asset.name,
      restoredAssetStatus: ASSET_STATUS.AVAILABLE,
    },
  });

  return {
    assetId: asset.toJSON(),
    status: ALLOCATION_STATUS.COMPLETED,
    checkedOutAt: new Date().toISOString(),
  };
}

export async function bulkCheckOutByAssetIds(input: BulkCheckOutInput, actor: IUser) {
  const uniqueAssetIds = Array.from(new Set(input.assetIds));

  const result = await runInTransaction(async (session) => {
    const now = new Date();

    const allocUpdatePayload: Record<string, unknown> = {
      status: ALLOCATION_STATUS.COMPLETED,
      checkedOutAt: now,
    };
    if (input.notes !== undefined) {
      allocUpdatePayload.notes = input.notes;
    }

    const allocUpdate = await Allocation.updateMany(
      {
        assetId: { $in: uniqueAssetIds },
        status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
      },
      { $set: allocUpdatePayload },
      session ? { session } : undefined,
    );

    const assetUpdate = await Asset.updateMany(
      {
        _id: { $in: uniqueAssetIds },
        status: ASSET_STATUS.ALLOCATED,
      },
      { $set: { status: ASSET_STATUS.AVAILABLE } },
      session ? { session } : undefined,
    );

    if (allocUpdate.modifiedCount === 0 && assetUpdate.modifiedCount === 0) {
      throw new ApiError(404, 'No active allocations found for the provided asset IDs.');
    }

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: 'ASSET_BULK_DEALLOCATED',
          entityType: AUDIT_ENTITY_TYPE.ALLOCATION,
          entityId: actor._id,
          summary: `Bulk deallocated ${assetUpdate.modifiedCount || allocUpdate.modifiedCount} asset(s)`,
          metadata: {
            assetIds: uniqueAssetIds,
            allocationsCompleted: allocUpdate.modifiedCount,
            assetsRestored: assetUpdate.modifiedCount,
          },
        },
      ],
      session ? { session } : undefined,
    );

    return {
      deallocatedCount: Math.max(allocUpdate.modifiedCount, assetUpdate.modifiedCount),
      allocationsCompleted: allocUpdate.modifiedCount,
      assetsRestored: assetUpdate.modifiedCount,
      assetIds: uniqueAssetIds,
    };
  });

  return result;
}

export async function requestAllocationReturn(
  allocationId: string,
  input: CheckOutAllocationInput,
  actor: IUser,
) {
  const allocation = await Allocation.findById(allocationId);
  if (!allocation) {
    throw new ApiError(404, 'Allocation record not found.');
  }

  if (actor.role === ROLES.EMPLOYEE && String(allocation.employeeId) !== String(actor._id)) {
    throw new ApiError(403, 'You can only request a return for your own assigned assets.');
  }

  if (allocation.status !== ALLOCATION_STATUS.ACTIVE) {
    throw new ApiError(400, `Cannot request return when allocation status is ${allocation.status}.`);
  }

  allocation.status = ALLOCATION_STATUS.RETURN_REQUESTED;
  if (input.notes !== undefined) {
    allocation.notes = input.notes;
  }
  await allocation.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ALLOCATION_RETURN_REQUESTED',
    entityType: AUDIT_ENTITY_TYPE.ALLOCATION,
    entityId: allocation._id,
    summary: `Requested return for allocation ${String(allocation._id)}`,
    metadata: {
      allocationId: String(allocation._id),
      assetId: String(allocation.assetId),
      employeeId: String(allocation.employeeId),
    },
  });

  const populated = await Allocation.findById(allocation._id)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('employeeId', EMPLOYEE_POPULATE_FIELDS)
    .populate('assignedBy', ASSIGNER_POPULATE_FIELDS);

  return populated ? populated.toJSON() : allocation.toJSON();
}
