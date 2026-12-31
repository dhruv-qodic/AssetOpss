import crypto from 'crypto';
import { env } from '../../config/env';
import { AUDIT_ENTITY_TYPE } from '../../constants/statuses';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, User } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { sendLoginOtpEmail, sendPasswordResetEmail } from '../../utils/email';
import {
  signAccessToken,
  signOtpChallengeToken,
  signRefreshToken,
  verifyOtpChallengeToken,
  verifyRefreshToken,
} from '../../utils/jwt';
import {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  ResetPasswordInput,
  UpdateProfileInput,
  VerifyOtpInput,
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

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;

function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@');
  if (!localPart || !domain) return email;
  if (localPart.length <= 2) {
    return `${localPart[0] ?? '*'}***@${domain}`;
  }
  return `${localPart[0]}***${localPart[localPart.length - 1]}@${domain}`;
}

function verifyHashConstantTime(plainValue: string, expectedHash: string): boolean {
  const actualBuf = Buffer.from(hashToken(plainValue), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

async function issueLoginOtpChallenge(user: IUser, rememberMe: boolean) {
  const otp = generateNumericOtp();
  user.loginOtpHash = hashToken(otp);
  user.loginOtpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  user.loginOtpAttempts = 0;
  user.loginOtpLastSentAt = new Date();
  await user.save();

  await sendLoginOtpEmail({
    to: user.email,
    fullName: user.fullName,
    otp,
    expiresInMinutes: OTP_TTL_MS / (60 * 1000),
  });

  const otpToken = signOtpChallengeToken(String(user._id), rememberMe);

  return {
    otpRequired: true as const,
    otpToken,
    email: maskEmail(user.email),
    expiresInSeconds: OTP_TTL_MS / 1000,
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

  return issueLoginOtpChallenge(user, Boolean(input.rememberMe));
}

export async function verifyLoginOtp(input: VerifyOtpInput) {
  let decoded;
  try {
    decoded = verifyOtpChallengeToken(input.otpToken);
  } catch {
    throw new ApiError(401, 'OTP session has expired. Please sign in again.');
  }

  if (decoded.type !== 'otp_challenge') {
    throw new ApiError(401, 'Invalid OTP session token.');
  }

  const user = await User.findById(decoded.sub).select(
    '+loginOtpHash +loginOtpExpiresAt +loginOtpAttempts',
  );

  if (!user) {
    throw new ApiError(401, 'Invalid OTP session.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  if (!user.loginOtpHash || !user.loginOtpExpiresAt || user.loginOtpExpiresAt <= new Date()) {
    throw new ApiError(400, 'OTP has expired or is no longer valid. Please request a new code.');
  }

  const attempts = user.loginOtpAttempts ?? 0;
  if (attempts >= OTP_MAX_ATTEMPTS) {
    user.loginOtpHash = null;
    user.loginOtpExpiresAt = null;
    user.loginOtpAttempts = 0;
    await user.save();
    throw new ApiError(429, 'Too many failed OTP attempts. Please sign in again.');
  }

  const isOtpValid = verifyHashConstantTime(input.otp.trim(), user.loginOtpHash);
  if (!isOtpValid) {
    user.loginOtpAttempts = attempts + 1;
    await user.save();
    throw new ApiError(400, 'Invalid OTP code. Please check and try again.');
  }

  user.loginOtpHash = null;
  user.loginOtpExpiresAt = null;
  user.loginOtpAttempts = 0;
  user.loginOtpLastSentAt = null;

  const { accessToken, refreshToken } = await createTokensForUser(user);

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'USER_LOGGED_IN',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Verified OTP and logged in as ${user.fullName} (${user.email})`,
    metadata: { role: user.role, email: user.email },
  });

  return {
    accessToken,
    refreshToken,
    rememberMe: decoded.rememberMe,
    user: user.toJSON(),
    preferences: user.preferences,
  };
}

export async function resendLoginOtp(input: ResendOtpInput) {
  let decoded;
  try {
    decoded = verifyOtpChallengeToken(input.otpToken);
  } catch {
    throw new ApiError(401, 'OTP session has expired. Please sign in again.');
  }

  if (decoded.type !== 'otp_challenge') {
    throw new ApiError(401, 'Invalid OTP session token.');
  }

  const user = await User.findById(decoded.sub).select('+loginOtpLastSentAt');
  if (!user) {
    throw new ApiError(401, 'Invalid OTP session.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  if (
    user.loginOtpLastSentAt &&
    Date.now() - user.loginOtpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
  ) {
    throw new ApiError(429, 'Please wait a moment before requesting a new OTP code.');
  }

  return issueLoginOtpChallenge(user, decoded.rememberMe);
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
