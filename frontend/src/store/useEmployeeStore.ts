import { create } from 'zustand';
import type { Role } from '@/types/auth';
import type {
  Employee,
  EmployeeStatus,
  EmployeeType,
  EmployeeSortOption,
  EmployeeFilters,
  CreateEmployeeInput,
  UpdateEmployeeInput,
  EmployeeStats,
} from '@/types/employee';
import { DEFAULT_EMPLOYEE_FILTERS } from '@/constant/employee.constants';
import { useActivityStore } from './useActivityStore';
import { validateSessionForAction } from '@/utils/session';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';
import { extractApiErrorMessage, getAccessToken } from '@/services/apiClient';
import {
  bulkCreateEmployeesApi,
  createEmployeeApi,
  deleteEmployeeApi,
  fetchAllEmployeesApi,
  getEmployeeByIdApi,
  updateEmployeeApi,
  type ListEmployeesQueryParams,
} from '@/services/employeeService';

const LEGACY_EMPLOYEE_STORAGE_KEYS = [
  STORE_CONSTANTS.EMPLOYEE.STORAGE_KEY,
  'assetops_employees_store',
  'assetops_employees',
  'employees',
];

function clearLegacyEmployeeLocalStorage(): void {
  if (typeof window === 'undefined') return;
  for (const key of LEGACY_EMPLOYEE_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }
}

clearLegacyEmployeeLocalStorage();

interface EmployeeStoreState {
  employees: Employee[];
  filters: EmployeeFilters;
  isLoading: boolean;
  error: string | null;
  selectedEmployee: Employee | null;

  // Modal dialog states
  isAddModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  isViewModalOpen: boolean;
  isImportModalOpen: boolean;

  // State actions
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchEmployees: (params?: Omit<ListEmployeesQueryParams, 'page' | 'limit'>) => Promise<Employee[]>;
  fetchEmployeeById: (idOrCode: string) => Promise<Employee | undefined>;
  reloadEmployees: () => Promise<void>;

  // Filter & Pagination actions
  setSearch: (search: string) => void;
  setRole: (role: Role | 'All') => void;
  setStatus: (status: EmployeeStatus | 'All') => void;
  setType: (type: EmployeeType | 'All') => void;
  setDepartment: (department: string) => void;
  setLocation: (location: string) => void;
  setSortBy: (sortBy: EmployeeSortOption) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  resetFilters: () => void;

  // API-backed async CRUD actions
  createEmployee: (data: CreateEmployeeInput) => Promise<Employee>;
  updateEmployeeAsync: (id: string, updates: Partial<UpdateEmployeeInput>) => Promise<Employee | null>;
  deleteEmployeeAsync: (id: string) => Promise<boolean>;
  bulkAddEmployeesAsync: (inputs: CreateEmployeeInput[]) => Promise<{
    createdCount: number;
    skippedCount: number;
    created: Employee[];
    skipped: Array<{ email: string; employeeCode?: string; reason: string }>;
  }>;

  // In-memory CRUD actions
  addEmployee: (data: CreateEmployeeInput) => Employee;
  updateEmployee: (id: string, updates: Partial<UpdateEmployeeInput>) => boolean;
  deleteEmployee: (id: string) => boolean;
  bulkAddEmployees: (inputs: CreateEmployeeInput[]) => number;

  // Asset allocation helpers
  assignAssetToEmployee: (employeeId: string, assetId: string) => boolean;
  unassignAssetFromEmployee: (employeeId: string, assetId: string) => boolean;

  // Query helpers
  getFilteredEmployees: () => {
    paginatedEmployees: Employee[];
    totalFiltered: number;
    totalPages: number;
    startIndex: number;
    endIndex: number;
  };
  getStats: () => EmployeeStats;
  getEmployeeById: (id: string) => Employee | undefined;

  // Modal actions
  openAddModal: () => void;
  openEditModal: (employee: Employee) => void;
  openDeleteModal: (employee: Employee) => void;
  openViewModal: (employee: Employee) => void;
  openImportModal: () => void;
  closeModals: () => void;
}

/**
 * @description: In-memory Zustand store managing company employees via backend REST APIs (no localStorage persistence)
 */
