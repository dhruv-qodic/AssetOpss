import type { Role, User } from '@/types/auth';
import { apiClient } from './apiClient';

import type { ThemeColor } from '@/constant/theme';

export interface ApiUserPreferences {
  theme?: 'light' | 'dark' | 'system';
  themeColor: ThemeColor | string;
  darkMode: boolean;
  language: 'en' | 'gu' | 'hi';
  currency?: 'USD' | 'INR' | 'EUR' | 'GBP';
  dateFormat?:
    | 'YYYY-MM-DD'
    | 'DD/MM/YYYY'
    | 'MM/DD/YYYY'
    | 'DD-MM-YYYY'
    | 'MMM d, yyyy'
    | 'd MMM yyyy'
    | 'MMMM d, yyyy';
  sessionTimeoutMinutes?: number;
}

export interface ApiUser {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  role: Role;
  department?: string;
  designation?: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  preferences?: ApiUserPreferences;
}

export interface ApiResponsePayload<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponseData {
  accessToken: string;
  user: ApiUser;
  preferences?: ApiUserPreferences;
}

export interface LoginChallengeResponseData {
  otpRequired: true;
  otpToken: string;
  email: string;
  expiresInSeconds: number;
}

export type LoginResponseData = AuthResponseData | LoginChallengeResponseData;

export interface VerifyOtpRequestPayload {
  otpToken: string;
  otp: string;
}

export interface ResendOtpRequestPayload {
  otpToken: string;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequestPayload {
  fullName: string;
  email: string;
  password: string;
  role: Role;
}

export function mapApiUserToFrontendUser(apiUser: ApiUser): User {
  return {
    id: apiUser.id,
    name: apiUser.fullName,
    email: apiUser.email,
    role: apiUser.role,
    avatar: apiUser.avatar,
    employeeId: apiUser.employeeCode,
    department: apiUser.department,
    position: apiUser.designation,
    phone: apiUser.phone,
    status: apiUser.isActive ? 'ACTIVE' : 'INACTIVE',
  };
}

export async function loginApi(payload: LoginRequestPayload): Promise<LoginResponseData> {
  const { data } = await apiClient.post<ApiResponsePayload<LoginResponseData>>(
    '/auth/login',
    payload,
  );
  return data.data;
}

export async function verifyOtpApi(payload: VerifyOtpRequestPayload): Promise<AuthResponseData> {
  const { data } = await apiClient.post<ApiResponsePayload<AuthResponseData>>(
    '/auth/verify-otp',
    payload,
  );
  return data.data;
}

export async function resendOtpApi(
  payload: ResendOtpRequestPayload,
): Promise<LoginChallengeResponseData> {
  const { data } = await apiClient.post<ApiResponsePayload<LoginChallengeResponseData>>(
    '/auth/resend-otp',
    payload,
  );
  return data.data;
}

export async function registerApi(payload: RegisterRequestPayload): Promise<AuthResponseData> {
  const { data } = await apiClient.post<ApiResponsePayload<AuthResponseData>>(
    '/auth/register',
    payload,
  );
  return data.data;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post<ApiResponsePayload<null>>('/auth/logout');
}

export async function refreshApi(): Promise<{ accessToken: string }> {
  const { data } = await apiClient.post<ApiResponsePayload<{ accessToken: string }>>(
    '/auth/refresh',
    {},
  );
  return data.data;
}

export async function getMeApi(): Promise<{ user: ApiUser; preferences?: ApiUserPreferences }> {
  const { data } = await apiClient.get<
    ApiResponsePayload<{ user: ApiUser; preferences?: ApiUserPreferences }>
  >('/auth/me');
  return data.data;
}

export async function forgotPasswordApi(email: string): Promise<{ message: string }> {
  const { data } = await apiClient.post<ApiResponsePayload<null>>('/auth/forgot-password', {
    email,
  });
  return { message: data.message };
}

export async function resetPasswordApi(payload: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const { data } = await apiClient.post<ApiResponsePayload<null>>('/auth/reset-password', payload);
  return { message: data.message };
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const { data } = await apiClient.post<ApiResponsePayload<null>>('/auth/change-password', payload);
  return { message: data.message };
}
