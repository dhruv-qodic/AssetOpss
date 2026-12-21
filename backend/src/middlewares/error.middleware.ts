import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { API_MESSAGES } from '../constants/messages';
import { ApiError, ApiErrorDetail } from '../utils/ApiError';

/**
 * Catch-all middleware for unmatched routes.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `${API_MESSAGES.ROUTE_NOT_FOUND} (${req.method} ${req.originalUrl})`));
}

/**
 * Centralized Express error handler normalizing ApiError, ZodError, Mongoose, and JWT errors.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let statusCode = 500;
  let message: string = API_MESSAGES.INTERNAL_SERVER_ERROR;
  let errors: ApiErrorDetail[] = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = API_MESSAGES.VALIDATION_ERROR;
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = API_MESSAGES.INVALID_ID;
    errors = [{ field: err.path, message: `Invalid value for ${err.path}` }];
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = API_MESSAGES.VALIDATION_ERROR;
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    statusCode = 409;
    message = API_MESSAGES.DUPLICATE_RESOURCE;
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    if (keyValue) {
      errors = Object.keys(keyValue).map((field) => ({
        field,
        message: `${field} already exists`,
      }));
    }
  } else if (err instanceof Error && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
    statusCode = 401;
    message = API_MESSAGES.UNAUTHORIZED;
  } else if (err instanceof Error) {
    message = env.NODE_ENV === 'production' ? API_MESSAGES.INTERNAL_SERVER_ERROR : err.message;
  }

  const responsePayload: {
    success: false;
    message: string;
    errors?: ApiErrorDetail[];
    stack?: string;
  } = {
    success: false,
    message,
  };

  if (errors.length > 0) {
    responsePayload.errors = errors;
  }

  if (env.NODE_ENV !== 'production' && err instanceof Error && err.stack) {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
}
