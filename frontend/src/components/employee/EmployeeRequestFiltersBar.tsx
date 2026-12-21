import React from 'react';
import { Search, X, RotateCcw, SlidersHorizontal, List, LayoutGrid } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import {
  EmployeeRequestFilterDropdown,
  type EmployeeRequestMultiFilters,
} from '@/components/employee/EmployeeRequestFilterDropdown';
import {
  type DateRangeFilter,
  type EmployeeRequestFilters,
  STATUS_FILTER_OPTIONS,
  TYPE_FILTER_OPTIONS,
  PRIORITY_FILTER_OPTIONS,
  DATE_RANGE_OPTIONS,
  WORKFLOW_OPTIONS,
  PAGE_SIZE_OPTIONS,
  EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS,
} from '@/components/employee/constants/EmployeeRequestFiltersBar.constants';

export type { DateRangeFilter, EmployeeRequestFilters };

/**
 * Props for EmployeeRequestFiltersBar component
 * @property {EmployeeRequestFilters} filters - Active filter state
 * @property {(search: string) => void} onSearchChange - Callback for search input change
 * @property {(status: EmployeeRequestStatus | 'ALL') => void} onStatusChange - Callback for status dropdown change
 * @property {(type: EmployeeRequestType | 'ALL') => void} onTypeChange - Callback for type dropdown change
 * @property {(priority: EmployeeRequestPriority | 'ALL') => void} onPriorityChange - Callback for priority dropdown change
 * @property {(dateRange: DateRangeFilter) => void} onDateRangeChange - Callback for date range dropdown change
 * @property {(workflowMode: EmployeeRequestWorkflowMode | 'ALL') => void} onWorkflowModeChange - Callback for workflow mode change
 * @property {(multiFilters: EmployeeRequestMultiFilters) => void} [onApplyMultiFilters] - Callback for applying popover facets
 * @property {() => void} onResetFilters - Callback for resetting all filters
 * @property {number} totalFiltered - Count of matching filtered requests
 * @property {number} totalCount - Total count of all requests
 * @property {number} [pageSize] - Active pagination page size
 * @property {(pageSize: number) => void} [onPageSizeChange] - Callback for page size change
 * @property {'table' | 'grid'} [viewMode] - Active view display mode
 * @property {(mode: 'table' | 'grid') => void} [onViewModeChange] - Callback for toggling view mode
 */
export interface EmployeeRequestFiltersBarProps {
  filters: EmployeeRequestFilters;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: EmployeeRequestStatus | 'ALL') => void;
  onTypeChange: (type: EmployeeRequestType | 'ALL') => void;
  onPriorityChange: (priority: EmployeeRequestPriority | 'ALL') => void;
  onDateRangeChange: (dateRange: DateRangeFilter) => void;
  onWorkflowModeChange: (workflowMode: EmployeeRequestWorkflowMode | 'ALL') => void;
  onApplyMultiFilters?: (multiFilters: EmployeeRequestMultiFilters) => void;
  onResetFilters: () => void;
  totalFiltered: number;
  totalCount: number;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  viewMode?: 'table' | 'grid';
  onViewModeChange?: (mode: 'table' | 'grid') => void;
}

/**
 * @description: Reusable filter toolbar component for Employee Reports & Requests,
 * featuring:
 * - Real-time Search Input with clear button
 * - Multi-Tab Filter Popover ([Filter] button) matching the project's exact multi-tab facet design
 * - Reusable dropdowns for Status, Type, Priority, Date Range, and Workflow Kind
 * - Active filter badges / chips with single-click removal
 * - View mode switcher and page size selector
 */