export const useEmployeeStore = create<EmployeeStoreState>()((set, get) => ({
      employees: [],
      filters: DEFAULT_EMPLOYEE_FILTERS,
      isLoading: false,
      error: null,
      selectedEmployee: null,

      isAddModalOpen: false,
      isEditModalOpen: false,
      isDeleteModalOpen: false,
      isViewModalOpen: false,
      isImportModalOpen: false,

      // State Actions
      setIsLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),

      fetchEmployees: async (params) => {
        if (!getAccessToken()) {
          return get().employees;
        }

        set({ isLoading: true, error: null });
        try {
          const employees = await fetchAllEmployeesApi(params);
          set({ employees, isLoading: false, error: null });
          return employees;
        } catch (err) {
          const message = extractApiErrorMessage(
            err,
            STORE_CONSTANTS.EMPLOYEE.ERRORS.RELOAD_FAILED,
          );
          set({ isLoading: false, error: message });
          return get().employees;
        }
      },

      fetchEmployeeById: async (idOrCode) => {
        if (!idOrCode || !getAccessToken()) {
          return get().getEmployeeById(idOrCode);
        }

        try {
          const employee = await getEmployeeByIdApi(idOrCode);
          set((state) => {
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
        } catch {
          return get().getEmployeeById(idOrCode);
        }
      },

      reloadEmployees: async () => {
        await get().fetchEmployees();
      },

      // Filter Actions
      setSearch: (search) =>
        set((state) => ({
          filters: { ...state.filters, search, page: 1 },
        })),

      setRole: (role) =>
        set((state) => ({
          filters: { ...state.filters, role, page: 1 },
        })),

      setStatus: (status) =>
        set((state) => ({
          filters: { ...state.filters, status, page: 1 },
        })),

      setType: (type) =>
        set((state) => ({
          filters: { ...state.filters, type, page: 1 },
        })),

      setDepartment: (department) =>
        set((state) => ({
          filters: { ...state.filters, department, page: 1 },
        })),

      setLocation: (location) =>
        set((state) => ({
          filters: { ...state.filters, location, page: 1 },
        })),

      setSortBy: (sortBy) =>
        set((state) => ({
          filters: { ...state.filters, sortBy, page: 1 },
        })),

      setPage: (page) =>
        set((state) => ({
          filters: { ...state.filters, page },
        })),

      setPageSize: (pageSize) =>
        set((state) => ({
          filters: { ...state.filters, pageSize, page: 1 },
        })),

      resetFilters: () =>
        set((state) => ({
          filters: {
            ...DEFAULT_EMPLOYEE_FILTERS,
            role: state.filters.role ?? DEFAULT_EMPLOYEE_FILTERS.role,
          },
        })),

      // API-backed Async CRUD Actions
      createEmployee: async (data) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.CREATE_EMPLOYEE)) {
          throw new Error('Session expired. Please sign in again.');
        }

        const created = await createEmployeeApi(data);
        set((state) => ({
          employees: [created, ...state.employees],
          error: null,
        }));
        return created;
      },

      updateEmployeeAsync: async (id, updates) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_EMPLOYEE)) {
          return null;
        }

        const updated = await updateEmployeeApi(id, updates);
        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id || employee.employeeId === id || employee.id === updated.id
              ? updated
              : employee,
          ),
          selectedEmployee:
            state.selectedEmployee &&
            (state.selectedEmployee.id === id ||
              state.selectedEmployee.employeeId === id ||
              state.selectedEmployee.id === updated.id)
              ? updated
              : state.selectedEmployee,
          error: null,
        }));
        return updated;
      },

      deleteEmployeeAsync: async (id) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DELETE_EMPLOYEE)) {
          return false;
        }

        const deactivated = await deleteEmployeeApi(id);
        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id || employee.employeeId === id || employee.id === deactivated.id
              ? deactivated
              : employee,
          ),
          selectedEmployee:
            state.selectedEmployee &&
            (state.selectedEmployee.id === id || state.selectedEmployee.employeeId === id)
              ? null
              : state.selectedEmployee,
          error: null,
        }));
        return true;
      },

      bulkAddEmployeesAsync: async (inputs) => {
        const { SHARED } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.CREATE_EMPLOYEE)) {
          return { createdCount: 0, skippedCount: inputs.length, created: [], skipped: [] };
        }

        const result = await bulkCreateEmployeesApi(inputs);
        if (result.created.length > 0) {
          set((state) => ({
            employees: [...result.created, ...state.employees],
            error: null,
          }));
        }
        return result;
      },

      // CRUD Actions
      addEmployee: (data) => {
        const { SHARED, EMPLOYEE } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.CREATE_EMPLOYEE)) {
          return null as unknown as Employee;
        }

        const now = new Date().toISOString();
        const firstName = data.firstName || data.name?.split(' ')[0] || EMPLOYEE.DEFAULT_FIRST_NAME;
        const lastName = data.lastName || data.name?.split(' ').slice(1).join(' ') || '';
        const newEmpIdNum = get().employees.length + EMPLOYEE.CODE_OFFSET;
        const employeeId = data.employeeId || `${EMPLOYEE.CODE_PREFIX}${newEmpIdNum}`;

        const newEmployee: Employee = {
          id: `${EMPLOYEE.ID_PREFIX}${crypto.randomUUID()}`,
          employeeId,
          firstName,
          lastName,
          email: data.email,
          phone: data.phone || '',
          department: data.department,
          position: data.position,
          status: data.status,
          type: data.type,
          location: data.location,
          avatar:
            data.avatar ||
            `${EMPLOYEE.AVATAR_BASE_URL}${encodeURIComponent(`${firstName}${lastName}`)}`,
          assignedAssets: [],
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          employees: [newEmployee, ...state.employees],
        }));

        useActivityStore.getState().logActivity({
          type: EMPLOYEE.ACTION_TYPES.CREATED,
          category: SHARED.CATEGORIES.EMPLOYEE,
          actionType: EMPLOYEE.ACTION_TYPES.ONBOARDED,
          action: EMPLOYEE.ACTIVITY_ACTIONS.ONBOARDED,
          title: EMPLOYEE.MESSAGES.ONBOARD_TITLE(firstName, lastName, data.department),
          description: EMPLOYEE.MESSAGES.ONBOARD_DESCRIPTION(
            employeeId,
            firstName,
            lastName,
            data.position,
          ),
          entityName: `${firstName} ${lastName} (${employeeId})`,
          entityId: employeeId,
          entityType: SHARED.ENTITY_TYPES.EMPLOYEE,
          actor: { ...SHARED.ACTORS.HR_OBJECT },
          department: data.department,
          location: data.location,
          statusBadge: {
            label: EMPLOYEE.BADGES.ONBOARDED,
            variant: SHARED.BADGE_VARIANTS.EMERALD,
          },
          badge: EMPLOYEE.BADGES.ONBOARDED,
          badgeClass: SHARED.BADGE_CLASSES.EMERALD,
          metadata: {
            [EMPLOYEE.METADATA_KEYS.POSITION]: data.position,
            [EMPLOYEE.METADATA_KEYS.WORK_TYPE]: data.type,
            [EMPLOYEE.METADATA_KEYS.MANAGER]: SHARED.ACTORS.STAFF_DIRECTORATE,
            [EMPLOYEE.METADATA_KEYS.EMAIL]: data.email,
          },
        });

        return newEmployee;
      },

      updateEmployee: (id, updates) => {
        const { SHARED, EMPLOYEE } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.UPDATE_EMPLOYEE)) {
          return false;
        }

        const currentEmployee = get().employees.find(
          (employee) => employee.id === id || employee.employeeId === id,
        );

        if (!currentEmployee) {
          return false;
        }

        const updatedEmployee: Employee = {
          ...currentEmployee,
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id || employee.employeeId === id ? updatedEmployee : employee,
          ),
          selectedEmployee:
            state.selectedEmployee &&
            (state.selectedEmployee.id === id || state.selectedEmployee.employeeId === id)
              ? updatedEmployee
              : state.selectedEmployee,
        }));

        useActivityStore.getState().logActivity({
          type: EMPLOYEE.ACTION_TYPES.UPDATED,
          category: SHARED.CATEGORIES.EMPLOYEE,
          actionType: EMPLOYEE.ACTION_TYPES.UPDATED,
          action: EMPLOYEE.ACTIVITY_ACTIONS.PROFILE_UPDATED,
          title: EMPLOYEE.MESSAGES.UPDATE_TITLE(
            updatedEmployee.firstName,
            updatedEmployee.lastName,
          ),
          description: EMPLOYEE.MESSAGES.UPDATE_DESCRIPTION(
            updatedEmployee.employeeId,
            updatedEmployee.position,
            updatedEmployee.department,
          ),
          entityName: `${updatedEmployee.firstName} ${updatedEmployee.lastName} (${updatedEmployee.employeeId})`,
          entityId: updatedEmployee.employeeId,
          entityType: SHARED.ENTITY_TYPES.EMPLOYEE,
          actor: { ...SHARED.ACTORS.HR_OBJECT },
          department: updatedEmployee.department,
          location: updatedEmployee.location,
          statusBadge: { label: EMPLOYEE.BADGES.UPDATED, variant: SHARED.BADGE_VARIANTS.PURPLE },
          badge: EMPLOYEE.BADGES.UPDATED,
          badgeClass: SHARED.BADGE_CLASSES.SLATE,
        });

        return true;
      },

      deleteEmployee: (id) => {
        const { SHARED, EMPLOYEE } = STORE_CONSTANTS;
        if (!validateSessionForAction(SHARED.SESSION_ACTIONS.DELETE_EMPLOYEE)) {
          return false;
        }

        const currentEmployee = get().employees.find(
          (employee) => employee.id === id || employee.employeeId === id,
        );
        if (!currentEmployee) {
          return false;
        }

        set((state) => {
          const filtered = state.employees.filter(
            (employee) => employee.id !== id && employee.employeeId !== id,
          );
          const newTotalPages = Math.max(1, Math.ceil(filtered.length / state.filters.pageSize));
          const newPage = Math.min(state.filters.page, newTotalPages);

          return {
            employees: filtered,
            selectedEmployee:
              state.selectedEmployee?.id === id || state.selectedEmployee?.employeeId === id
                ? null
                : state.selectedEmployee,
            filters: { ...state.filters, page: newPage },
          };
        });

        useActivityStore.getState().logActivity({
          type: EMPLOYEE.ACTION_TYPES.DELETED,
          category: SHARED.CATEGORIES.EMPLOYEE,
          actionType: EMPLOYEE.ACTION_TYPES.OFFBOARDED,
          action: EMPLOYEE.ACTIVITY_ACTIONS.REMOVED,
          title: EMPLOYEE.MESSAGES.OFFBOARD_TITLE(
            currentEmployee.firstName,
            currentEmployee.lastName,
          ),
          description: EMPLOYEE.MESSAGES.OFFBOARD_DESCRIPTION(currentEmployee.employeeId),
          entityName: `${currentEmployee.firstName} ${currentEmployee.lastName} (${currentEmployee.employeeId})`,
          entityId: currentEmployee.employeeId,
          entityType: SHARED.ENTITY_TYPES.EMPLOYEE,
          actor: { ...SHARED.ACTORS.HR_OBJECT },
          department: currentEmployee.department,
          location: currentEmployee.location,
          statusBadge: { label: EMPLOYEE.BADGES.REMOVED, variant: SHARED.BADGE_VARIANTS.ROSE },
          badge: EMPLOYEE.BADGES.REMOVED,
          badgeClass: SHARED.BADGE_CLASSES.ROSE,
        });

        return true;
      },

      bulkAddEmployees: (newItems) => {
        const { SHARED, EMPLOYEE } = STORE_CONSTANTS;
        const now = new Date().toISOString();
        const formatted: Employee[] = newItems.map((item) => {
          const firstName =
            item.firstName || item.name?.split(' ')[0] || EMPLOYEE.DEFAULT_FIRST_NAME;
          const lastName = item.lastName || item.name?.split(' ').slice(1).join(' ') || '';
          return {
            id: `${EMPLOYEE.ID_PREFIX}${crypto.randomUUID()}`,
            employeeId: item.employeeId || `${EMPLOYEE.CODE_PREFIX}${crypto.randomUUID()}`,
            firstName,
            lastName,
            email: item.email,
            phone: item.phone || '',
            department: item.department,
            position: item.position,
            status: item.status,
            type: item.type,
            location: item.location,
            avatar:
              item.avatar ||
              `${EMPLOYEE.AVATAR_BASE_URL}${encodeURIComponent(`${firstName}${lastName}`)}`,
            assignedAssets: [],
            createdAt: now,
            updatedAt: now,
          };
        });

        set((state) => ({
          employees: [...formatted, ...state.employees],
        }));

        useActivityStore.getState().logActivity({
          type: EMPLOYEE.ACTION_TYPES.CREATED,
          category: SHARED.CATEGORIES.EMPLOYEE,
          actionType: EMPLOYEE.ACTION_TYPES.ONBOARDED,
          action: EMPLOYEE.ACTIVITY_ACTIONS.ONBOARDED,
          title: EMPLOYEE.ACTIVITY_ACTIONS.BULK_TITLE,
          description: EMPLOYEE.MESSAGES.BULK_DESCRIPTION(newItems.length),
          entityName: EMPLOYEE.MESSAGES.BULK_ENTITY_NAME(newItems.length),
          entityId: `${EMPLOYEE.BULK_ID_PREFIX}${newItems.length}`,
          entityType: SHARED.ENTITY_TYPES.EMPLOYEE,
          actor: SHARED.ACTORS.HR_OPERATIONS,
          department: SHARED.HR_DEPARTMENT,
          statusBadge: {
            label: EMPLOYEE.BADGES.ONBOARDED,
            variant: SHARED.BADGE_VARIANTS.EMERALD,
          },
          badge: EMPLOYEE.BADGES.ONBOARDED,
          badgeClass: SHARED.BADGE_CLASSES.EMERALD,
        });

        return formatted.length;
      },

      assignAssetToEmployee: (employeeId, assetId) => {
        let success = false;
        set((state) => {
          const newEmployees = state.employees.map((emp) => {
            if (emp.id === employeeId || emp.employeeId === employeeId) {
              const currentAssets = emp.assignedAssets;
              if (!currentAssets.includes(assetId)) {
                success = true;
                return {
                  ...emp,
                  assignedAssets: [...currentAssets, assetId],
                  updatedAt: new Date().toISOString(),
                };
              }
            }
            return emp;
          });
          return { employees: newEmployees };
        });
        return success;
      },

      unassignAssetFromEmployee: (employeeId, assetId) => {
        let success = false;
        set((state) => {
          const newEmployees = state.employees.map((emp) => {
            if (emp.id === employeeId || emp.employeeId === employeeId) {
              const currentAssets = emp.assignedAssets;
              if (currentAssets.includes(assetId)) {
                success = true;
                return {
                  ...emp,
                  assignedAssets: currentAssets.filter(
                    (assignedAssetId) => assignedAssetId !== assetId,
                  ),
                  updatedAt: new Date().toISOString(),
                };
              }
            }
            return emp;
          });
          return { employees: newEmployees };
        });
        return success;
      },

      // Query Helpers
      getFilteredEmployees: () => {
        const { employees, filters } = get();
        const { search, role, status, type, department, location, sortBy, page, pageSize } = filters;

        let filtered = [...employees];

        // 0. Role Tab Filter
        if (role && role !== STORE_CONSTANTS.SHARED.ALL_FILTER) {
          filtered = filtered.filter((emp) => (emp.role || 'EMPLOYEE') === role);
        }

        // 1. Text Search (name, employeeId, email, position, department)
        if (search.trim()) {
          const query = search.trim().toLowerCase();
          filtered = filtered.filter((emp) => {
            const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
            const matchName = fullName.includes(query);
            const matchId = emp.employeeId.toLowerCase().includes(query);
            const matchEmail = emp.email.toLowerCase().includes(query);
            const matchPosition = emp.position.toLowerCase().includes(query);
            const matchDept = emp.department.toLowerCase().includes(query);

            return matchName || matchId || matchEmail || matchPosition || matchDept;
          });
        }

        // 2. Status Filter
        if (status !== STORE_CONSTANTS.SHARED.ALL_FILTER) {
          filtered = filtered.filter((employee) => employee.status === status);
        }

        // 3. Type Filter
        if (type && type !== STORE_CONSTANTS.SHARED.ALL_FILTER) {
          filtered = filtered.filter((employee) => employee.type === type);
        }

        // 3. Department Filter
        if (department !== STORE_CONSTANTS.SHARED.ALL_FILTER) {
          filtered = filtered.filter((employee) => employee.department === department);
        }

        // 4. Location Filter
        if (location !== STORE_CONSTANTS.SHARED.ALL_FILTER) {
          filtered = filtered.filter((employee) => employee.location === location);
        }

        // 5. Sorting
        const { SORT_OPTIONS } = STORE_CONSTANTS.EMPLOYEE;
        filtered.sort((firstEmployee, secondEmployee) => {
          const nameA = `${firstEmployee.firstName} ${firstEmployee.lastName}`;
          const nameB = `${secondEmployee.firstName} ${secondEmployee.lastName}`;

          switch (sortBy) {
            case SORT_OPTIONS.NAME_ASC:
              return nameA.localeCompare(nameB);
            case SORT_OPTIONS.NAME_DESC:
              return nameB.localeCompare(nameA);
            case SORT_OPTIONS.EMPLOYEE_ID_ASC:
              return firstEmployee.employeeId.localeCompare(secondEmployee.employeeId, undefined, {
                numeric: true,
              });
            case SORT_OPTIONS.EMPLOYEE_ID_DESC:
              return secondEmployee.employeeId.localeCompare(firstEmployee.employeeId, undefined, {
                numeric: true,
              });
            case SORT_OPTIONS.DATE_CREATED_DESC:
              return (
                new Date(secondEmployee.createdAt).getTime() -
                new Date(firstEmployee.createdAt).getTime()
              );
            case SORT_OPTIONS.RECENTLY_ADDED:
            default:
              return (
                new Date(secondEmployee.createdAt).getTime() -
                new Date(firstEmployee.createdAt).getTime()
              );
          }
        });

        const totalFiltered = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
        const safePage = Math.min(page, totalPages);
        const startIndex = (safePage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalFiltered);
        const paginatedEmployees = filtered.slice(startIndex, endIndex);

        return {
          paginatedEmployees,
          totalFiltered,
          totalPages,
          startIndex: totalFiltered === 0 ? 0 : startIndex + 1,
          endIndex,
        };
      },

      getStats: () => {
        const { employees: allEmployees, filters } = get();
        const employees =
          filters.role && filters.role !== STORE_CONSTANTS.SHARED.ALL_FILTER
            ? allEmployees.filter((emp) => (emp.role || 'EMPLOYEE') === filters.role)
            : allEmployees;
        const byDepartment: Record<string, number> = {};
        const byType: Record<string, number> = {};
        const byLocation: Record<string, number> = {};

        employees.forEach((emp) => {
          byDepartment[emp.department] = (byDepartment[emp.department] || 0) + 1;
          byType[emp.type] = (byType[emp.type] || 0) + 1;
          byLocation[emp.location] = (byLocation[emp.location] || 0) + 1;
        });

        const { STATUSES } = STORE_CONSTANTS.EMPLOYEE;
        return {
          totalEmployees: employees.length,
          active: employees.filter((employee) => employee.status === STATUSES.ACTIVE).length,
          inactive: employees.filter((employee) => employee.status === STATUSES.INACTIVE).length,
          terminated: employees.filter((employee) => employee.status === STATUSES.TERMINATED)
            .length,
          byDepartment,
          byType,
          byLocation,
        };
      },

      getEmployeeById: (id) => {
        return get().employees.find((employee) => employee.id === id || employee.employeeId === id);
      },

      // Modal Actions
      openAddModal: () => set({ isAddModalOpen: true, selectedEmployee: null }),
      openEditModal: (employee) => set({ isEditModalOpen: true, selectedEmployee: employee }),
      openDeleteModal: (employee) => set({ isDeleteModalOpen: true, selectedEmployee: employee }),
      openViewModal: (employee) => set({ isViewModalOpen: true, selectedEmployee: employee }),
      openImportModal: () => set({ isImportModalOpen: true }),
      closeModals: () =>
        set({
          isAddModalOpen: false,
          isEditModalOpen: false,
          isDeleteModalOpen: false,
          isViewModalOpen: false,
          isImportModalOpen: false,
          selectedEmployee: null,
        }),
    }));
