import { Request, Response } from 'express';
import { getDbStatus } from '../../config/db';
import { env } from '../../config/env';
import { API_MESSAGES } from '../../constants/messages';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

/**
 * GET /api/v1/health
 * Returns API uptime, environment, timestamp, and MongoDB connection state.
 */
export const getHealthStatus = asyncHandler(async (_req: Request, res: Response) => {
  const healthPayload = {
    status: 'ok',
    service: 'assetops-backend',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: getDbStatus(),
    },
  };

  res.status(200).json(new ApiResponse(200, healthPayload, API_MESSAGES.HEALTH_OK));
});