export const EmployeeRequestFiltersBar: React.FC<EmployeeRequestFiltersBarProps> = ({
  filters,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onPriorityChange,
  onDateRangeChange,
  onWorkflowModeChange,
  onApplyMultiFilters,
  onResetFilters,
  totalFiltered,
  totalCount,
  pageSize,
  onPageSizeChange,
  viewMode,
  onViewModeChange,
}) => {
  const activeCategories = React.useMemo(
    () => filters.categories || (filters.type !== 'ALL' ? [filters.type] : []),
    [filters.categories, filters.type],
  );
  const activeStatuses = React.useMemo(
    () => filters.statuses || (filters.status !== 'ALL' ? [filters.status] : []),
    [filters.statuses, filters.status],
  );
  const activePriorities = React.useMemo(
    () => filters.priorities || (filters.priority !== 'ALL' ? [filters.priority] : []),
    [filters.priorities, filters.priority],
  );

  const isFiltered =
    filters.search.trim() !== '' ||
    filters.status !== 'ALL' ||
    filters.type !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.dateRange !== 'ALL' ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate) ||
    filters.workflowMode !== 'ALL' ||
    activeCategories.length > 0 ||
    activeStatuses.length > 0 ||
    activePriorities.length > 0;

  const multiFilters = React.useMemo<EmployeeRequestMultiFilters>(
    () => ({
      categories: activeCategories,
      statuses: activeStatuses,
      priorities: activePriorities,
      dateRange: filters.dateRange,
      startDate: filters.startDate,
      endDate: filters.endDate,
      workflowMode: filters.workflowMode,
    }),
    [
      activeCategories,
      activeStatuses,
      activePriorities,
      filters.dateRange,
      filters.startDate,
      filters.endDate,
      filters.workflowMode,
    ],
  );

  const handleApplyDropdownFilters = (applied: EmployeeRequestMultiFilters) => {
    if (onApplyMultiFilters) {
      onApplyMultiFilters(applied);
    } else {
      onTypeChange(applied.categories.length === 1 ? applied.categories[0] : 'ALL');
      onStatusChange(applied.statuses.length === 1 ? applied.statuses[0] : 'ALL');
      onPriorityChange(applied.priorities.length === 1 ? applied.priorities[0] : 'ALL');
      onDateRangeChange(applied.dateRange);
      onWorkflowModeChange(applied.workflowMode);
    }
  };

  const removeCategoryChip = (categoryItem: EmployeeRequestType) => {
    const updated = activeCategories.filter((category) => category !== categoryItem);
    if (onApplyMultiFilters) {
      onApplyMultiFilters({ ...multiFilters, categories: updated });
    } else {
      onTypeChange(updated.length === 1 ? updated[0] : 'ALL');
    }
  };

  const removeStatusChip = (statusItem: EmployeeRequestStatus) => {
    const updated = activeStatuses.filter((status) => status !== statusItem);
    if (onApplyMultiFilters) {
      onApplyMultiFilters({ ...multiFilters, statuses: updated });
    } else {
      onStatusChange(updated.length === 1 ? updated[0] : 'ALL');
    }
  };

  const removePriorityChip = (priorityItem: EmployeeRequestPriority) => {
    const updated = activePriorities.filter((priority) => priority !== priorityItem);
    if (onApplyMultiFilters) {
      onApplyMultiFilters({ ...multiFilters, priorities: updated });
    } else {
      onPriorityChange(updated.length === 1 ? updated[0] : 'ALL');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5 text-left">
      {/* 1. Main Toolbar Row: Search + [Filter] Popover + Quick Dropdowns + Controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Left: Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            id="employee-request-search-input"
            data-testid="employee-request-search-input"
            type="text"
            value={filters.search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.SEARCH_PLACEHOLDER}
            className="pl-9 pr-9 h-10 text-xs sm:text-sm bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 rounded-xl focus-visible:ring-primary/20 shadow-2xs w-full"
          />
          {filters.search && (
            <button
              type="button"
              data-testid="clear-request-search"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors cursor-pointer"
              aria-label={EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.CLEAR_SEARCH_ARIA_LABEL}
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Right Controls: [Filter] Popover, Rows Per Page & View Switcher */}
        <div className="flex flex-wrap items-center gap-2.5 justify-end">
          {/* Multi-Tab Filter Popover Button ([Filter]) */}
          <EmployeeRequestFilterDropdown
            filters={multiFilters}
            onApplyFilters={handleApplyDropdownFilters}
            onResetFilters={onResetFilters}
          />

          {/* Rows Per Page */}
          {pageSize && onPageSizeChange && (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-400">
                {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.ROWS_LABEL}
              </span>
              <div className="w-24">
                <Select
                  id="employee-request-page-size"
                  value={String(pageSize)}
                  onValueChange={(value) => onPageSizeChange(Number(value))}
                  options={PAGE_SIZE_OPTIONS}
                  className="h-9 text-xs rounded-lg bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* View Mode Switcher */}
          {viewMode && onViewModeChange && (
            <div className="flex items-center gap-1 shrink-0 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
              <button
                type="button"
                onClick={() =>
                  onViewModeChange(EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODES.TABLE)
                }
                aria-label={EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODE_LABELS.TABLE}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODES.TABLE
                    ? 'bg-primary text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <List className="size-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onViewModeChange(EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODES.GRID)
                }
                aria-label={EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODE_LABELS.GRID}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.VIEW_MODES.GRID
                    ? 'bg-primary text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutGrid className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Secondary Row: Active Filter Badges, Result Counts, and Reset All */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-2">
          {/* Active Category Chips */}
          {activeCategories.map((categoryItem) => {
            const config = TYPE_FILTER_OPTIONS.find((option) => option.value === categoryItem);
            return (
              <span
                key={categoryItem}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 dark:bg-primary/20 text-primary border border-primary/20 dark:border-primary/30 text-xs font-medium"
              >
                <span>
                  {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.FILTER_BADGE_PREFIXES.CATEGORY}
                  {config?.label || categoryItem}
                </span>
                <button
                  type="button"
                  onClick={() => removeCategoryChip(categoryItem)}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                  aria-label={`Remove category filter ${config?.label || categoryItem}`}
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}

          {/* Active Status Chips */}
          {activeStatuses.map((statusItem) => {
            const config = STATUS_FILTER_OPTIONS.find((option) => option.value === statusItem);
            return (
              <span
                key={statusItem}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 text-xs font-medium"
              >
                <span>
                  {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.FILTER_BADGE_PREFIXES.STATUS}
                  {config?.label || statusItem}
                </span>
                <button
                  type="button"
                  onClick={() => removeStatusChip(statusItem)}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                  aria-label={`Remove status filter ${config?.label || statusItem}`}
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}

          {/* Active Priority Chips */}
          {activePriorities.map((priorityItem) => {
            const config = PRIORITY_FILTER_OPTIONS.find((option) => option.value === priorityItem);
            return (
              <span
                key={priorityItem}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 text-xs font-medium"
              >
                <span>
                  {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.FILTER_BADGE_PREFIXES.PRIORITY}
                  {config?.label || priorityItem}
                </span>
                <button
                  type="button"
                  onClick={() => removePriorityChip(priorityItem)}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                  aria-label={`Remove priority filter ${config?.label || priorityItem}`}
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}

          {/* Active Date Range Chip */}
          {(filters.dateRange !== 'ALL' || filters.startDate || filters.endDate) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-medium">
              <span>
                {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.FILTER_BADGE_PREFIXES.DATE}
                {filters.startDate || filters.endDate
                  ? `${filters.startDate || EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.DATE_RANGE_TEXT.ANY}${EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.DATE_RANGE_TEXT.TO}${filters.endDate || EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.DATE_RANGE_TEXT.ANY}`
                  : DATE_RANGE_OPTIONS.find((option) => option.value === filters.dateRange)
                      ?.label || filters.dateRange}
              </span>
              <button
                type="button"
                onClick={() => {
                  onDateRangeChange('ALL');
                  if (onApplyMultiFilters) {
                    onApplyMultiFilters({
                      ...multiFilters,
                      dateRange: 'ALL',
                      startDate: '',
                      endDate: '',
                    });
                  }
                }}
                className="hover:text-rose-600 transition-colors cursor-pointer"
                aria-label="Remove date range filter"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          {/* Active Workflow Mode Chip */}
          {filters.workflowMode !== 'ALL' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-medium">
              <span>
                {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.FILTER_BADGE_PREFIXES.KIND}
                {WORKFLOW_OPTIONS.find((option) => option.value === filters.workflowMode)?.label ||
                  filters.workflowMode}
              </span>
              <button
                type="button"
                onClick={() => onWorkflowModeChange('ALL')}
                className="hover:text-rose-600 transition-colors cursor-pointer"
                aria-label="Remove workflow kind filter"
              >
                <X className="size-3" />
              </button>
            </span>
          )}

          {/* Reset Filters Button */}
          {isFiltered && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="h-7 px-2.5 text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3" />
              <span>{EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.RESET_FILTERS_BUTTON}</span>
            </Button>
          )}
        </div>

        {/* Results Count */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 ml-auto">
          <SlidersHorizontal className="size-3.5 text-slate-400" />
          <span>
            {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.SHOWING_TEXT}
            <strong className="text-slate-800 dark:text-slate-200">{totalFiltered}</strong>
            {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.OF_TEXT}
            <strong className="text-slate-800 dark:text-slate-200">{totalCount}</strong>
            {EMPLOYEE_REQUEST_FILTERS_BAR_CONSTANTS.REQUESTS_TEXT}
          </span>
        </div>
      </div>
    </div>
  );
};

export default EmployeeRequestFiltersBar;
