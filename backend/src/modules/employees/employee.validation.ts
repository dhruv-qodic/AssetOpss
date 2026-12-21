import { z } from 'zod';
import { ALL_ROLES, ROLES } from '../../constants/roles';
import { EMPLOYEE_STATUS, EMPLOYMENT_TYPE } from '../../constants/statuses';

const EMPLOYEE_STATUS_VALUES = [
  EMPLOYEE_STATUS.ACTIVE,
  EMPLOYEE_STATUS.INACTIVE,
  EMPLOYEE_STATUS.TERMINATED,
] as const;

const EMPLOYMENT_TYPE_VALUES = [
  EMPLOYMENT_TYPE.FULL_TIME,
  EMPLOYMENT_TYPE.CONTRACTOR,
  EMPLOYMENT_TYPE.INTERN,
] as const;

export const EMPLOYEE_CODE_REGEX = /^EMP-\d{4}$/;
const EMPLOYEE_CODE_ERROR = 'Employee ID must follow the format EMP-XXXX (e.g., EMP-1234)';

export const employeeIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Employee ID or employee code is required'),
});

export const listEmployeesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  status: z.string().trim().optional(),
  type: z.string().trim().optional(),
  department: z.string().trim().optional(),
  location: z.string().trim().optional(),
  role: z.string().trim().optional(),
  sortBy: z
    .enum([
      'recently_added',
      'name_asc',
      'name_desc',
      'employee_id_asc',
      'employee_id_desc',
      'date_created_desc',
    ])
    .optional()
    .default('recently_added'),
});

export const createEmployeeSchema = z
  .object({
    employeeCode: z.string().trim().toUpperCase().regex(EMPLOYEE_CODE_REGEX, EMPLOYEE_CODE_ERROR).optional(),
    employeeId: z.string().trim().toUpperCase().regex(EMPLOYEE_CODE_REGEX, EMPLOYEE_CODE_ERROR).optional(),
    firstName: z.string().trim().min(1, 'First name cannot be empty').optional(),
    lastName: z.string().trim().optional(),
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').optional(),
    email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters long').optional(),
    phone: z.string().trim().optional().default(''),
    department: z.string().trim().min(1, 'Department is required'),
    designation: z.string().trim().optional(),
    position: z.string().trim().optional(),
    status: z.enum(EMPLOYEE_STATUS_VALUES).optional().default(EMPLOYEE_STATUS.ACTIVE),
    type: z.enum(EMPLOYMENT_TYPE_VALUES).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPE_VALUES).optional(),
    location: z.string().trim().min(1, 'Location is required').optional().default('Headquarters'),
    avatar: z.string().trim().optional(),
    role: z.enum(ALL_ROLES).optional().default(ROLES.EMPLOYEE),
  })
  .refine((data) => Boolean(data.firstName || data.fullName), {
    message: 'Either firstName or fullName is required',
    path: ['firstName'],
  })
  .refine((data) => Boolean(data.designation || data.position), {
    message: 'Either designation or position is required',
    path: ['position'],
  });

export const bulkCreateEmployeesSchema = z.object({
  employees: z
    .array(createEmployeeSchema)
    .min(1, 'At least one employee record is required')
    .max(500, 'Cannot import more than 500 employees at once'),
});

export const exportEmployeesQuerySchema = listEmployeesQuerySchema
  .omit({ page: true, limit: true })
  .extend({
    ids: z.string().trim().optional(),
  });

export const updateEmployeeSchema = z
  .object({
    employeeCode: z.string().trim().toUpperCase().regex(EMPLOYEE_CODE_REGEX, EMPLOYEE_CODE_ERROR).optional(),
    employeeId: z.string().trim().toUpperCase().regex(EMPLOYEE_CODE_REGEX, EMPLOYEE_CODE_ERROR).optional(),
    firstName: z.string().trim().min(1).optional(),
    lastName: z.string().trim().optional(),
    fullName: z.string().trim().min(2).optional(),
    email: z.string().trim().email('Please provide a valid email address').toLowerCase().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters long').optional(),
    phone: z.string().trim().optional(),
    department: z.string().trim().min(1).optional(),
    designation: z.string().trim().min(1).optional(),
    position: z.string().trim().min(1).optional(),
    status: z.enum(EMPLOYEE_STATUS_VALUES).optional(),
    isActive: z.boolean().optional(),
    type: z.enum(EMPLOYMENT_TYPE_VALUES).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPE_VALUES).optional(),
    location: z.string().trim().min(1).optional(),
    avatar: z.string().trim().optional(),
    role: z.enum(ALL_ROLES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one employee field must be provided for update',
  });

export type ListEmployeesQuery = z.infer<typeof listEmployeesQuerySchema>;
export type ExportEmployeesQuery = z.infer<typeof exportEmployeesQuerySchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type BulkCreateEmployeesInput = z.infer<typeof bulkCreateEmployeesSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
