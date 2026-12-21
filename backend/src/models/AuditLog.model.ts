import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { AUDIT_ENTITY_TYPE, AuditEntityType } from '../constants/statuses';

export interface IAuditLog extends Document {
  logCode: string;
  actorId: Types.ObjectId;
  actorRole: string;
  actionType: string;
  entityType: AuditEntityType;
  entityId: Types.ObjectId;
  summary: string;
  metadata: Record<string, unknown>;
  readBy: Types.ObjectId[];
  createdAt: Date;
}

function generateLogCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `ACT-${randomDigits}`;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    logCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorRole: {
      type: String,
      required: true,
      trim: true,
    },
    actionType: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      enum: Object.values(AUDIT_ENTITY_TYPE),
      required: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    readBy: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  },
);

auditLogSchema.index({ actorId: 1, createdAt: -1 });

auditLogSchema.pre('save', function () {
  if (this.isNew && !this.logCode) {
    this.logCode = generateLogCode();
  }
});

auditLogSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    return obj;
  },
});

export const AuditLog: Model<IAuditLog> =
  (mongoose.models.AuditLog as Model<IAuditLog>) ||
  mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
