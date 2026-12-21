import { describe, it, expect } from 'vitest';
import {
  filtersToSearchParams,
  serializeFiltersToSearchParams,
  parseSearchParamsToFilters,
  hasAssetFilterParams,
  ASSET_FILTER_QUERY_KEYS,
} from '@/utils/assetFilterUrl';
import type { AssetFilterStateValues } from '@/store/useAssetFilterStore';

describe('assetFilterUrl Utility', () => {
  const sampleFilters: AssetFilterStateValues = {
    searchKeyword: 'ThinkPad',
    selectedCategories: ['Laptop', 'Monitor'],
    selectedStatuses: ['Available', 'Allocated'],
    selectedDepartments: ['Engineering', 'Product'],
    costRange: {
      min: 500,
      max: 2000,
    },
    warrantyFilter: '30-days',
  };

  describe('filtersToSearchParams and serializeFiltersToSearchParams', () => {
    it('should serialize all filter state values to URLSearchParams correctly', () => {
      const params = filtersToSearchParams(sampleFilters);

      expect(params.get(ASSET_FILTER_QUERY_KEYS.search)).toBe('ThinkPad');
      expect(params.getAll(ASSET_FILTER_QUERY_KEYS.category)).toEqual(['Laptop', 'Monitor']);
      expect(params.getAll(ASSET_FILTER_QUERY_KEYS.status)).toEqual(['Available', 'Allocated']);
      expect(params.getAll(ASSET_FILTER_QUERY_KEYS.department)).toEqual(['Engineering', 'Product']);
      expect(params.get(ASSET_FILTER_QUERY_KEYS.minCost)).toBe('500');
      expect(params.get(ASSET_FILTER_QUERY_KEYS.maxCost)).toBe('2000');
      expect(params.get(ASSET_FILTER_QUERY_KEYS.warranty)).toBe('30-days');
    });

    it('serializeFiltersToSearchParams should be an alias of filtersToSearchParams', () => {
      expect(serializeFiltersToSearchParams).toBe(filtersToSearchParams);
    });

    it('should return empty URLSearchParams when filters are empty or default', () => {
      const emptyFilters: AssetFilterStateValues = {
        searchKeyword: '',
        selectedCategories: [],
        selectedStatuses: [],
        selectedDepartments: [],
        costRange: { min: null, max: null },
        warrantyFilter: null,
      };

      const params = filtersToSearchParams(emptyFilters);
      expect(params.toString()).toBe('');
    });

    it('should handle partial filters without errors', () => {
      const params = filtersToSearchParams({
        searchKeyword: 'MacBook',
        selectedCategories: ['Laptop'],
      });

      expect(params.get(ASSET_FILTER_QUERY_KEYS.search)).toBe('MacBook');
      expect(params.getAll(ASSET_FILTER_QUERY_KEYS.category)).toEqual(['Laptop']);
      expect(params.has(ASSET_FILTER_QUERY_KEYS.status)).toBe(false);
    });
  });

  describe('parseSearchParamsToFilters', () => {
    it('should parse deep link with query parameters into filter values', () => {
      const queryString = 'status=In+Stock&category=Hardware';
      const parsed = parseSearchParamsToFilters(queryString);

      expect(parsed.selectedStatuses).toEqual(['In Stock']);
      expect(parsed.selectedCategories).toEqual(['Hardware']);
      expect(parsed.searchKeyword).toBe('');
      expect(parsed.selectedDepartments).toEqual([]);
      expect(parsed.costRange).toEqual({ min: null, max: null });
      expect(parsed.warrantyFilter).toBeNull();
    });

    it('should normalize known category and status casing to match standard constants', () => {
      const params = new URLSearchParams('category=laptop&status=available');
      const parsed = parseSearchParamsToFilters(params);

      expect(parsed.selectedCategories).toEqual(['Laptop']);
      expect(parsed.selectedStatuses).toEqual(['Available']);
    });

    it('should handle multiple query parameters and comma-separated lists', () => {
      const queryString =
        '?category=Laptop&category=Monitor&status=Available,Allocated&department=IT,Sales';
      const parsed = parseSearchParamsToFilters(queryString);

      expect(parsed.selectedCategories).toEqual(['Laptop', 'Monitor']);
      expect(parsed.selectedStatuses).toEqual(['Available', 'Allocated']);
      expect(parsed.selectedDepartments).toEqual(['IT', 'Sales']);
    });

    it('should parse search keyword and trim leading/trailing whitespace', () => {
      const params = new URLSearchParams('search=%20Dell%20Precision%20');
      const parsed = parseSearchParamsToFilters(params);

      expect(parsed.searchKeyword).toBe('Dell Precision');
    });

    it('should parse valid costRange min and max numbers', () => {
      const params = new URLSearchParams('minCost=250&maxCost=1500');
      const parsed = parseSearchParamsToFilters(params);

      expect(parsed.costRange).toEqual({ min: 250, max: 1500 });
    });

    it('should handle invalid or non-numeric cost values safely as null', () => {
      const params = new URLSearchParams('minCost=invalid&maxCost=');
      const parsed = parseSearchParamsToFilters(params);

      expect(parsed.costRange).toEqual({ min: null, max: null });
    });

    it('should parse valid warranty filter and ignore invalid values', () => {
      const validParams = new URLSearchParams('warranty=30-days');
      expect(parseSearchParamsToFilters(validParams).warrantyFilter).toBe('30-days');

      const expiredParams = new URLSearchParams('warranty=expired');
      expect(parseSearchParamsToFilters(expiredParams).warrantyFilter).toBe('expired');

      const invalidParams = new URLSearchParams('warranty=unknown-filter');
      expect(parseSearchParamsToFilters(invalidParams).warrantyFilter).toBeNull();
    });

    it('should return initial empty state for empty search parameters', () => {
      const parsed = parseSearchParamsToFilters('');

      expect(parsed).toEqual({
        searchKeyword: '',
        selectedCategories: [],
        selectedStatuses: [],
        selectedDepartments: [],
        costRange: { min: null, max: null },
        warrantyFilter: null,
      });
    });

    it('should preserve roundtrip consistency when serialized and parsed back', () => {
      const serialized = filtersToSearchParams(sampleFilters);
      const parsed = parseSearchParamsToFilters(serialized);

      expect(parsed).toEqual(sampleFilters);
    });
  });

  describe('hasAssetFilterParams', () => {
    it('should return true when any asset filter key is present', () => {
      expect(hasAssetFilterParams('status=In+Stock')).toBe(true);
      expect(hasAssetFilterParams('category=Hardware')).toBe(true);
      expect(hasAssetFilterParams('search=test')).toBe(true);
      expect(hasAssetFilterParams('minCost=100')).toBe(true);
      expect(hasAssetFilterParams('warranty=30-days')).toBe(true);
      expect(hasAssetFilterParams('department=IT')).toBe(true);
    });

    it('should return false for empty or non-filter search params', () => {
      expect(hasAssetFilterParams('')).toBe(false);
      expect(hasAssetFilterParams('?')).toBe(false);
      expect(hasAssetFilterParams('tab=overview&page=2')).toBe(false);
      expect(hasAssetFilterParams('search=   ')).toBe(false);
    });
  });
});
