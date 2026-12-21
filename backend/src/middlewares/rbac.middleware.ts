import { NextFunction, Request, Response } from 'express';
import { API_MESSAGES } from '../constants/messages';
import { UserRole } from '../constants/roles';
import { ApiError } from '../utils/ApiError';

/**
 * Role-Based Access Control (RBAC) guard middleware.
 * Must be placed after verifyJWT.
 */
export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, API_MESSAGES.UNAUTHORIZED));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, API_MESSAGES.FORBIDDEN));
      return;
    }

    next();
  };
}
