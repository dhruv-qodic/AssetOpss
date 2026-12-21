import type { Role } from '@/types/auth';
import type {
  CreateEmployeeInput,
  Employee,
  EmployeeSortOption,
  EmployeeStats,
  EmployeeStatus,
  EmployeeType,
  UpdateEmployeeInput,
} from '@/types/employee';
import { apiClient } from './apiClient';
import type { ApiPaginatedResponsePayload, ApiPaginationMeta } from './assetService';
import type { ApiResponsePayload } from './authService';

export interface ApiEmployee {
  id: string;
  employeeCode: string;
  employeeId?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  position?: string;
  role: string;
  status?: EmployeeStatus;
  isActive: boolean;
  type?: EmployeeType;
  employmentType?: EmployeeType;
  location?: string;
  avatar?: string;
  activeAllocationsCount?: number;
  assignedAssets?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ListEmployeesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  department?: string;
  location?: string;
  role?: string;
  sortBy?: EmployeeSortOption;
}

export interface BulkCreateEmployeesResponseData {
  createdCount: number;
  skippedCount: number;
  created: ApiEmployee[];
  skipped: Array<{ email: string; employeeCode?: string; reason: string }>;
}

export interface ExportEmployeesQueryParams
  extends Omit<ListEmployeesQueryParams, 'page' | 'limit'> {
  ids?: string;
}

export function mapApiEmployeeToFrontendEmployee(apiEmp: ApiEmployee): Employee {
  const fullName = (apiEmp.fullName || '').trim();
  const nameParts = fullName ? fullName.split(/\s+/) : [];
  const firstName = apiEmp.firstName?.trim() || nameParts[0] || '';
  const lastName = apiEmp.lastName?.trim() ?? nameParts.slice(1).join(' ');

  const status: EmployeeStatus =
    apiEmp.status === 'active' || apiEmp.status === 'inactive' || apiEmp.status === 'terminated'
      ? apiEmp.status
      : apiEmp.isActive
        ? 'active'
        : 'inactive';

  const type: EmployeeType = apiEmp.type || apiEmp.employmentType || 'full-time';
  const normalizedRole = (apiEmp.role || 'EMPLOYEE').toUpperCase();
  const role: Role =
    normalizedRole === 'ADMIN' ||
      normalizedRole === 'MANAGER' ||
      normalizedRole === 'VIEWER' ||
      normalizedRole === 'EMPLOYEE'
      ? normalizedRole
      : 'EMPLOYEE';

  return {
    id: apiEmp.id,
    employeeId: apiEmp.employeeId || apiEmp.employeeCode,
    firstName,
    lastName,
    email: apiEmp.email,
    phone: apiEmp.phone || '',
    department: apiEmp.department || '',
    position: apiEmp.position || apiEmp.designation || '',
    role,
    status,
    type,
    location: apiEmp.location || 'Headquarters',
    assignedAssets: Array.isArray(apiEmp.assignedAssets) ? apiEmp.assignedAssets : [],
    avatar: apiEmp.avatar,
    createdAt: apiEmp.createdAt,
    updatedAt: apiEmp.updatedAt,
  };
}

export async function listEmployeesApi(params?: ListEmployeesQueryParams): Promise<{
  employees: Employee[];
  pagination?: ApiPaginationMeta;
}> {
  const { data } = await apiClient.get<ApiPaginatedResponsePayload<ApiEmployee[]>>('/employees', {
    params,
  });

  return {
    employees: data.data.map(mapApiEmployeeToFrontendEmployee),
    pagination: data.pagination,
  };
}

export async function fetchAllEmployeesApi(
  params?: Omit<ListEmployeesQueryParams, 'page' | 'limit'>,
): Promise<Employee[]> {
  const firstPage = await listEmployeesApi({ ...params, page: 1, limit: 100 });
  const allEmployees = [...firstPage.employees];
  const totalPages = firstPage.pagination?.totalPages ?? 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await listEmployeesApi({ ...params, page, limit: 100 });
    allEmployees.push(...nextPage.employees);
  }

  return allEmployees;
}

