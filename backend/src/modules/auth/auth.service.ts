import crypto from 'crypto';
import { env } from '../../config/env';
import { AUDIT_ENTITY_TYPE } from '../../constants/statuses';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, User } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { sendPasswordResetEmail } from '../../utils/email';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from './auth.validation';

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateEmployeeCode(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${randomSuffix}`;
}

async function createTokensForUser(user: IUser): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const accessToken = signAccessToken({
    sub: String(user._id),
    role: user.role,
    email: user.email,
  });
  const refreshToken = signRefreshToken(String(user._id));

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken };
}

export async function registerUser(input: RegisterInput) {
  const existingEmail = await User.findOne({ email: input.email.toLowerCase() });
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  let employeeCode = input.employeeCode;
  if (employeeCode) {
    const existingCode = await User.findOne({ employeeCode });
    if (existingCode) {
      throw new ApiError(409, 'An account with this employee code already exists.');
    }
  } else {
    employeeCode = generateEmployeeCode();
    while (await User.exists({ employeeCode })) {
      employeeCode = generateEmployeeCode();
    }
  }

  const user = new User({
    employeeCode,
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    passwordHash: input.password,
    role: input.role,
    department: input.department,
    designation: input.designation,
    phone: input.phone,
  });

  await user.save();
  const { accessToken, refreshToken } = await createTokensForUser(user);

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'USER_REGISTERED',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Registered user account ${user.fullName} (${user.email})`,
    metadata: { role: user.role, employeeCode: user.employeeCode },
  });

  return {
    accessToken,
    refreshToken,
    user: user.toJSON(),
    preferences: user.preferences,
  };
}

export async function loginUser(input: LoginInput) {
  const identifier = input.email.trim();
  const user = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { employeeCode: identifier.toUpperCase() },
    ],
  }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid email/employee code or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  const isPasswordValid = await user.comparePassword(input.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email/employee code or password.');
  }

  const { accessToken, refreshToken } = await createTokensForUser(user);

  return {
    accessToken,
    refreshToken,
    rememberMe: input.rememberMe,
    user: user.toJSON(),
    preferences: user.preferences,
  };
}

export async function refreshAccessToken(token: string | undefined) {
  if (!token) {
    throw new ApiError(401, 'Refresh token is missing.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  if (decoded.type !== 'refresh') {
    throw new ApiError(401, 'Invalid refresh token.');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new ApiError(401, 'Refresh session is invalid or has been revoked.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  const { accessToken, refreshToken } = await createTokensForUser(user);

  return {
    accessToken,
    refreshToken,
  };
}

export async function logoutUser(userId: string): Promise<void> {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
}

export async function updateUserProfile(user: IUser, input: UpdateProfileInput) {
  const previousValues: Record<string, unknown> = {};
  const newValues: Record<string, unknown> = {};

  const updatableFields: Array<keyof UpdateProfileInput> = [
    'fullName',
    'phone',
    'department',
    'designation',
    'avatar',
  ];

  for (const field of updatableFields) {
    if (input[field] !== undefined) {
      previousValues[field] = user.get(field);
      user.set(field, input[field]);
      newValues[field] = input[field];
    }
  }

  await user.save();

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'PROFILE_UPDATED',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Updated profile details for ${user.fullName}`,
    metadata: {
      updatedFields: Object.keys(newValues),
      previousValues,
      newValues,
    },
  });

  return user.toJSON();
}

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

export async function forgotPassword(input: ForgotPasswordInput): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const user = await User.findOne({ email });

  // Always succeed silently if user is not found or inactive to prevent email enumeration
  if (!user || !user.isActive) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordTokenHash = hashToken(rawToken);
  user.resetPasswordExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save();

  const frontendBaseUrl = env.FRONTEND_URL.replace(/\/+$/, '');
  const resetUrl = `${frontendBaseUrl}/reset-password?token=${rawToken}`;

  await sendPasswordResetEmail({
    to: user.email,
    fullName: user.fullName,
    resetUrl,
  });

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'PASSWORD_RESET_REQUESTED',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Password reset requested for ${user.email}`,
    metadata: { email: user.email },
  });
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashToken(input.token.trim());
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  user.passwordHash = input.newPassword;
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  user.refreshTokenHash = null;
  await user.save();

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'PASSWORD_RESET_COMPLETED',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Password reset completed for ${user.email}`,
    metadata: { email: user.email },
  });
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
): Promise<void> {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  const isCurrentValid = await user.comparePassword(input.currentPassword);
  if (!isCurrentValid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = input.newPassword;
  await user.save();

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'PASSWORD_CHANGED',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Password changed by ${user.fullName}`,
    metadata: { email: user.email },
  });
}
