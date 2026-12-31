import { SortOrder } from 'mongoose';
import { env } from '../../config/env';
import { ALLOCATION_STATUS, ASSET_STATUS, AUDIT_ENTITY_TYPE } from '../../constants/statuses';
import { Allocation } from '../../models/Allocation.model';
import { Asset, IAsset } from '../../models/Asset.model';
import { AuditLog } from '../../models/AuditLog.model';
import { Ticket } from '../../models/Ticket.model';
import { IUser } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { buildPaginationMeta } from '../../utils/ApiResponse';
import {
  BulkCreateAssetsInput,
  BulkUpdateAssetStatusInput,
  CreateAssetInput,
  ExportAssetsQuery,
  ListAssetsQuery,
  UpdateAssetInput,
} from './asset.validation';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateAssetTag(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `AST-${randomDigits}`;
}

function buildQrDeepLink(assetId: string): string {
  const primaryOrigin = env.CORS_ORIGIN.split(',')[0]?.trim().replace(/\/+$/, '') || 'http://localhost:5173';
  return `${primaryOrigin}/assets/${assetId}?scan=true`;
}

function getSortOrder(sortBy: ListAssetsQuery['sortBy']): Record<string, SortOrder> {
  switch (sortBy) {
    case 'name_asc':
      return { name: 1 };
    case 'name_desc':
      return { name: -1 };
    case 'asset_tag_asc':
      return { assetTag: 1 };
    case 'asset_tag_desc':
      return { assetTag: -1 };
    case 'purchase_date_desc':
      return { purchaseDate: -1 };
    case 'recently_added':
    default:
      return { createdAt: -1 };
  }
}

