import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as requestService from './request.service';
import { CreateRequestInput, ListRequestsQuery } from './request.validation';

export const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as CreateRequestInput;
  const created = await requestService.createRequest(payload, req.user!);

  res.status(201).json(new ApiResponse(201, created, 'Request submitted successfully.'));
});

export const getMyRequests = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListRequestsQuery;
  const result = await requestService.getMyRequests(String(req.user!._id), query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.requests,
        'Personal requests fetched successfully.',
        result.pagination,
      ),
    );
});

export const listAllRequests = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListRequestsQuery;
  const result = await requestService.listAllRequests(query);

  res
    .status(200)
    .json(
      new ApiResponse(200, result.requests, 'Requests fetched successfully.', result.pagination),
    );
});

export const getRequestById = asyncHandler(async (req: Request, res: Response) => {
  const requestDoc = await requestService.getRequestById(String(req.params.id), req.user!);
  res.status(200).json(new ApiResponse(200, requestDoc, 'Request fetched successfully.'));
});

export const markAsReviewed = asyncHandler(async (req: Request, res: Response) => {
  const { notes } = (req.body || {}) as { notes?: string };
  const updated = await requestService.markAsReviewed(String(req.params.id), req.user!, notes);
  res.status(200).json(new ApiResponse(200, updated, 'Request marked as reviewed.'));
});

export const markActionTaken = asyncHandler(async (req: Request, res: Response) => {
  const { notes } = (req.body || {}) as { notes?: string };
  const updated = await requestService.markActionTaken(String(req.params.id), req.user!, notes);
  res.status(200).json(new ApiResponse(200, updated, 'Action recorded on request.'));
});

export const markAsResolved = asyncHandler(async (req: Request, res: Response) => {
  const { notes } = (req.body || {}) as { notes?: string };
  const updated = await requestService.markAsResolved(String(req.params.id), req.user!, notes);
  res.status(200).json(new ApiResponse(200, updated, 'Request marked as resolved.'));
});

export const rejectRequest = asyncHandler(async (req: Request, res: Response) => {
  const { reason } = req.body as { reason: string };
  const updated = await requestService.rejectRequest(String(req.params.id), req.user!, reason);
  res.status(200).json(new ApiResponse(200, updated, 'Request rejected.'));
});

export const deleteRequest = asyncHandler(async (req: Request, res: Response) => {
  const result = await requestService.deleteRequest(String(req.params.id), req.user!);
  res.status(200).json(new ApiResponse(200, result, 'Request deleted successfully.'));
});
