import type { AssetFilterStateValues } from '@/store/useAssetFilterStore';
import type { AssetCategory, AssetStatus } from '@/types/asset';
import { ASSET_CATEGORIES, ASSET_STATUSES } from '@/constant/asset.constants';
import type { WarrantyExpiryFilter } from '@/utils/date';

export const ASSET_FILTER_QUERY_KEYS = {
  search: 'search',
  category: 'category',
  status: 'status',
  department: 'department',
  minCost: 'minCost',
  maxCost: 'maxCost',
  warranty: 'warranty',
} as const;

const VALID_WARRANTY_FILTERS: readonly WarrantyExpiryFilter[] = [
  '30-days',
  '60-days',
  '90-days',
  'expired',
];

/**
 * @description: Convert asset filter state values into URLSearchParams for bookmarkable filter URLs
 * @param {AssetFilterStateValues | Partial<AssetFilterStateValues>} filters - Active asset filter values
 * @returns {URLSearchParams} Constructed URLSearchParams object
 */
export const filtersToSearchParams = (
  filters: AssetFilterStateValues | Partial<AssetFilterStateValues>,
): URLSearchParams => {
  const params = new URLSearchParams();

  const {
    searchKeyword = '',
    selectedCategories = [],
    selectedStatuses = [],
    selectedDepartments = [],
    costRange = { min: null, max: null },
    warrantyFilter = null,
  } = filters;

  // Search
  if (searchKeyword.trim()) {
    params.set(ASSET_FILTER_QUERY_KEYS.search, searchKeyword.trim());
  }

  // Categories
  selectedCategories.forEach((category) => {
    params.append(ASSET_FILTER_QUERY_KEYS.category, category);
  });

  // Statuses
  selectedStatuses.forEach((status) => {
    params.append(ASSET_FILTER_QUERY_KEYS.status, status);
  });

  // Departments
  selectedDepartments.forEach((department) => {
    params.append(ASSET_FILTER_QUERY_KEYS.department, department);
  });

  // Cost range
  if (costRange.min !== null) {
    params.set(ASSET_FILTER_QUERY_KEYS.minCost, String(costRange.min));
  }

  if (costRange.max !== null) {
    params.set(ASSET_FILTER_QUERY_KEYS.maxCost, String(costRange.max));
  }

  // Warranty
  if (warrantyFilter) {
    params.set(ASSET_FILTER_QUERY_KEYS.warranty, warrantyFilter);
  }

  return params;
};

/**
 * @description: Alias for filtersToSearchParams to match serialization naming convention
 */
export const serializeFiltersToSearchParams = filtersToSearchParams;

/**
 * @description: Parse URL search parameters into asset filter state values for hydrating the filter store
 * @param {URLSearchParams | string} searchParams - Search params instance or query string to parse
 * @returns {AssetFilterStateValues} Parsed asset filter state values
 */
export const parseSearchParamsToFilters = (
  searchParams: URLSearchParams | string,
): AssetFilterStateValues => {
  const params =
    typeof searchParams === 'string'
      ? new URLSearchParams(searchParams.startsWith('?') ? searchParams.slice(1) : searchParams)
      : searchParams;

  // Search keyword
  const searchParam = params.get(ASSET_FILTER_QUERY_KEYS.search);
  const searchKeyword = searchParam ? searchParam.trim() : '';

  // Categories (handles multiple params or comma-separated values)
  const categoryParams = params.getAll(ASSET_FILTER_QUERY_KEYS.category);
  const selectedCategories: AssetCategory[] = categoryParams
    .flatMap((category) => category.split(','))
    .map((category) => category.trim())
    .filter(Boolean)
    .map((category) => {
      const matched = ASSET_CATEGORIES.find(
        (item) => item.toLowerCase() === category.toLowerCase(),
      );
      return matched || category;
    });

  // Statuses (handles multiple params or comma-separated values)
  const statusParams = params.getAll(ASSET_FILTER_QUERY_KEYS.status);
  const selectedStatuses: AssetStatus[] = statusParams
    .flatMap((status) => status.split(','))
    .map((status) => status.trim())
    .filter(Boolean)
    .map((status) => {
      const matched = ASSET_STATUSES.find((item) => item.toLowerCase() === status.toLowerCase());
      return (matched || status) as AssetStatus;
    });

  // Departments (handles multiple params or comma-separated values)
  const departmentParams = params.getAll(ASSET_FILTER_QUERY_KEYS.department);
  const selectedDepartments: string[] = departmentParams
    .flatMap((department) => department.split(','))
    .map((department) => department.trim())
    .filter(Boolean);

  // Cost range
  const minCostRaw = params.get(ASSET_FILTER_QUERY_KEYS.minCost);
  const maxCostRaw = params.get(ASSET_FILTER_QUERY_KEYS.maxCost);

  const minCost =
    minCostRaw !== null && minCostRaw !== '' && !isNaN(Number(minCostRaw))
      ? Number(minCostRaw)
      : null;
  const maxCost =
    maxCostRaw !== null && maxCostRaw !== '' && !isNaN(Number(maxCostRaw))
      ? Number(maxCostRaw)
      : null;

  // Warranty
  const warrantyRaw = params.get(ASSET_FILTER_QUERY_KEYS.warranty);
  const warrantyFilter: WarrantyExpiryFilter =
    warrantyRaw && (VALID_WARRANTY_FILTERS as readonly string[]).includes(warrantyRaw)
      ? (warrantyRaw as WarrantyExpiryFilter)
      : null;

  return {
    searchKeyword,
    selectedCategories,
    selectedStatuses,
    selectedDepartments,
    costRange: {
      min: minCost,
      max: maxCost,
    },
    warrantyFilter,
  };
};

/**
 * @description: Determines whether the given URL search parameters contain any asset filter keys
 * @param {URLSearchParams | string} searchParams - Search params instance or query string to inspect
 * @returns {boolean} True if any recognized asset filter query parameter exists
 */
export const hasAssetFilterParams = (searchParams: URLSearchParams | string): boolean => {
  const params =
    typeof searchParams === 'string'
      ? new URLSearchParams(searchParams.startsWith('?') ? searchParams.slice(1) : searchParams)
      : searchParams;

  const hasActiveFilters =
    [
      ASSET_FILTER_QUERY_KEYS.search,
      ASSET_FILTER_QUERY_KEYS.minCost,
      ASSET_FILTER_QUERY_KEYS.maxCost,
      ASSET_FILTER_QUERY_KEYS.warranty,
    ].some((key) => Boolean(params.get(key)?.trim())) ||
    [
      ASSET_FILTER_QUERY_KEYS.category,
      ASSET_FILTER_QUERY_KEYS.status,
      ASSET_FILTER_QUERY_KEYS.department,
    ].some((key) => params.getAll(key).some((value) => value.trim()));

  return hasActiveFilters;
};
