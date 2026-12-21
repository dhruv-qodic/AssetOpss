import mongoose, { ClientSession } from 'mongoose';
import { ROLES } from '../../constants/roles';
import {
  ALLOCATION_STATUS,
  ASSET_STATUS,
  AUDIT_ENTITY_TYPE,
  TICKET_STATUS,
  TicketStatus,
} from '../../constants/statuses';
import { Allocation } from '../../models/Allocation.model';
import { Asset } from '../../models/Asset.model';
import { AuditLog } from '../../models/AuditLog.model';
import { Ticket } from '../../models/Ticket.model';
import { IUser } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { buildPaginationMeta } from '../../utils/ApiResponse';
import {
  CreateTicketInput,
  ListTicketsQuery,
  UpdateTicketInput,
} from './maintenance.validation';

const ASSET_POPULATE_FIELDS = 'assetTag name category brand model serialNumber status location image';
const REPORTER_POPULATE_FIELDS = 'employeeCode fullName email department role';

const ACTIVE_TICKET_STATUSES: TicketStatus[] = [
  TICKET_STATUS.OPEN,
  TICKET_STATUS.IN_PROGRESS,
];

const TERMINAL_TICKET_STATUSES: TicketStatus[] = [
  TICKET_STATUS.COMPLETED,
  TICKET_STATUS.CANCELLED,
  TICKET_STATUS.RESOLVED,
  TICKET_STATUS.CLOSED,
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateTicketCode(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `TKT-${year}-${randomDigits}`;
}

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

async function resolveRestoredAssetStatus(
  assetId: mongoose.Types.ObjectId,
  previousAssetStatus: string | undefined,
  session: ClientSession | null,
) {
  const allocQuery = Allocation.findOne({
    assetId,
    status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
  });
  if (session) allocQuery.session(session);
  const activeAllocation = await allocQuery;

  if (activeAllocation) {
    return ASSET_STATUS.ALLOCATED;
  }
  if (previousAssetStatus === ASSET_STATUS.ALLOCATED) {
    return ASSET_STATUS.ALLOCATED;
  }
  return ASSET_STATUS.AVAILABLE;
}

export async function listTickets(query: ListTicketsQuery, actor: IUser) {
  const filter: Record<string, unknown> = {};

  if (actor.role === ROLES.EMPLOYEE) {
    filter.reportedBy = actor._id;
  }

  if (query.status && query.status.toLowerCase() !== 'all') {
    filter.status = query.status.toUpperCase();
  }

  if (query.priority && query.priority.toLowerCase() !== 'all') {
    filter.priority = query.priority.toUpperCase();
  }

  if (query.assetId) {
    filter.assetId = query.assetId;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const matchingAssets = await Asset.find({
      $or: [{ name: regex }, { assetTag: regex }, { serialNumber: regex }],
    }).select('_id');

    filter.$or = [
      { ticketCode: regex },
      { issueTitle: regex },
      { description: regex },
      { assignedTech: regex },
      { assetId: { $in: matchingAssets.map((a) => a._id) } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [tickets, totalItems] = await Promise.all([
    Ticket.find(filter)
      .populate('assetId', ASSET_POPULATE_FIELDS)
      .populate('reportedBy', REPORTER_POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Ticket.countDocuments(filter),
  ]);

  return {
    tickets: tickets.map((ticket) => ticket.toJSON()),
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function getTicketById(id: string, actor: IUser) {
  const ticket = await Ticket.findById(id)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('reportedBy', REPORTER_POPULATE_FIELDS);

  if (!ticket) {
    throw new ApiError(404, 'Maintenance ticket not found.');
  }

  if (
    actor.role === ROLES.EMPLOYEE &&
    String((ticket.reportedBy as unknown as { _id?: unknown })?._id ?? ticket.reportedBy) !==
      String(actor._id)
  ) {
    throw new ApiError(403, 'You can only view maintenance tickets you reported.');
  }

  return ticket.toJSON();
}

export async function createTicket(input: CreateTicketInput, actor: IUser) {
  const createdId = await runInTransaction(async (session) => {
    const assetQuery = Asset.findById(input.assetId);
    if (session) assetQuery.session(session);
    const asset = await assetQuery;

    if (!asset) {
      throw new ApiError(404, 'Asset not found.');
    }

    if (asset.status === ASSET_STATUS.RETIRED) {
      throw new ApiError(400, `Cannot create maintenance ticket for RETIRED asset ${asset.assetTag}.`);
    }

    const existingActiveQuery = Ticket.findOne({
      assetId: asset._id,
      status: { $in: ACTIVE_TICKET_STATUSES },
    });
    if (session) existingActiveQuery.session(session);
    const existingActive = await existingActiveQuery;

    if (existingActive) {
      throw new ApiError(
        409,
        `An active maintenance ticket (${existingActive.ticketCode}) already exists for asset ${asset.assetTag}.`,
      );
    }

    let ticketCode = generateTicketCode();
    while (await Ticket.exists({ ticketCode })) {
      ticketCode = generateTicketCode();
    }

    let previousAssetStatus = asset.status;
    if (previousAssetStatus === ASSET_STATUS.MAINTENANCE) {
      previousAssetStatus = await resolveRestoredAssetStatus(asset._id, undefined, session);
    }

    const [created] = await Ticket.create(
      [
        {
          ticketCode,
          assetId: asset._id,
          reportedBy: actor._id,
          assignedTech: input.assignedTech ?? '',
          issueTitle: input.issueTitle,
          description: input.description ?? '',
          priority: input.priority,
          status: TICKET_STATUS.OPEN,
          dueDate: input.dueDate ?? null,
          repairCost: input.repairCost ?? 0,
          previousAssetStatus,
          linkedRequestId: input.linkedRequestId ?? null,
          resolvedAt: null,
        },
      ],
      session ? { session } : undefined,
    );

    asset.status = ASSET_STATUS.MAINTENANCE;
    await asset.save(session ? { session } : undefined);

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: 'MAINTENANCE_TICKET_CREATED',
          entityType: AUDIT_ENTITY_TYPE.TICKET,
          entityId: created._id,
          summary: `Created maintenance ticket ${ticketCode} for ${asset.name} (${asset.assetTag})`,
          metadata: {
            ticketId: String(created._id),
            ticketCode,
            assetId: String(asset._id),
            assetTag: asset.assetTag,
            previousAssetStatus,
            priority: input.priority,
          },
        },
      ],
      session ? { session } : undefined,
    );

    return String(created._id);
  });

  const populated = await Ticket.findById(createdId)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('reportedBy', REPORTER_POPULATE_FIELDS);

  return populated ? populated.toJSON() : { id: createdId };
}

export async function updateTicket(id: string, input: UpdateTicketInput, actor: IUser) {
  const updatedId = await runInTransaction(async (session) => {
    const ticketQuery = Ticket.findById(id);
    if (session) ticketQuery.session(session);
    const ticket = await ticketQuery;

    if (!ticket) {
      throw new ApiError(404, 'Maintenance ticket not found.');
    }

    const previousStatus = ticket.status;

    if (input.issueTitle !== undefined) ticket.issueTitle = input.issueTitle;
    if (input.description !== undefined) ticket.description = input.description;
    if (input.priority !== undefined) ticket.priority = input.priority;
    if (input.assignedTech !== undefined) ticket.assignedTech = input.assignedTech;
    if (input.dueDate !== undefined) ticket.dueDate = input.dueDate;
    if (input.repairCost !== undefined) ticket.repairCost = input.repairCost;
    if (input.status !== undefined) ticket.status = input.status;

    const nextStatus = ticket.status;
    const isNowTerminal = TERMINAL_TICKET_STATUSES.includes(nextStatus);
    const wasTerminal = TERMINAL_TICKET_STATUSES.includes(previousStatus);

    if (input.status !== undefined && nextStatus !== previousStatus) {
      const assetQuery = Asset.findById(ticket.assetId);
      if (session) assetQuery.session(session);
      const asset = await assetQuery;

      if (isNowTerminal) {
        ticket.resolvedAt = new Date();

        if (asset && asset.status === ASSET_STATUS.MAINTENANCE) {
          const otherActiveQuery = Ticket.findOne({
            _id: { $ne: ticket._id },
            assetId: ticket.assetId,
            status: { $in: ACTIVE_TICKET_STATUSES },
          });
          if (session) otherActiveQuery.session(session);
          const otherActive = await otherActiveQuery;

          if (!otherActive) {
            asset.status = await resolveRestoredAssetStatus(
              ticket.assetId,
              ticket.previousAssetStatus,
              session,
            );
            await asset.save(session ? { session } : undefined);
          }
        }
      } else if (wasTerminal && ACTIVE_TICKET_STATUSES.includes(nextStatus)) {
        ticket.resolvedAt = null;
        if (asset && asset.status !== ASSET_STATUS.MAINTENANCE) {
          ticket.previousAssetStatus = asset.status;
          asset.status = ASSET_STATUS.MAINTENANCE;
          await asset.save(session ? { session } : undefined);
        }
      }
    }

    await ticket.save(session ? { session } : undefined);

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: 'MAINTENANCE_TICKET_UPDATED',
          entityType: AUDIT_ENTITY_TYPE.TICKET,
          entityId: ticket._id,
          summary: `Updated maintenance ticket ${ticket.ticketCode} (status: ${ticket.status})`,
          metadata: {
            ticketId: String(ticket._id),
            ticketCode: ticket.ticketCode,
            previousStatus,
            newStatus: ticket.status,
            updatedFields: Object.keys(input),
          },
        },
      ],
      session ? { session } : undefined,
    );

    return String(ticket._id);
  });

  const populated = await Ticket.findById(updatedId)
    .populate('assetId', ASSET_POPULATE_FIELDS)
    .populate('reportedBy', REPORTER_POPULATE_FIELDS);

  return populated ? populated.toJSON() : { id: updatedId };
}

export async function deleteTicket(id: string, actor: IUser) {
  return runInTransaction(async (session) => {
    const ticketQuery = Ticket.findById(id);
    if (session) ticketQuery.session(session);
    const ticket = await ticketQuery;

    if (!ticket) {
      throw new ApiError(404, 'Maintenance ticket not found.');
    }

    const wasActive = ACTIVE_TICKET_STATUSES.includes(ticket.status);

    if (wasActive) {
      const otherActiveQuery = Ticket.findOne({
        _id: { $ne: ticket._id },
        assetId: ticket.assetId,
        status: { $in: ACTIVE_TICKET_STATUSES },
      });
      if (session) otherActiveQuery.session(session);
      const otherActive = await otherActiveQuery;

      if (!otherActive) {
        const assetQuery = Asset.findById(ticket.assetId);
        if (session) assetQuery.session(session);
        const asset = await assetQuery;

        if (asset && asset.status === ASSET_STATUS.MAINTENANCE) {
          asset.status = await resolveRestoredAssetStatus(
            ticket.assetId,
            ticket.previousAssetStatus,
            session,
          );
          await asset.save(session ? { session } : undefined);
        }
      }
    }

    const deletedSummary = {
      id: String(ticket._id),
      ticketCode: ticket.ticketCode,
      assetId: String(ticket.assetId),
    };

    await ticket.deleteOne(session ? { session } : undefined);

    await AuditLog.create(
      [
        {
          actorId: actor._id,
          actorRole: actor.role,
          actionType: 'MAINTENANCE_TICKET_DELETED',
          entityType: AUDIT_ENTITY_TYPE.TICKET,
          entityId: ticket._id,
          summary: `Deleted maintenance ticket ${ticket.ticketCode}`,
          metadata: deletedSummary,
        },
      ],
      session ? { session } : undefined,
    );

    return deletedSummary;
  });
}
