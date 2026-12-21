import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateEmployeeInput, UpdateEmployeeInput } from '@/types/employee';
import {
  bulkCreateEmployeesApi,
  createEmployeeApi,
  deleteEmployeeApi,
  fetchAllEmployeesApi,
  getEmployeeByIdApi,
  getEmployeeStatsApi,
  updateEmployeeApi,
  type ListEmployeesQueryParams,
} from '@/services/employeeService';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';

export const EMPLOYEE_QUERY_KEYS = {
  all: ['employees'] as const,
  list: (params?: ListEmployeesQueryParams) => ['employees', 'list', params ?? {}] as const,
  stats: ['employees', 'stats'] as const,
  detail: (idOrCode: string) => ['employees', 'detail', idOrCode] as const,
};

export function useEmployeesQuery(params?: Omit<ListEmployeesQueryParams, 'page' | 'limit'>) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);
  const canViewEmployees = Boolean(
    accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER'),
  );

  return useQuery({
    queryKey: EMPLOYEE_QUERY_KEYS.list(params),
    queryFn: async () => {
      const employees = await fetchAllEmployeesApi(params);
      useEmployeeStore.setState({ employees, isLoading: false, error: null });
      return employees;
    },
    enabled: canViewEmployees,
  });
}

export function useEmployeeStatsQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);
  const canViewEmployees = Boolean(
    accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER'),
  );

  return useQuery({
    queryKey: EMPLOYEE_QUERY_KEYS.stats,
    queryFn: () => getEmployeeStatsApi(),
    enabled: canViewEmployees,
  });
}

export function useEmployeeDetailQuery(idOrCode: string) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);
  const canViewEmployees = Boolean(
    accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER'),
  );

  return useQuery({
    queryKey: EMPLOYEE_QUERY_KEYS.detail(idOrCode),
    queryFn: async () => {
      const employee = await getEmployeeByIdApi(idOrCode);
      useEmployeeStore.setState((state) => {
        const exists = state.employees.some(
          (item) => item.id === employee.id || item.employeeId === employee.employeeId,
        );
        return {
          employees: exists
            ? state.employees.map((item) =>
                item.id === employee.id || item.employeeId === employee.employeeId
                  ? employee
                  : item,
              )
            : [employee, ...state.employees],
        };
      });
      return employee;
    },
    enabled: Boolean(canViewEmployees && idOrCode),
  });
}

export function useCreateEmployeeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => createEmployeeApi(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EMPLOYEE_QUERY_KEYS.all });
    },
  });
}

export function useBulkCreateEmployeesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inputs: CreateEmployeeInput[]) => bulkCreateEmployeesApi(inputs),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EMPLOYEE_QUERY_KEYS.all });
    },
  });
}

export function useUpdateEmployeeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<UpdateEmployeeInput> }) =>
      updateEmployeeApi(id, updates),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: EMPLOYEE_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: EMPLOYEE_QUERY_KEYS.detail(updated.id) });
    },
  });
}

export function useDeleteEmployeeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteEmployeeApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EMPLOYEE_QUERY_KEYS.all });
    },
  });
}
