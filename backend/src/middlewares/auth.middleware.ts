import { NextFunction, Request, Response } from 'express';
import { API_MESSAGES } from '../constants/messages';
import { IUser, User } from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyAccessToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

/**
 * Verifies the Bearer JWT access token and attaches the active User document to req.user.
 */
export const verifyJWT = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      throw new ApiError(401, API_MESSAGES.UNAUTHORIZED);
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);

    if (!user) {
      throw new ApiError(401, 'Invalid access token: user no longer exists.');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
    }

    req.user = user;
    next();
  },
);