export async function exportEmployeesApi(
  params: ExportEmployeesQueryParams = {},
): Promise<Employee[]> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiEmployee[]>>('/employees/export', {
    params,
  });
  return Array.isArray(data.data) ? data.data.map(mapApiEmployeeToFrontendEmployee) : [];
}

export async function getEmployeeStatsApi(): Promise<EmployeeStats> {
  const { data } = await apiClient.get<ApiResponsePayload<EmployeeStats>>('/employees/stats');
  return data.data;
}

export async function getEmployeeByIdApi(idOrCode: string): Promise<Employee> {
  const { data } = await apiClient.get<ApiResponsePayload<ApiEmployee>>(
    `/employees/${encodeURIComponent(idOrCode)}`,
  );
  return mapApiEmployeeToFrontendEmployee(data.data);
}

export async function createEmployeeApi(input: CreateEmployeeInput): Promise<Employee> {
  const payload = {
    employeeId: input.employeeId?.trim() || undefined,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || '',
    department: input.department.trim(),
    position: input.position.trim(),
    status: input.status || 'active',
    type: input.type || 'full-time',
    location: input.location.trim(),
    avatar: input.avatar,
  };

  const { data } = await apiClient.post<ApiResponsePayload<ApiEmployee>>('/employees', payload);
  return mapApiEmployeeToFrontendEmployee(data.data);
}

export async function bulkCreateEmployeesApi(
  inputs: CreateEmployeeInput[],
): Promise<{
  createdCount: number;
  skippedCount: number;
  created: Employee[];
  skipped: Array<{ email: string; employeeCode?: string; reason: string }>;
}> {
  const employeesPayload = inputs.map((input) => ({
    employeeId: input.employeeId?.trim() || undefined,
    firstName: (input.firstName || input.name?.split(' ')[0] || 'Employee').trim(),
    lastName: (input.lastName || input.name?.split(' ').slice(1).join(' ') || '').trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || '',
    department: input.department.trim(),
    position: input.position.trim(),
    status: input.status || 'active',
    type: input.type || 'full-time',
    location: input.location.trim(),
    avatar: input.avatar,
  }));

  const { data } = await apiClient.post<ApiResponsePayload<BulkCreateEmployeesResponseData>>(
    '/employees/bulk',
    { employees: employeesPayload },
  );

  return {
    createdCount: data.data.createdCount,
    skippedCount: data.data.skippedCount,
    created: data.data.created.map(mapApiEmployeeToFrontendEmployee),
    skipped: data.data.skipped,
  };
}

export async function updateEmployeeApi(
  idOrCode: string,
  updates: Partial<UpdateEmployeeInput>,
): Promise<Employee> {
  const payload: Record<string, unknown> = {};

  if (updates.employeeId !== undefined) payload.employeeId = updates.employeeId.trim();
  if (updates.firstName !== undefined) payload.firstName = updates.firstName.trim();
  if (updates.lastName !== undefined) payload.lastName = updates.lastName.trim();
  if (updates.email !== undefined) payload.email = updates.email.trim().toLowerCase();
  if (updates.phone !== undefined) payload.phone = updates.phone.trim();
  if (updates.department !== undefined) payload.department = updates.department.trim();
  if (updates.position !== undefined) payload.position = updates.position.trim();
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.type !== undefined) payload.type = updates.type;
  if (updates.location !== undefined) payload.location = updates.location.trim();
  if (updates.avatar !== undefined) payload.avatar = updates.avatar;

  const { data } = await apiClient.patch<ApiResponsePayload<ApiEmployee>>(
    `/employees/${encodeURIComponent(idOrCode)}`,
    payload,
  );
  return mapApiEmployeeToFrontendEmployee(data.data);
}

export async function deleteEmployeeApi(idOrCode: string): Promise<Employee> {
  const { data } = await apiClient.delete<ApiResponsePayload<ApiEmployee>>(
    `/employees/${encodeURIComponent(idOrCode)}`,
  );
  return mapApiEmployeeToFrontendEmployee(data.data);
}
