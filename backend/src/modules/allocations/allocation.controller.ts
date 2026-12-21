import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as allocationService from './allocation.service';
import {
  BulkCheckOutInput,
  CheckInAllocationInput,
  CheckOutAllocationInput,
  ListAllocationsQuery,
  MyAllocationsQuery,
} from './allocation.validation';

export const listAllocations = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListAllocationsQuery;
  const result = await allocationService.listAllocations(query);

  res.status(200).json(
    new ApiResponse(
      200,
      result.allocations,
      'Allocations fetched successfully.',
      result.pagination,
    ),
  );
});

export const getMyAllocations = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as MyAllocationsQuery;
  const result = await allocationService.getMyAllocations(String(req.user!._id), query);

  res.status(200).json(
    new ApiResponse(
      200,
      result.allocations,
      'Personal allocations fetched successfully.',
      result.pagination,
    ),
  );
});

export const checkInAllocation = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as CheckInAllocationInput;
  const allocation = await allocationService.checkInAllocation(payload, req.user!);

  res.status(201).json(
    new ApiResponse(201, allocation, 'Asset allocated and status updated to ALLOCATED.'),
  );
});

export const checkOutAllocationById = asyncHandler(async (req: Request, res: Response) => {
  const payload = (req.body || {}) as CheckOutAllocationInput;
  const allocation = await allocationService.checkOutAllocationById(
    String(req.params.id),
    payload,
    req.user!,
  );

  res.status(200).json(
    new ApiResponse(200, allocation, 'Asset checked out and status restored to AVAILABLE.'),
  );
});

export const checkOutAllocationByAssetId = asyncHandler(async (req: Request, res: Response) => {
  const payload = (req.body || {}) as CheckOutAllocationInput;
  const allocation = await allocationService.checkOutAllocationByAssetId(
    String(req.params.assetId),
    payload,
    req.user!,
  );

  res.status(200).json(
    new ApiResponse(200, allocation, 'Asset deallocated and status restored to AVAILABLE.'),
  );
});

export const bulkCheckOutByAssetIds = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as BulkCheckOutInput;
  const result = await allocationService.bulkCheckOutByAssetIds(payload, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result,
      `Successfully deallocated ${result.deallocatedCount} asset(s).`,
    ),
  );
});

export const requestAllocationReturn = asyncHandler(async (req: Request, res: Response) => {
  const payload = (req.body || {}) as CheckOutAllocationInput;
  const allocation = await allocationService.requestAllocationReturn(
    String(req.params.id),
    payload,
    req.user!,
  );

  res.status(200).json(
    new ApiResponse(200, allocation, 'Asset return request submitted successfully.'),
  );
});
