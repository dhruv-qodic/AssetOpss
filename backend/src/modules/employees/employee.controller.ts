import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as employeeService from './employee.service';
import {
  BulkCreateEmployeesInput,
  CreateEmployeeInput,
  ExportEmployeesQuery,
  ListEmployeesQuery,
  UpdateEmployeeInput,
} from './employee.validation';

export const listEmployees = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListEmployeesQuery;
  const result = await employeeService.listEmployees(query);

  res.status(200).json(
    new ApiResponse(
      200,
      result.employees,
      'Employees fetched successfully.',
      result.pagination,
    ),
  );
});

export const getEmployeeStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await employeeService.getEmployeeStats();

  res.status(200).json(new ApiResponse(200, stats, 'Employee stats fetched successfully.'));
});

export const exportEmployees = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ExportEmployeesQuery;
  const result = await employeeService.exportEmployees(query, req.user!);

  res.status(200).json(
    new ApiResponse(
      200,
      result.employees,
      `Exported ${result.totalCount} employee(s) successfully.`,
    ),
  );
});

export const createEmployee = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as CreateEmployeeInput;
  const employee = await employeeService.createEmployee(payload, req.user!);

  res.status(201).json(new ApiResponse(201, employee, 'Employee created successfully.'));
});

export const bulkCreateEmployees = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as BulkCreateEmployeesInput;
  const result = await employeeService.bulkCreateEmployees(payload, req.user!);

  res.status(201).json(
    new ApiResponse(
      201,
      result,
      `Imported ${result.createdCount} employee(s) successfully.`,
    ),
  );
});

export const getEmployeeById = asyncHandler(async (req: Request, res: Response) => {
  const employee = await employeeService.getEmployeeById(String(req.params.id));

  res.status(200).json(new ApiResponse(200, employee, 'Employee details fetched successfully.'));
});

export const updateEmployee = asyncHandler(async (req: Request, res: Response) => {
  const payload = req.body as UpdateEmployeeInput;
  const employee = await employeeService.updateEmployee(
    String(req.params.id),
    payload,
    req.user!,
  );

  res.status(200).json(new ApiResponse(200, employee, 'Employee updated successfully.'));
});

export const deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await employeeService.deleteEmployee(String(req.params.id), req.user!);

  res.status(200).json(new ApiResponse(200, employee, 'Employee deactivated successfully.'));
});
