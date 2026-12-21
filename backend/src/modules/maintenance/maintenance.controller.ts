import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as maintenanceService from './maintenance.service';
import {
  CreateTicketInput,
  ListTicketsQuery,
  UpdateTicketInput,
} from './maintenance.validation';

export const listTickets = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListTicketsQuery;
  const result = await maintenanceService.listTickets(query, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result.tickets,
      'Maintenance tickets fetched successfully.',
      result.pagination,
    ),
  );
});

export const getTicketById = asyncHandler(async (req: Request, res: Response) => {
  const ticket = await maintenanceService.getTicketById(String(req.params.id), req.user!);

  res.status(200).json(new ApiResponse(200, ticket, 'Maintenance ticket fetched successfully.'));
});

export const createTicket = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as CreateTicketInput;
  const ticket = await maintenanceService.createTicket(payload, req.user!);

  res.status(201).json(
    new ApiResponse(
      201,
      ticket,
      'Maintenance ticket created and asset status updated to MAINTENANCE.',
    ),
  );
});

export const updateTicket = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as UpdateTicketInput;
  const ticket = await maintenanceService.updateTicket(String(req.params.id), payload, req.user!);

  res.status(200).json(new ApiResponse(200, ticket, 'Maintenance ticket updated successfully.'));
});

export const deleteTicket = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await maintenanceService.deleteTicket(String(req.params.id), req.user!);

  res.status(200).json(new ApiResponse(200, deleted, 'Maintenance ticket deleted successfully.'));
});
