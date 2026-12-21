import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as settingsService from './settings.service';
import { UpdateSettingsInput } from './settings.validation';

export const getSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await settingsService.getUserSettings(req.user!);

  res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'User settings fetched successfully.'));
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as UpdateSettingsInput;
  const settings = await settingsService.updateUserSettings(req.user!, payload);

  res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'User settings updated successfully.'));
});

export const resetSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await settingsService.resetUserSettings(req.user!);

  res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'User settings reset to defaults successfully.'));
});
