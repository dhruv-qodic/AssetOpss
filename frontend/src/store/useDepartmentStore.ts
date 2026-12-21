import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DEFAULT_DEPARTMENTS, type OrganizationListItem } from '@/constant/organization.constants';
import { useEmployeeStore } from './useEmployeeStore';
import { useAssetStore } from './useAssetStore';
import { useAssetFilterStore } from './useAssetFilterStore';
import { useActiveAllocationFilterStore } from './useActiveAllocationFilterStore';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

interface DepartmentState {
  departments: OrganizationListItem[];
  addDepartment: (name: string) => OrganizationListItem;
  updateDepartment: (id: string, newName: string) => boolean;
  deleteDepartment: (id: string) => boolean;
  resetDepartments: () => void;
  getDepartmentNames: () => string[];
  isDepartmentValid: (name: string) => boolean;
}

/**
 * @description: Zustand store managing company departments and cascading renames across employees and assets
 */
export const useDepartmentStore = create<DepartmentState>()(
  persist(
    (set, get) => ({
      departments: DEFAULT_DEPARTMENTS,

      addDepartment: (name: string) => {
        const trimmed = name.trim();
        const newItem: OrganizationListItem = {
          id: `${STORE_CONSTANTS.DEPARTMENT.ID_PREFIX}${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: trimmed,
          isNew: true,
        };

        set((state) => ({
          departments: [newItem, ...state.departments],
        }));

        return newItem;
      },

      updateDepartment: (id: string, newName: string) => {
        const trimmed = newName.trim();
        const currentDepartments = get().departments;
        const target = currentDepartments.find((departmentItem) => departmentItem.id === id);

        if (!target) return false;
        const oldName = target.name;

        // 1. Update department in local store
        set((state) => ({
          departments: state.departments.map((item) =>
            item.id === id ? { ...item, name: trimmed } : item,
          ),
        }));

        // 2. Cascade changes across the system if name actually changed
        if (oldName.toLowerCase() !== trimmed.toLowerCase()) {
          // Update employees in useEmployeeStore
          useEmployeeStore.setState((state) => ({
            employees: state.employees.map((emp) =>
              emp.department === oldName ? { ...emp, department: trimmed } : emp,
            ),
            selectedEmployee:
              state.selectedEmployee && state.selectedEmployee.department === oldName
                ? { ...state.selectedEmployee, department: trimmed }
                : state.selectedEmployee,
            filters: {
              ...state.filters,
              department: state.filters.department === oldName ? trimmed : state.filters.department,
            },
          }));

          // Update assets assignedTo department in useAssetStore
          useAssetStore.setState((state) => ({
            assets: state.assets.map((asset) => {
              if (asset.assignedTo && asset.assignedTo.department === oldName) {
                return {
                  ...asset,
                  assignedTo: {
                    ...asset.assignedTo,
                    department: trimmed,
                  },
                };
              }
              return asset;
            }),
            selectedAsset:
              state.selectedAsset?.assignedTo &&
              state.selectedAsset.assignedTo.department === oldName
                ? {
                    ...state.selectedAsset,
                    assignedTo: {
                      ...state.selectedAsset.assignedTo,
                      department: trimmed,
                    },
                  }
                : state.selectedAsset,
          }));

          // Update filter stores
          useAssetFilterStore.setState((state) => ({
            selectedDepartments: state.selectedDepartments.map((dept) =>
              dept === oldName ? trimmed : dept,
            ),
          }));

          useActiveAllocationFilterStore.setState((state) => ({
            selectedDepartments: state.selectedDepartments.map((dept) =>
              dept === oldName ? trimmed : dept,
            ),
          }));
        }

        return true;
      },

      deleteDepartment: (id: string) => {
        const currentDepartments = get().departments;
        const target = currentDepartments.find((departmentItem) => departmentItem.id === id);
        if (!target) return false;
        const deletedName = target.name;

        // 1. Remove from departments list
        set((state) => ({
          departments: state.departments.filter((item) => item.id !== id),
        }));

        // 2. Remove deleted department from active filter stores
        useAssetFilterStore.setState((state) => ({
          selectedDepartments: state.selectedDepartments.filter((dept) => dept !== deletedName),
        }));

        useActiveAllocationFilterStore.setState((state) => ({
          selectedDepartments: state.selectedDepartments.filter((dept) => dept !== deletedName),
        }));

        useEmployeeStore.setState((state) => ({
          filters: {
            ...state.filters,
            department:
              state.filters.department === deletedName
                ? STORE_CONSTANTS.DEPARTMENT.ALL_FILTER
                : state.filters.department,
          },
        }));

        return true;
      },

      resetDepartments: () => {
        set({ departments: DEFAULT_DEPARTMENTS });
      },

      getDepartmentNames: () => {
        return get().departments.map((departmentItem) => departmentItem.name);
      },

      isDepartmentValid: (name: string) => {
        if (!name || typeof name !== 'string') return false;
        const lower = name.trim().toLowerCase();
        return get().departments.some(
          (departmentItem) => departmentItem.name.toLowerCase() === lower,
        );
      },
    }),
    {
      name: STORE_CONSTANTS.DEPARTMENT.STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useDepartmentStore;
