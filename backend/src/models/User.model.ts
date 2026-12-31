import bcrypt from 'bcryptjs';
import mongoose, { Document, Model, Schema } from 'mongoose';
import { ALL_ROLES, ROLES, UserRole } from '../constants/roles';
import {
  EMPLOYEE_STATUS,
  EMPLOYMENT_TYPE,
  EmployeeStatus,
  EmploymentType,
} from '../constants/statuses';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ThemeColorPreference = 'purple' | 'blue' | 'pink' | 'green' | 'orange';
export type LanguagePreference = 'en' | 'gu' | 'hi';
export type CurrencyPreference = 'USD' | 'INR' | 'EUR' | 'GBP';
export type DateFormatPreference =
  | 'YYYY-MM-DD'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'DD-MM-YYYY'
  | 'MMM d, yyyy'
  | 'd MMM yyyy'
  | 'MMMM d, yyyy';

export interface IUserPreferences {
  theme: ThemePreference;
  themeColor: ThemeColorPreference;
  darkMode: boolean;
  language: LanguagePreference;
  currency: CurrencyPreference;
  dateFormat: DateFormatPreference;
  sessionTimeoutMinutes: number;
}

export interface IUser extends Document {
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  designation: string;
  phone: string;
  status: EmployeeStatus;
  employmentType: EmploymentType;
  location: string;
  avatar?: string;
  isActive: boolean;
  preferences: IUserPreferences;
  refreshTokenHash?: string | null;
  resetPasswordTokenHash?: string | null;
  resetPasswordExpiresAt?: Date | null;
  loginOtpHash?: string | null;
  loginOtpExpiresAt?: Date | null;
  loginOtpAttempts?: number;
  loginOtpLastSentAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const preferencesSchema = new Schema<IUserPreferences>(
  {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    themeColor: {
      type: String,
      enum: ['purple', 'blue', 'pink', 'green', 'orange'],
      default: 'blue',
      trim: true,
    },
    darkMode: { type: Boolean, default: false },
    language: { type: String, enum: ['en', 'gu', 'hi'], default: 'en' },
    currency: { type: String, enum: ['USD', 'INR', 'EUR', 'GBP'], default: 'USD' },
    dateFormat: {
      type: String,
      enum: [
        'YYYY-MM-DD',
        'DD/MM/YYYY',
        'MM/DD/YYYY',
        'DD-MM-YYYY',
        'MMM d, yyyy',
        'd MMM yyyy',
        'MMMM d, yyyy',
      ],
      default: 'YYYY-MM-DD',
    },
    sessionTimeoutMinutes: {
      type: Number,
      min: 1,
      max: 240,
      default: 5,
    },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    employeeCode: {
      type: String,
      required: [true, 'Employee code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    firstName: {
      type: String,
      default: '',
      trim: true,
    },
    lastName: {
      type: String,
      default: '',
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.EMPLOYEE,
    },
    department: {
      type: String,
      default: '',
      trim: true,
    },
    designation: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(EMPLOYEE_STATUS),
      default: EMPLOYEE_STATUS.ACTIVE,
    },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      default: EMPLOYMENT_TYPE.FULL_TIME,
    },
    location: {
      type: String,
      default: 'Headquarters',
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({
        theme: 'system',
        themeColor: 'blue',
        darkMode: false,
        language: 'en',
        currency: 'USD',
        dateFormat: 'YYYY-MM-DD',
        sessionTimeoutMinutes: 5,
      }),
    },
    refreshTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    loginOtpHash: {
      type: String,
      select: false,
      default: null,
    },
    loginOtpExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    loginOtpAttempts: {
      type: Number,
      select: false,
      default: 0,
    },
    loginOtpLastSentAt: {
      type: Date,
      select: false,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save hook to sync name/status fields and hash password via bcryptjs when modified
userSchema.pre('save', async function () {
  if (!this.firstName && this.fullName) {
    const parts = this.fullName.trim().split(/\s+/);
    this.firstName = parts[0] || '';
    this.lastName = parts.slice(1).join(' ');
  } else if (this.firstName && !this.fullName) {
    this.fullName = `${this.firstName} ${this.lastName || ''}`.trim();
  }

  if (this.isModified('status')) {
    this.isActive = this.status === EMPLOYEE_STATUS.ACTIVE;
  } else if (this.isModified('isActive')) {
    this.status = this.isActive ? EMPLOYEE_STATUS.ACTIVE : EMPLOYEE_STATUS.INACTIVE;
  }

  if (!this.isModified('passwordHash')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

// Compare plain password against stored bcrypt hash
userSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Normalize MongoDB _id to id and strip sensitive/internal fields
userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    const obj = ret as unknown as Record<string, unknown>;
    obj.id = String(obj._id);
    delete obj._id;
    delete obj.passwordHash;
    delete obj.refreshTokenHash;
    delete obj.resetPasswordTokenHash;
    delete obj.resetPasswordExpiresAt;
    delete obj.loginOtpHash;
    delete obj.loginOtpExpiresAt;
    delete obj.loginOtpAttempts;
    delete obj.loginOtpLastSentAt;
    return obj;
  },
});

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>('User', userSchema);
