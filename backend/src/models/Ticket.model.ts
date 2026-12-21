import mongoose, { HydratedDocument, Model, Schema, Types } from 'mongoose';
import {
  ASSET_STATUS,
  AssetStatus,
  PRIORITY_LEVELS,
  PriorityLevel,
  TICKET_STATUS,
  TicketStatus,
} from '../constants/statuses';

export interface ITicket {
  ticketCode: string;
  assetId: Types.ObjectId;
  reportedBy: Types.ObjectId;
  assignedTech: string;
  issueTitle: string;
  description: string;
  priority: PriorityLevel;
  status: TicketStatus;
  dueDate?: Date | null;
  repairCost: number;
  previousAssetStatus: AssetStatus;
  linkedRequestId?: string | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type TicketDocument = HydratedDocument<ITicket>;

const ticketSchema = new Schema<ITicket>(
  {
    ticketCode: {
      type: String,
      required: [true, 'Ticket code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    assetId: {
      type: Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'Asset ID is required'],
    },
    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'ReportedBy user ID is required'],
    },
    assignedTech: {
      type: String,
      default: '',
      trim: true,
    },
    issueTitle: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    priority: {
      type: String,
      enum: Object.values(PRIORITY_LEVELS),
      default: PRIORITY_LEVELS.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(TICKET_STATUS),
      default: TICKET_STATUS.OPEN,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    repairCost: {
      type: Number,
      default: 0,
      min: [0, 'Repair cost cannot be negative'],
    },
    previousAssetStatus: {
      type: String,
      enum: Object.values(ASSET_STATUS),
      default: ASSET_STATUS.AVAILABLE,
    },
    linkedRequestId: {
      type: String,
      default: null,
      trim: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

ticketSchema.index({ assetId: 1, status: 1 });
ticketSchema.index({ status: 1, createdAt: -1 });
ticketSchema.index({ reportedBy: 1, createdAt: -1 });

// Normalize MongoDB _id to id for frontend compatibility
ticketSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    return obj;
  },
});

export const Ticket: Model<ITicket> =
  (mongoose.models.Ticket as Model<ITicket>) ||
  mongoose.model<ITicket>('Ticket', ticketSchema, 'maintenancetickets');