function buildAssetFilter(query: Omit<ListAssetsQuery, 'page' | 'limit'> & { ids?: string }): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.ids) {
    const idList = query.ids
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (idList.length > 0) {
      const objectIds = idList.filter((id) => /^[a-f\d]{24}$/i.test(id));
      const assetTags = idList
        .filter((id) => !/^[a-f\d]{24}$/i.test(id))
        .map((id) => id.toUpperCase());
      const orClauses: Record<string, unknown>[] = [];
      if (objectIds.length > 0) orClauses.push({ _id: { $in: objectIds } });
      if (assetTags.length > 0) orClauses.push({ assetTag: { $in: assetTags } });
      if (orClauses.length > 0) {
        filter.$or = orClauses;
        return filter;
      }
    }
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { name: regex },
      { assetTag: regex },
      { serialNumber: regex },
      { model: regex },
      { brand: regex },
      { location: regex },
    ];
  }

  if (query.status && query.status.toLowerCase() !== 'all') {
    filter.status = query.status.toUpperCase();
  }

  if (query.category && query.category.toLowerCase() !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(query.category)}$`, 'i');
  }

  if (query.location && query.location.toLowerCase() !== 'all') {
    filter.location = new RegExp(`^${escapeRegex(query.location)}$`, 'i');
  }

  if (query.minCost !== undefined || query.maxCost !== undefined) {
    const costFilter: Record<string, number> = {};
    if (query.minCost !== undefined) costFilter.$gte = query.minCost;
    if (query.maxCost !== undefined) costFilter.$lte = query.maxCost;
    filter.purchaseCost = costFilter;
  }

  if (query.warrantyFilter && query.warrantyFilter !== 'all') {
    const now = new Date();
    if (query.warrantyFilter === 'expired') {
      filter.warrantyExpiry = { $ne: null, $lt: now };
    } else if (query.warrantyFilter === 'active') {
      filter.warrantyExpiry = { $gte: now };
    } else if (query.warrantyFilter === 'expiring_soon') {
      const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      filter.warrantyExpiry = { $gte: now, $lte: thirtyDaysLater };
    }
  }

  return filter;
}

async function attachActiveAllocations(assets: Array<{ toJSON(): unknown }>) {
  const serializedAssets = assets.map((asset) => asset.toJSON() as unknown as Record<string, unknown>);
  const allocatedIds = serializedAssets
    .filter((asset) => asset.status === ASSET_STATUS.ALLOCATED && asset.id)
    .map((asset) => String(asset.id));

  const activeAllocationMap = new Map<string, Record<string, unknown>>();
  if (allocatedIds.length > 0) {
    const activeAllocations = await Allocation.find({
      assetId: { $in: allocatedIds },
      status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
    })
      .populate('employeeId', 'employeeCode fullName email department designation avatar')
      .lean();

    for (const alloc of activeAllocations) {
      const emp = alloc.employeeId as unknown as Record<string, unknown> | null;
      if (emp && typeof emp === 'object') {
        activeAllocationMap.set(String(alloc.assetId), {
          id: String(alloc._id),
          employee: {
            id: String(emp._id || emp.id || ''),
            fullName: emp.fullName,
            employeeCode: emp.employeeCode,
            email: emp.email,
            avatar: emp.avatar,
            department: emp.department,
            designation: emp.designation,
          },
          assignedAt: alloc.checkedInAt,
          expectedReturnDate: alloc.expectedReturnDate ?? null,
          status: alloc.status,
        });
      }
    }
  }

  return serializedAssets.map((asset) => ({
    ...asset,
    activeAllocation: activeAllocationMap.get(String(asset.id)) ?? null,
  }));
}

export async function listAvailableAssets(query: ListAssetsQuery) {
  const filter = buildAssetFilter({ ...query, status: ASSET_STATUS.AVAILABLE });
  const skip = (query.page - 1) * query.limit;
  const sort = getSortOrder(query.sortBy);

  const [assets, totalItems] = await Promise.all([
    Asset.find(filter).sort(sort).skip(skip).limit(query.limit),
    Asset.countDocuments(filter),
  ]);

  const pagination = buildPaginationMeta(query.page, query.limit, totalItems);

  return {
    assets: assets.map((asset) => asset.toJSON()),
    pagination,
  };
}

export async function listAssets(query: ListAssetsQuery) {
  const filter = buildAssetFilter(query);
  const skip = (query.page - 1) * query.limit;
  const sort = getSortOrder(query.sortBy);

  const [assets, totalItems] = await Promise.all([
    Asset.find(filter).sort(sort).skip(skip).limit(query.limit),
    Asset.countDocuments(filter),
  ]);

  const pagination = buildPaginationMeta(query.page, query.limit, totalItems);
  const enrichedAssets = await attachActiveAllocations(assets);

  return {
    assets: enrichedAssets,
    pagination,
  };
}

export async function exportAssets(query: ExportAssetsQuery, actor: IUser) {
  const filter = buildAssetFilter(query);
  const sort = getSortOrder(query.sortBy);

  const assets = await Asset.find(filter).sort(sort);
  const enrichedAssets = await attachActiveAllocations(assets);

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSETS_EXPORTED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: actor._id,
    summary: `Exported ${enrichedAssets.length} asset(s)`,
    metadata: {
      exportedCount: enrichedAssets.length,
      filters: query,
    },
  });

  return {
    assets: enrichedAssets,
    totalCount: enrichedAssets.length,
  };
}

export async function createAsset(input: CreateAssetInput, actor: IUser) {
  if (input.status === ASSET_STATUS.MAINTENANCE) {
    throw new ApiError(
      400,
      'Asset status cannot be set to MAINTENANCE directly. Create a maintenance ticket instead.',
    );
  }

  if (input.status === ASSET_STATUS.ALLOCATED) {
    throw new ApiError(
      400,
      'Asset status cannot be set to ALLOCATED directly. Use the allocation check-in endpoint instead.',
    );
  }

  const existingSerial = await Asset.findOne({ serialNumber: input.serialNumber });
  if (existingSerial) {
    throw new ApiError(409, 'An asset with this serial number already exists.');
  }

  let assetTag = input.assetTag;
  if (assetTag) {
    const existingTag = await Asset.findOne({ assetTag });
    if (existingTag) {
      throw new ApiError(409, 'An asset with this asset tag already exists.');
    }
  } else {
    assetTag = generateAssetTag();
    while (await Asset.exists({ assetTag })) {
      assetTag = generateAssetTag();
    }
  }

  const asset = new Asset({
    assetTag,
    name: input.name,
    category: input.category,
    brand: input.brand,
    model: input.model,
    serialNumber: input.serialNumber,
    purchaseDate: input.purchaseDate,
    purchaseCost: input.purchaseCost,
    warrantyExpiry: input.warrantyExpiry ?? null,
    status: input.status,
    condition: input.condition,
    location: input.location,
    image: input.image,
    specifications: input.specifications,
    notes: input.notes,
  });

  asset.qrUrl = buildQrDeepLink(String(asset._id));
  await asset.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSET_CREATED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: asset._id,
    summary: `Created asset ${asset.name} (${asset.assetTag})`,
    metadata: {
      assetTag: asset.assetTag,
      serialNumber: asset.serialNumber,
      category: asset.category,
      status: asset.status,
    },
  });

  return asset.toJSON();
}

export async function bulkCreateAssets(input: BulkCreateAssetsInput, actor: IUser) {
  const created: Array<Record<string, unknown>> = [];
  const skipped: Array<{ assetTag?: string; serialNumber: string; reason: string }> = [];

  for (const item of input.assets) {
    if (item.status === ASSET_STATUS.MAINTENANCE) {
      skipped.push({
        assetTag: item.assetTag,
        serialNumber: item.serialNumber,
        reason: 'Asset status cannot be set to MAINTENANCE directly.',
      });
      continue;
    }

    if (item.status === ASSET_STATUS.ALLOCATED) {
      skipped.push({
        assetTag: item.assetTag,
        serialNumber: item.serialNumber,
        reason: 'Asset status cannot be set to ALLOCATED directly.',
      });
      continue;
    }

    const requestedTag = item.assetTag?.trim().toUpperCase();
    const duplicate = await Asset.findOne({
      $or: [
        { serialNumber: item.serialNumber },
        ...(requestedTag ? [{ assetTag: requestedTag }] : []),
      ],
    });

    if (duplicate) {
      skipped.push({
        assetTag: requestedTag,
        serialNumber: item.serialNumber,
        reason:
          duplicate.serialNumber === item.serialNumber
            ? `Serial number ${item.serialNumber} already exists`
            : `Asset ID ${requestedTag} already exists`,
      });
      continue;
    }

    let assetTag = requestedTag;
    if (!assetTag) {
      assetTag = generateAssetTag();
      while (await Asset.exists({ assetTag })) {
        assetTag = generateAssetTag();
      }
    }

    const asset = new Asset({
      assetTag,
      name: item.name,
      category: item.category,
      brand: item.brand,
      model: item.model,
      serialNumber: item.serialNumber,
      purchaseDate: item.purchaseDate,
      purchaseCost: item.purchaseCost,
      warrantyExpiry: item.warrantyExpiry ?? null,
      status: item.status,
      condition: item.condition,
      location: item.location,
      image: item.image,
      specifications: item.specifications,
      notes: item.notes,
    });

    asset.qrUrl = buildQrDeepLink(String(asset._id));
    await asset.save();
    created.push(asset.toJSON() as unknown as Record<string, unknown>);
  }

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSETS_BULK_IMPORTED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: actor._id,
    summary: `Bulk imported ${created.length} asset(s), skipped ${skipped.length}`,
    metadata: {
      createdCount: created.length,
      skippedCount: skipped.length,
    },
  });

  return {
    createdCount: created.length,
    skippedCount: skipped.length,
    created,
    skipped,
  };
}

export async function getAssetById(id: string) {
  const asset = await Asset.findById(id);
  if (!asset) {
    throw new ApiError(404, 'Asset not found.');
  }

  let activeAllocation: Record<string, unknown> | null = null;
  if (asset.status === ASSET_STATUS.ALLOCATED) {
    const alloc = await Allocation.findOne({
      assetId: asset._id,
      status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
    })
      .populate('employeeId', 'employeeCode fullName email department designation avatar')
      .lean();

    if (alloc) {
      const emp = alloc.employeeId as unknown as Record<string, unknown> | null;
      if (emp && typeof emp === 'object') {
        activeAllocation = {
          id: String(alloc._id),
          employee: {
            id: String(emp._id || emp.id || ''),
            fullName: emp.fullName,
            employeeCode: emp.employeeCode,
            email: emp.email,
            avatar: emp.avatar,
            department: emp.department,
            designation: emp.designation,
          },
          assignedAt: alloc.checkedInAt,
          expectedReturnDate: alloc.expectedReturnDate ?? null,
          status: alloc.status,
        };
      }
    }
  }

  const maintenanceTickets = await Ticket.find({ assetId: asset._id })
    .populate('reportedBy', 'employeeCode fullName email')
    .sort({ createdAt: -1 })
    .limit(20);

  return {
    ...asset.toJSON(),
    activeAllocation,
    maintenanceHistory: maintenanceTickets.map((ticket) => ticket.toJSON()),
  };
}

export async function updateAsset(id: string, input: UpdateAssetInput, actor: IUser) {
  const asset = await Asset.findById(id);
  if (!asset) {
    throw new ApiError(404, 'Asset not found.');
  }

  if (input.status === ASSET_STATUS.MAINTENANCE) {
    throw new ApiError(
      400,
      'Asset status cannot be manually changed to MAINTENANCE. Create a maintenance ticket instead.',
    );
  }

  if (asset.status === ASSET_STATUS.MAINTENANCE && input.status) {
    throw new ApiError(
      400,
      'Cannot manually change status of an asset in MAINTENANCE. Resolve its open maintenance ticket instead.',
    );
  }

  if (input.status === ASSET_STATUS.ALLOCATED && asset.status !== ASSET_STATUS.ALLOCATED) {
    throw new ApiError(
      400,
      'Asset status cannot be manually changed to ALLOCATED. Use the allocation check-in endpoint instead.',
    );
  }

  if (
    asset.status === ASSET_STATUS.ALLOCATED &&
    input.status &&
    input.status !== ASSET_STATUS.ALLOCATED
  ) {
    throw new ApiError(
      400,
      'Cannot manually change status of an ALLOCATED asset. Check out / deallocate the asset first.',
    );
  }

  if (input.assetTag && input.assetTag !== asset.assetTag) {
    const existingTag = await Asset.findOne({ assetTag: input.assetTag, _id: { $ne: asset._id } });
    if (existingTag) {
      throw new ApiError(409, 'An asset with this asset tag already exists.');
    }
    asset.assetTag = input.assetTag;
  }

  if (input.serialNumber && input.serialNumber !== asset.serialNumber) {
    const existingSerial = await Asset.findOne({
      serialNumber: input.serialNumber,
      _id: { $ne: asset._id },
    });
    if (existingSerial) {
      throw new ApiError(409, 'An asset with this serial number already exists.');
    }
    asset.serialNumber = input.serialNumber;
  }

  const updatableFields: Array<keyof Omit<UpdateAssetInput, 'assetTag' | 'serialNumber'>> = [
    'name',
    'category',
    'brand',
    'model',
    'purchaseDate',
    'purchaseCost',
    'warrantyExpiry',
    'status',
    'condition',
    'location',
    'image',
    'specifications',
    'notes',
  ];

  const changedFields: Record<string, unknown> = {};
  for (const field of updatableFields) {
    if (input[field] !== undefined) {
      (asset as unknown as Record<string, unknown>)[field] = input[field];
      changedFields[field] = input[field];
    }
  }

  if (!asset.qrUrl) {
    asset.qrUrl = buildQrDeepLink(String(asset._id));
  }

  await asset.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSET_UPDATED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: asset._id,
    summary: `Updated asset ${asset.name} (${asset.assetTag})`,
    metadata: {
      assetTag: asset.assetTag,
      updatedFields: Object.keys(input),
      changes: changedFields,
    },
  });

  return asset.toJSON();
}

export async function bulkUpdateAssetStatus(input: BulkUpdateAssetStatusInput, actor: IUser) {
  const maintenanceAssets = await Asset.find({
    _id: { $in: input.assetIds },
    status: ASSET_STATUS.MAINTENANCE,
  }).select('assetTag');

  if (maintenanceAssets.length > 0) {
    const tags = maintenanceAssets.map((a: IAsset) => a.assetTag).join(', ');
    throw new ApiError(
      400,
      `Cannot bulk update status for assets currently in MAINTENANCE (${tags}). Resolve their maintenance tickets first.`,
    );
  }

  const result = await Asset.updateMany(
    { _id: { $in: input.assetIds } },
    { $set: { status: input.status } },
  );

  if (result.matchedCount === 0) {
    throw new ApiError(404, 'No matching assets found for the provided IDs.');
  }

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSET_BULK_STATUS_UPDATED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: actor._id,
    summary: `Bulk updated ${result.modifiedCount} asset(s) to status ${input.status}`,
    metadata: {
      assetIds: input.assetIds,
      targetStatus: input.status,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    },
  });

  return {
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
    status: input.status,
  };
}

export async function deleteAsset(id: string, actor: IUser) {
  const asset = await Asset.findById(id);
  if (!asset) {
    throw new ApiError(404, 'Asset not found.');
  }

  if (asset.status === ASSET_STATUS.ALLOCATED || asset.status === ASSET_STATUS.MAINTENANCE) {
    throw new ApiError(400, `Cannot delete asset while its status is ${asset.status}.`);
  }

  const deletedSummary = {
    id: String(asset._id),
    assetTag: asset.assetTag,
    name: asset.name,
  };

  await asset.deleteOne();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'ASSET_DELETED',
    entityType: AUDIT_ENTITY_TYPE.ASSET,
    entityId: asset._id,
    summary: `Deleted asset ${asset.name} (${asset.assetTag})`,
    metadata: deletedSummary,
  });

  return deletedSummary;
}
