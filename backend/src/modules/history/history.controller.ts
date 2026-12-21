import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as historyService from './history.service';
import { ListHistoryQuery } from './history.validation';

export const listHistory = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListHistoryQuery;
  const result = await historyService.listHistory(query, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result.logs,
      'Activity history fetched successfully.',
      result.pagination,
    ),
  );
});

export const getHistorySummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await historyService.getHistorySummary(req.user!);

  res.status(200).json(
    new ApiResponse(200, summary, 'Activity history summary fetched successfully.'),
  );
});

export const getHistoryById = asyncHandler(async (req: Request, res: Response) => {
  const log = await historyService.getHistoryById(String(req.params.id), req.user!);

  res.status(200).json(
    new ApiResponse(200, log, 'Audit log entry fetched successfully.'),
  );
});

export const markHistoryAsRead = asyncHandler(async (req: Request, res: Response) => {
  const log = await historyService.markHistoryAsRead(String(req.params.id), req.user!);

  res.status(200).json(
    new ApiResponse(200, log, 'Notification marked as read.'),
  );
});

export const markAllHistoryAsRead = asyncHandler(async (req: Request, res: Response) => {
  const result = await historyService.markAllHistoryAsRead(req.user!);

  res.status(200).json(
    new ApiResponse(200, result, 'All notifications marked as read.'),
  );
});
