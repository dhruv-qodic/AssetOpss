import mongoose, { HydratedDocument, Model, Schema } from 'mongoose';
import { ASSET_STATUS, AssetStatus } from '../constants/statuses';

export interface IAsset {
  assetTag: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  purchaseDate: Date;
  purchaseCost: number;
  warrantyExpiry?: Date | null;
  status: AssetStatus;
  condition: string;
  location: string;
  qrUrl: string;
  image?: string;
  specifications: Record<string, string>;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AssetDocument = HydratedDocument<IAsset>;

const assetSchema = new Schema<IAsset>(
  {
    assetTag: {
      type: String,
      required: [true, 'Asset tag is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Asset name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    brand: {
      type: String,
      default: '',
      trim: true,
    },
    model: {
      type: String,
      default: '',
      trim: true,
    },
    serialNumber: {
      type: String,
      required: [true, 'Serial number is required'],
      unique: true,
      trim: true,
    },
    purchaseDate: {
      type: Date,
      required: [true, 'Purchase date is required'],
    },
    purchaseCost: {
      type: Number,
      default: 0,
      min: [0, 'Purchase cost cannot be negative'],
    },
    warrantyExpiry: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(ASSET_STATUS),
      default: ASSET_STATUS.AVAILABLE,
    },
    condition: {
      type: String,
      default: 'GOOD',
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    qrUrl: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      trim: true,
    },
    specifications: {
      type: Schema.Types.Mixed,
      default: {},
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

// Text index for fast search across name, assetTag, and serialNumber
assetSchema.index({ name: 'text', assetTag: 'text', serialNumber: 'text' });

// Compound index for status & category filtering
assetSchema.index({ status: 1, category: 1 });

// Normalize MongoDB _id to id for frontend compatibility
assetSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    return obj;
  },
});

export const Asset: Model<IAsset> =
  (mongoose.models.Asset as Model<IAsset>) || mongoose.model<IAsset>('Asset', assetSchema);
