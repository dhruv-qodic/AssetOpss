import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DEFAULT_LOCATIONS, type OrganizationListItem } from '@/constant/organization.constants';
import { useAssetStore } from './useAssetStore';
import { useEmployeeStore } from './useEmployeeStore';
import { useMaintenanceStore } from './useMaintenanceStore';
import { useActiveAllocationFilterStore } from './useActiveAllocationFilterStore';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

interface LocationState {
  locations: OrganizationListItem[];
  addLocation: (name: string) => OrganizationListItem;
  updateLocation: (id: string, newName: string) => boolean;
  deleteLocation: (id: string) => boolean;
  resetLocations: () => void;
  getLocationNames: () => string[];
  isLocationValid: (name: string) => boolean;
}

/**
 * @description: Zustand store managing office locations and cascading renames across assets and employees
 */
export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      locations: DEFAULT_LOCATIONS,

      addLocation: (name: string) => {
        const trimmed = name.trim();
        const newItem: OrganizationListItem = {
          id: `${STORE_CONSTANTS.LOCATION.ID_PREFIX}${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: trimmed,
          isNew: true,
        };

        set((state) => ({
          locations: [newItem, ...state.locations],
        }));

        return newItem;
      },

      updateLocation: (id: string, newName: string) => {
        const trimmed = newName.trim();
        const currentLocations = get().locations;
        const target = currentLocations.find((locationItem) => locationItem.id === id);

        if (!target) return false;
        const oldName = target.name;

        // 1. Update location in local store
        set((state) => ({
          locations: state.locations.map((item) =>
            item.id === id ? { ...item, name: trimmed } : item,
          ),
        }));

        // 2. Cascade changes across the system if name actually changed
        if (oldName.toLowerCase() !== trimmed.toLowerCase()) {
          // Update assets in useAssetStore
          useAssetStore.setState((state) => ({
            assets: state.assets.map((asset) =>
              asset.location === oldName ? { ...asset, location: trimmed } : asset,
            ),
            selectedAsset:
              state.selectedAsset && state.selectedAsset.location === oldName
                ? { ...state.selectedAsset, location: trimmed }
                : state.selectedAsset,
          }));

          // Update employees in useEmployeeStore
          useEmployeeStore.setState((state) => ({
            employees: state.employees.map((emp) =>
              emp.location === oldName ? { ...emp, location: trimmed } : emp,
            ),
            selectedEmployee:
              state.selectedEmployee && state.selectedEmployee.location === oldName
                ? { ...state.selectedEmployee, location: trimmed }
                : state.selectedEmployee,
            filters: {
              ...state.filters,
              location: state.filters.location === oldName ? trimmed : state.filters.location,
            },
          }));

          // Update maintenance tickets in useMaintenanceStore
          useMaintenanceStore.setState((state) => ({
            tickets: state.tickets.map((ticket) =>
              ticket.assetLocation === oldName ? { ...ticket, assetLocation: trimmed } : ticket,
            ),
          }));

          // Update filter stores
          useActiveAllocationFilterStore.setState((state) => ({
            selectedLocations: state.selectedLocations.map((loc) =>
              loc === oldName ? trimmed : loc,
            ),
          }));
        }

        return true;
      },

      deleteLocation: (id: string) => {
        const currentLocations = get().locations;
        const target = currentLocations.find((locationItem) => locationItem.id === id);
        if (!target) return false;
        const deletedName = target.name;

        // 1. Remove from locations list
        set((state) => ({
          locations: state.locations.filter((item) => item.id !== id),
        }));

        // 2. Remove deleted location from active filter stores
        useActiveAllocationFilterStore.setState((state) => ({
          selectedLocations: state.selectedLocations.filter((loc) => loc !== deletedName),
        }));

        useEmployeeStore.setState((state) => ({
          filters: {
            ...state.filters,
            location:
              state.filters.location === deletedName
                ? STORE_CONSTANTS.LOCATION.ALL_FILTER
                : state.filters.location,
          },
        }));

        return true;
      },

      resetLocations: () => {
        set({ locations: DEFAULT_LOCATIONS });
      },

      getLocationNames: () => {
        return get().locations.map((locationItem) => locationItem.name);
      },

      isLocationValid: (name: string) => {
        if (!name || typeof name !== 'string') return false;
        const lower = name.trim().toLowerCase();
        return get().locations.some((locationItem) => locationItem.name.toLowerCase() === lower);
      },
    }),
    {
      name: STORE_CONSTANTS.LOCATION.STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useLocationStore;
