import { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as authService from './auth.service';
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

const REFRESH_COOKIE_NAME = 'refreshToken';

function getRefreshCookieOptions(rememberMe: boolean = false): CookieOptions {
  const maxAgeDays = rememberMe ? 30 : 7;
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
  };
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as RegisterInput;
  const result = await authService.registerUser(payload);

  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions(false));

  res.status(201).json(
    new ApiResponse(
      201,
      {
        accessToken: result.accessToken,
        user: result.user,
        preferences: result.preferences,
      },
      'Account registered successfully.',
    ),
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as LoginInput;
  const result = await authService.loginUser(payload);

  res.status(200).json(
    new ApiResponse(
      200,
      result,
      'OTP sent to your registered email address.',
    ),
  );
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as VerifyOtpInput;
  const result = await authService.verifyLoginOtp(payload);

  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    getRefreshCookieOptions(result.rememberMe),
  );

  res.status(200).json(
    new ApiResponse(
      200,
      {
        accessToken: result.accessToken,
        user: result.user,
        preferences: result.preferences,
      },
      'Logged in successfully.',
    ),
  );
});

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as ResendOtpInput;
  const result = await authService.resendLoginOtp(payload);

  res.status(200).json(
    new ApiResponse(
      200,
      result,
      'A new OTP has been sent to your registered email address.',
    ),
  );
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const incomingToken =
    (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ||
    (req.body?.refreshToken as string | undefined);

  const result = await authService.refreshAccessToken(incomingToken);

  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions(false));

  res.status(200).json(
    new ApiResponse(
      200,
      { accessToken: result.accessToken },
      'Access token refreshed successfully.',
    ),
  );
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logoutUser(String(req.user!._id));

  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
  });

  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user!;
  res.status(200).json(
    new ApiResponse(
      200,
      {
        user: user.toJSON(),
        preferences: user.preferences,
      },
      'Authenticated user fetched successfully.',
    ),
  );
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as UpdateProfileInput;
  const updatedUser = await authService.updateUserProfile(req.user!, payload);

  res.status(200).json(
    new ApiResponse(200, { user: updatedUser }, 'Profile updated successfully.'),
  );
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as ForgotPasswordInput;
  await authService.forgotPassword(payload);

  res.status(200).json(
    new ApiResponse(
      200,
      null,
      'If an account with that email exists, a password reset link has been sent.',
    ),
  );
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as ResetPasswordInput;
  await authService.resetPassword(payload);

  res.status(200).json(
    new ApiResponse(
      200,
      null,
      'Your password has been reset successfully. You can now sign in with your new password.',
    ),
  );
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as ChangePasswordInput;
  await authService.changePassword(String(req.user!._id), payload);

  res.status(200).json(
    new ApiResponse(200, null, 'Your password has been changed successfully.'),
  );
});
