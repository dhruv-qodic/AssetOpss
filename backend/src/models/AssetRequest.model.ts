import mongoose, { HydratedDocument, Model, Schema, Types } from 'mongoose';
import { REQUEST_STATUS, RequestStatus } from '../constants/statuses';

export const ASSET_REQUEST_TYPES = [
  'NEW_HARDWARE',
  'ACCESSORY',
  'MAINTENANCE',
  'EQUIPMENT_RETURN',
  'UPGRADE',
  'DAMAGE_REPORT',
  'OTHER',
] as const;

export type AssetRequestType = (typeof ASSET_REQUEST_TYPES)[number];

export const ASSET_REQUEST_WORKFLOW_MODES = ['NEW_ASSET', 'REPORT_ISSUE'] as const;
export type AssetRequestWorkflowMode = (typeof ASSET_REQUEST_WORKFLOW_MODES)[number];

export const ASSET_REQUEST_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
export type AssetRequestPriority = (typeof ASSET_REQUEST_PRIORITIES)[number];

export interface IAssetRequest {
  requestCode: string;
  employeeId: Types.ObjectId;
  employeeCode: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  type: AssetRequestType;
  workflowMode: AssetRequestWorkflowMode;
  issueCategory?: string;
  title: string;
  description: string;
  assetId?: Types.ObjectId | null;
  assetTag?: string;
  assetName?: string;
  priority: AssetRequestPriority;
  status: RequestStatus;

  isReviewed: boolean;
  reviewedAt?: Date | null;
  reviewedBy?: string;
  reviewedById?: Types.ObjectId | null;
  reviewNotes?: string;

  isActionTaken: boolean;
  actionTakenAt?: Date | null;
  actionTakenBy?: string;
  actionTakenById?: Types.ObjectId | null;
  actionNotes?: string;

  isResolved: boolean;
  resolvedAt?: Date | null;
  resolvedBy?: string;
  resolvedById?: Types.ObjectId | null;
  resolutionNotes?: string;

  isRejected: boolean;
  rejectedAt?: Date | null;
  rejectedBy?: string;
  rejectedById?: Types.ObjectId | null;
  rejectionReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

export type AssetRequestDocument = HydratedDocument<IAssetRequest>;

const assetRequestSchema = new Schema<IAssetRequest>(
  {
    requestCode: {
      type: String,
      required: [true, 'Request code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee ID is required'],
    },
    employeeCode: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    employeeName: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true,
    },
    employeeEmail: {
      type: String,
      required: [true, 'Employee email is required'],
      lowercase: true,
      trim: true,
    },
    department: {
      type: String,
      default: 'General',
      trim: true,
    },
    type: {
      type: String,
      enum: ASSET_REQUEST_TYPES,
      default: 'NEW_HARDWARE',
    },
    workflowMode: {
      type: String,
      enum: ASSET_REQUEST_WORKFLOW_MODES,
      default: 'NEW_ASSET',
    },
    issueCategory: {
      type: String,
      default: '',
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    assetId: {
      type: Schema.Types.ObjectId,
      ref: 'Asset',
      default: null,
    },
    assetTag: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    assetName: {
      type: String,
      default: '',
      trim: true,
    },
    priority: {
      type: String,
      enum: ASSET_REQUEST_PRIORITIES,
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: Object.values(REQUEST_STATUS),
      default: REQUEST_STATUS.PENDING,
    },
    isReviewed: { type: Boolean, default: false },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: String, default: '', trim: true },
    reviewedById: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewNotes: { type: String, default: '', trim: true },

    isActionTaken: { type: Boolean, default: false },
    actionTakenAt: { type: Date, default: null },
    actionTakenBy: { type: String, default: '', trim: true },
    actionTakenById: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    actionNotes: { type: String, default: '', trim: true },

    isResolved: { type: Boolean, default: false },
    resolvedAt: { type: Date, default: null },
    resolvedBy: { type: String, default: '', trim: true },
    resolvedById: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolutionNotes: { type: String, default: '', trim: true },

    isRejected: { type: Boolean, default: false },
    rejectedAt: { type: Date, default: null },
    rejectedBy: { type: String, default: '', trim: true },
    rejectedById: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    rejectionReason: { type: String, default: '', trim: true },
  },
  {
    timestamps: true,
  },
);

assetRequestSchema.index({ employeeId: 1, createdAt: -1 });
assetRequestSchema.index({ status: 1, workflowMode: 1, createdAt: -1 });

assetRequestSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    return obj;
  },
});

export const AssetRequest: Model<IAssetRequest> =
  (mongoose.models.AssetRequest as Model<IAssetRequest>) ||
  mongoose.model<IAssetRequest>('AssetRequest', assetRequestSchema);
