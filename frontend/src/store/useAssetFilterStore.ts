import { create } from 'zustand';
import type { Asset, AssetCategory, AssetStatus } from '@/types/asset';
import { convertFromBase } from '@/utils/currency';
import { useThemeStore } from '@/store/useThemeStore';
import { type WarrantyExpiryFilter, matchesWarrantyFilter } from '@/utils/date';

export interface CostRange {
  min: number | null;
  max: number | null;
}

export interface AssetFilterStateValues {
  searchKeyword: string;
  selectedCategories: AssetCategory[];
  selectedStatuses: AssetStatus[];
  selectedDepartments: string[];
  costRange: CostRange;
  warrantyFilter: WarrantyExpiryFilter;
}

export interface AssetFilterActions {
  setSearchKeyword: (keyword: string) => void;
  setSelectedCategories: (categories: AssetCategory[]) => void;
  toggleCategory: (category: AssetCategory) => void;
  setSelectedStatuses: (statuses: AssetStatus[]) => void;
  toggleStatus: (status: AssetStatus) => void;
  setSelectedDepartments: (departments: string[]) => void;
  toggleDepartment: (department: string) => void;
  setCostRange: (range: Partial<CostRange>) => void;
  setMinCost: (min: number | string | null) => void;
  setMaxCost: (max: number | string | null) => void;
  setWarrantyFilter: (filter: WarrantyExpiryFilter) => void;
  setFilters: (filters: Partial<AssetFilterStateValues>) => void;
  hydrateFilters: (filters: Partial<AssetFilterStateValues>) => void;
  resetFilters: () => void;
  clearFilters: () => void;
}

export type AssetFilterStore = AssetFilterStateValues & AssetFilterActions;

