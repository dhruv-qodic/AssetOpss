import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DEFAULT_CATEGORIES, type OrganizationListItem } from '@/constant/organization.constants';
import { useAssetStore } from './useAssetStore';
import { useMaintenanceStore } from './useMaintenanceStore';
import { useAssetFilterStore } from './useAssetFilterStore';
import { useActiveAllocationFilterStore } from './useActiveAllocationFilterStore';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

interface CategoryState {
  categories: OrganizationListItem[];
  addCategory: (name: string) => OrganizationListItem;
  updateCategory: (id: string, newName: string) => boolean;
  deleteCategory: (id: string) => boolean;
  resetCategories: () => void;
  getCategoryNames: () => string[];
  isCategoryValid: (name: string) => boolean;
}

/**
 * @description: Zustand store managing customizable hardware asset categories and cascading renames
 */
export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,

      addCategory: (name: string) => {
        const trimmed = name.trim();
        const newItem: OrganizationListItem = {
          id: `${STORE_CONSTANTS.CATEGORY.ID_PREFIX}${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: trimmed,
          isNew: true,
        };

        set((state) => ({
          categories: [newItem, ...state.categories],
        }));

        return newItem;
      },

      updateCategory: (id: string, newName: string) => {
        const trimmed = newName.trim();
        const currentCategories = get().categories;
        const target = currentCategories.find((categoryItem) => categoryItem.id === id);

        if (!target) return false;
        const oldName = target.name;

        // 1. Update category in local store
        set((state) => ({
          categories: state.categories.map((item) =>
            item.id === id ? { ...item, name: trimmed } : item,
          ),
        }));

        // 2. Cascade changes across the system if name actually changed
        if (oldName.toLowerCase() !== trimmed.toLowerCase()) {
          // Update assets in useAssetStore
          useAssetStore.setState((state) => ({
            assets: state.assets.map((asset) =>
              asset.category === oldName ? { ...asset, category: trimmed } : asset,
            ),
            selectedAsset:
              state.selectedAsset && state.selectedAsset.category === oldName
                ? { ...state.selectedAsset, category: trimmed }
                : state.selectedAsset,
          }));

          // Update maintenance tickets in useMaintenanceStore
          useMaintenanceStore.setState((state) => ({
            tickets: state.tickets.map((ticket) =>
              ticket.assetCategory === oldName ? { ...ticket, assetCategory: trimmed } : ticket,
            ),
          }));

          // Update filter stores
          useAssetFilterStore.setState((state) => ({
            selectedCategories: state.selectedCategories.map((cat) =>
              cat === oldName ? trimmed : cat,
            ),
          }));

          useActiveAllocationFilterStore.setState((state) => ({
            selectedCategories: state.selectedCategories.map((cat) =>
              cat === oldName ? trimmed : cat,
            ),
          }));
        }

        return true;
      },

      deleteCategory: (id: string) => {
        const currentCategories = get().categories;
        const target = currentCategories.find((categoryItem) => categoryItem.id === id);
        if (!target) return false;
        const deletedName = target.name;

        // 1. Remove from categories list
        set((state) => ({
          categories: state.categories.filter((item) => item.id !== id),
        }));

        // 2. Remove deleted category from active filter stores
        useAssetFilterStore.setState((state) => ({
          selectedCategories: state.selectedCategories.filter((cat) => cat !== deletedName),
        }));

        useActiveAllocationFilterStore.setState((state) => ({
          selectedCategories: state.selectedCategories.filter((cat) => cat !== deletedName),
        }));

        return true;
      },

      resetCategories: () => {
        set({ categories: DEFAULT_CATEGORIES });
      },

      getCategoryNames: () => {
        return get().categories.map((categoryItem) => categoryItem.name);
      },

      isCategoryValid: (name: string) => {
        if (!name || typeof name !== 'string') return false;
        const lower = name.trim().toLowerCase();
        return get().categories.some((categoryItem) => categoryItem.name.toLowerCase() === lower);
      },
    }),
    {
      name: STORE_CONSTANTS.CATEGORY.STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useCategoryStore;
