import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as assetService from './asset.service';
import {
  BulkCreateAssetsInput,
  BulkUpdateAssetStatusInput,
  CreateAssetInput,
  ExportAssetsQuery,
  ListAssetsQuery,
  UpdateAssetInput,
} from './asset.validation';

export const listAvailableAssets = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListAssetsQuery;
  const result = await assetService.listAvailableAssets(query);

  res.status(200).json(
    new ApiResponse(
      200,
      result.assets,
      'Available assets fetched successfully.',
      result.pagination,
    ),
  );
});

export const listAssets = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListAssetsQuery;
  const result = await assetService.listAssets(query);

  res.status(200).json(
    new ApiResponse(
      200,
      result.assets,
      'Assets fetched successfully.',
      result.pagination,
    ),
  );
});

export const createAsset = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as CreateAssetInput;
  const asset = await assetService.createAsset(payload, req.user!);

  res.status(201).json(new ApiResponse(201, asset, 'Asset created successfully.'));
});

export const bulkCreateAssets = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as BulkCreateAssetsInput;
  const result = await assetService.bulkCreateAssets(payload, req.user!);

  res.status(201).json(
    new ApiResponse(
      201,
      result,
      `Imported ${result.createdCount} asset(s) successfully.`,
    ),
  );
});

export const exportAssets = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ExportAssetsQuery;
  const result = await assetService.exportAssets(query, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result.assets,
      `Exported ${result.totalCount} asset(s) successfully.`,
    ),
  );
});

export const getAssetById = asyncHandler(async (req: Request, res: Response) => {
  const asset = await assetService.getAssetById(String(req.params.id));

  res.status(200).json(new ApiResponse(200, asset, 'Asset details fetched successfully.'));
});

export const updateAsset = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as UpdateAssetInput;
  const asset = await assetService.updateAsset(String(req.params.id), payload, req.user!);

  res.status(200).json(new ApiResponse(200, asset, 'Asset updated successfully.'));
});

export const bulkUpdateAssetStatus = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as BulkUpdateAssetStatusInput;
  const result = await assetService.bulkUpdateAssetStatus(payload, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result,
      `Successfully updated ${result.modifiedCount} asset(s) to ${result.status}.`,
    ),
  );
});

export const deleteAsset = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await assetService.deleteAsset(String(req.params.id), req.user!);

  res.status(200).json(new ApiResponse(200, deleted, 'Asset deleted successfully.'));
});