import { INITIAL_ASSET_FILTER_STATE, STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

export { INITIAL_ASSET_FILTER_STATE };

const parseCostValue = (value: number | string | null): number | null => {
  if (value === null || value === '') return null;
  const num = typeof value === 'number' ? value : parseFloat(value);
  return isNaN(num) ? null : num;
};

/**
 * @description: Helper function to match department names accounting for common variations (e.g. HR / Human Resources)
 * @param {string | undefined} assetDept - Department string on the asset
 * @param {string[]} selectedDepartments - Selected department filters
 * @returns {boolean} True if matching, false otherwise
 */
export const matchDepartment = (
  assetDept: string | undefined,
  selectedDepartments: string[],
): boolean => {
  if (!assetDept || selectedDepartments.length === 0) return false;
  const lowerAssetDept = assetDept.toLowerCase().trim();

  const { DEPARTMENT_ALIASES } = STORE_CONSTANTS.ASSET_FILTER;

  return selectedDepartments.some((selected) => {
    const lowerSelected = selected.toLowerCase().trim();
    if (lowerAssetDept === lowerSelected) return true;

    if (
      lowerSelected === DEPARTMENT_ALIASES.HR &&
      (lowerAssetDept === DEPARTMENT_ALIASES.HUMAN_RESOURCES ||
        lowerAssetDept.includes(DEPARTMENT_ALIASES.HR))
    ) {
      return true;
    }
    if (
      lowerSelected === DEPARTMENT_ALIASES.HUMAN_RESOURCES &&
      (lowerAssetDept === DEPARTMENT_ALIASES.HR ||
        lowerAssetDept.includes(DEPARTMENT_ALIASES.HUMAN_RESOURCES))
    ) {
      return true;
    }
    if (
      lowerSelected === DEPARTMENT_ALIASES.IT &&
      (lowerAssetDept.startsWith(DEPARTMENT_ALIASES.IT) ||
        lowerAssetDept.includes(DEPARTMENT_ALIASES.IT_ADMINISTRATION) ||
        lowerAssetDept.includes(DEPARTMENT_ALIASES.IT_SUPPORT))
    ) {
      return true;
    }

    return lowerAssetDept.includes(lowerSelected) || lowerSelected.includes(lowerAssetDept);
  });
};

/**
 * @description: Pure filtering function for assets based on multi-facet criteria without mutating original array
 * @param {Asset[]} assets - Array of assets to filter
 * @param {AssetFilterStateValues} filters - Active filter state values
 * @param {object} [additionalFilters] - Additional optional filter overrides
 * @returns {Asset[]} Filtered array of assets
 */
export function filterAssets(
  assets: Asset[],
  filters: AssetFilterStateValues,
  additionalFilters?: {
    search?: string;
    category?: AssetCategory | 'All';
    status?: AssetStatus | 'All';
    location?: string;
    warrantyFilter?: WarrantyExpiryFilter;
    referenceDate?: Date;
  },
): Asset[] {
  const {
    searchKeyword,
    selectedCategories,
    selectedStatuses,
    selectedDepartments,
    costRange,
    warrantyFilter,
  } = filters;

  const keyword = (searchKeyword || additionalFilters?.search || '').trim().toLowerCase();
  const minCost = costRange.min;
  const maxCost = costRange.max;
  const activeWarranty =
    additionalFilters?.warrantyFilter !== undefined
      ? additionalFilters.warrantyFilter
      : warrantyFilter;
  const referenceDate = additionalFilters?.referenceDate ?? new Date();

  return assets.filter((asset) => {
    // 1. Keyword search across name, ID, model, serialNumber, location, assignedTo name/email/department, specifications, notes
    if (keyword) {
      const matchName = asset.name.toLowerCase().includes(keyword);
      const matchId = asset.assetId.toLowerCase().includes(keyword);
      const matchModel = asset.model?.toLowerCase().includes(keyword) ?? false;
      const matchSerial = asset.serialNumber.toLowerCase().includes(keyword);
      const matchLocation = asset.location.toLowerCase().includes(keyword);
      const matchAssignedName = asset.assignedTo?.name.toLowerCase().includes(keyword) ?? false;
      const matchAssignedEmail = asset.assignedTo?.email?.toLowerCase().includes(keyword) ?? false;
      const matchAssignedDept =
        asset.assignedTo?.department?.toLowerCase().includes(keyword) ?? false;
      const matchNotes = asset.notes?.toLowerCase().includes(keyword) ?? false;

      let matchSpecs = false;
      if (asset.specifications) {
        matchSpecs = Object.values(asset.specifications).some(
          (val) => typeof val === 'string' && val.toLowerCase().includes(keyword),
        );
      }

      const matchesAnyKeywordField =
        matchName ||
        matchId ||
        matchModel ||
        matchSerial ||
        matchLocation ||
        matchAssignedName ||
        matchAssignedEmail ||
        matchAssignedDept ||
        matchNotes ||
        matchSpecs;

      if (!matchesAnyKeywordField) {
        return false;
      }
    }

    // 2. Category Filter (OR within facet)
    if (selectedCategories.length > 0) {
      if (!selectedCategories.includes(asset.category)) {
        return false;
      }
    } else if (
      additionalFilters?.category &&
      additionalFilters.category !== STORE_CONSTANTS.ASSET_FILTER.ALL_VALUE
    ) {
      if (asset.category !== additionalFilters.category) {
        return false;
      }
    }

    // 3. Status Filter (OR within facet)
    if (selectedStatuses.length > 0) {
      if (!selectedStatuses.includes(asset.status)) {
        return false;
      }
    } else if (
      additionalFilters?.status &&
      additionalFilters.status !== STORE_CONSTANTS.ASSET_FILTER.ALL_VALUE
    ) {
      if (asset.status !== additionalFilters.status) {
        return false;
      }
    }

    // 4. Department Filter (OR within facet)
    if (selectedDepartments.length > 0) {
      const matchesDept = matchDepartment(asset.assignedTo?.department, selectedDepartments);
      if (!matchesDept) {
        return false;
      }
    }

    // 5. Cost Range Filter (min, max, or range)
    const activeCurrency = useThemeStore.getState().currency;
    const cost = convertFromBase(asset.purchaseCost ?? 0, activeCurrency);
    if (minCost !== null && cost < minCost) {
      return false;
    }
    if (maxCost !== null && cost > maxCost) {
      return false;
    }

    // 6. Additional Location filter
    if (
      additionalFilters?.location &&
      additionalFilters.location !== STORE_CONSTANTS.ASSET_FILTER.ALL_VALUE
    ) {
      if (asset.location !== additionalFilters.location) {
        return false;
      }
    }

    // 7. Warranty Expiry Filter
    if (activeWarranty) {
      if (!matchesWarrantyFilter(asset.warrantyExpiry, activeWarranty, referenceDate)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * @description: Zustand store managing multi-facet asset inventory filters and cost ranges
 */
export const useAssetFilterStore = create<AssetFilterStore>((set) => ({
  ...INITIAL_ASSET_FILTER_STATE,

  setSearchKeyword: (keyword: string) => {
    set({ searchKeyword: keyword });
  },

  setSelectedCategories: (categories: AssetCategory[]) => {
    set({ selectedCategories: categories });
  },

  toggleCategory: (category: AssetCategory) => {
    set((state) => {
      const exists = state.selectedCategories.includes(category);
      return {
        selectedCategories: exists
          ? state.selectedCategories.filter((existingCategory) => existingCategory !== category)
          : [...state.selectedCategories, category],
      };
    });
  },

  setSelectedStatuses: (statuses: AssetStatus[]) => {
    set({ selectedStatuses: statuses });
  },

  toggleStatus: (status: AssetStatus) => {
    set((state) => {
      const exists = state.selectedStatuses.includes(status);
      return {
        selectedStatuses: exists
          ? state.selectedStatuses.filter((existingStatus) => existingStatus !== status)
          : [...state.selectedStatuses, status],
      };
    });
  },

  setSelectedDepartments: (departments: string[]) => {
    set({ selectedDepartments: departments });
  },

  toggleDepartment: (dept: string) => {
    set((state) => {
      const exists = state.selectedDepartments.includes(dept);
      return {
        selectedDepartments: exists
          ? state.selectedDepartments.filter((existingDepartment) => existingDepartment !== dept)
          : [...state.selectedDepartments, dept],
      };
    });
  },

  setCostRange: (range: Partial<CostRange>) => {
    set((state) => ({
      costRange: {
        min: range.min !== undefined ? parseCostValue(range.min) : state.costRange.min,
        max: range.max !== undefined ? parseCostValue(range.max) : state.costRange.max,
      },
    }));
  },

  setMinCost: (min: number | string | null) => {
    set((state) => ({
      costRange: {
        ...state.costRange,
        min: parseCostValue(min),
      },
    }));
  },

  setMaxCost: (max: number | string | null) => {
    set((state) => ({
      costRange: {
        ...state.costRange,
        max: parseCostValue(max),
      },
    }));
  },

  setWarrantyFilter: (filter: WarrantyExpiryFilter) => {
    set({ warrantyFilter: filter });
  },

  setFilters: (filters: Partial<AssetFilterStateValues>) => {
    set((state) => ({
      ...state,
      ...filters,
      costRange: filters.costRange
        ? {
            min: parseCostValue(filters.costRange.min),
            max: parseCostValue(filters.costRange.max),
          }
        : state.costRange,
    }));
  },

  hydrateFilters: (filters: Partial<AssetFilterStateValues>) => {
    set((state) => ({
      ...state,
      ...filters,
      costRange: filters.costRange
        ? {
            min: parseCostValue(filters.costRange.min),
            max: parseCostValue(filters.costRange.max),
          }
        : state.costRange,
    }));
  },

  resetFilters: () => {
    set({ ...INITIAL_ASSET_FILTER_STATE });
  },

  clearFilters: () => {
    set({ ...INITIAL_ASSET_FILTER_STATE });
  },
}));
