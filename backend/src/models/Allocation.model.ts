import mongoose, { HydratedDocument, Model, Schema, Types } from 'mongoose';
import { ALLOCATION_STATUS, AllocationStatus } from '../constants/statuses';

export interface IAllocation {
  assetId: Types.ObjectId;
  employeeId: Types.ObjectId;
  assignedBy: Types.ObjectId;
  checkedInAt: Date;
  expectedReturnDate?: Date | null;
  checkedOutAt?: Date | null;
  status: AllocationStatus;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AllocationDocument = HydratedDocument<IAllocation>;

const allocationSchema = new Schema<IAllocation>(
  {
    assetId: {
      type: Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'Asset ID is required'],
    },
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee ID is required'],
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'AssignedBy user ID is required'],
    },
    checkedInAt: {
      type: Date,
      default: Date.now,
    },
    expectedReturnDate: {
      type: Date,
      default: null,
    },
    checkedOutAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(ALLOCATION_STATUS),
      default: ALLOCATION_STATUS.ACTIVE,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Partial unique index on assetId where status is ACTIVE to prevent duplicate active check-ins
allocationSchema.index(
  { assetId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: ALLOCATION_STATUS.ACTIVE },
  },
);

// Compound indexes for rapid employee custody and status timeline queries
allocationSchema.index({ employeeId: 1, status: 1 });
allocationSchema.index({ status: 1, createdAt: -1 });

// Normalize MongoDB _id to id for frontend compatibility
allocationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    return obj;
  },
});

export const Allocation: Model<IAllocation> =
  (mongoose.models.Allocation as Model<IAllocation>) ||
  mongoose.model<IAllocation>('Allocation', allocationSchema);
