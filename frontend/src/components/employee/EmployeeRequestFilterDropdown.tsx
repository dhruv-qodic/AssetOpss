import React, { useState, useRef, useEffect } from 'react';
import {
  Filter,
  Tag,
  Activity,
  AlertCircle,
  Calendar,
  Layers,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type {
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import type { DateRangeFilter } from '@/components/employee/EmployeeRequestFiltersBar';
import {
  CATEGORY_FACETS,
  STATUS_FACETS,
  PRIORITY_FACETS,
  DATE_RANGE_FACETS,
  WORKFLOW_FACETS,
  EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS,
} from '@/components/employee/constants/EmployeeRequestFilterDropdown.constants';

/**
 * Filter tab categories for request facets
 */
export type RequestFilterTab = 'category' | 'status' | 'priority' | 'date' | 'workflow';

/**
 * Multi-facet filter criteria for employee requests
 * @property {EmployeeRequestType[]} categories - Selected category facet filters
 * @property {EmployeeRequestStatus[]} statuses - Selected status facet filters
 * @property {EmployeeRequestPriority[]} priorities - Selected priority facet filters
 * @property {DateRangeFilter} dateRange - Selected date range facet filter
 * @property {string} [startDate] - Custom ISO start date string
 * @property {string} [endDate] - Custom ISO end date string
 * @property {EmployeeRequestWorkflowMode | 'ALL'} workflowMode - Workflow mode filter
 */
export interface EmployeeRequestMultiFilters {
  categories: EmployeeRequestType[];
  statuses: EmployeeRequestStatus[];
  priorities: EmployeeRequestPriority[];
  dateRange: DateRangeFilter;
  startDate?: string;
  endDate?: string;
  workflowMode: EmployeeRequestWorkflowMode | 'ALL';
}

/**
 * Props for EmployeeRequestFilterDropdown component
 * @property {EmployeeRequestMultiFilters} filters - Currently applied filter parameters
 * @property {(filters: EmployeeRequestMultiFilters) => void} onApplyFilters - Callback invoked when filters are applied
 * @property {() => void} onResetFilters - Callback invoked when filters are cleared
 */
export interface EmployeeRequestFilterDropdownProps {
  filters: EmployeeRequestMultiFilters;
  onApplyFilters: (filters: EmployeeRequestMultiFilters) => void;
  onResetFilters: () => void;
}

/**
 * @description: Multi-tab filter popover for Employee Reports & Requests matching the exact design:
 * - Trigger button with filter icon, label, and active count badge
 * - Header banner with "Filters", count badge, and close button
 * - Left vertical tab list with Category, Status, Priority, Date, and Workflow Kind tabs
 * - Right panel with 2-column checkbox options cards, "Select All • Clear" links, and icons
 * - Footer with "Reset Filters" on the left, and "Cancel" / "Apply Filters" on the right
 */
export const EmployeeRequestFilterDropdown: React.FC<EmployeeRequestFilterDropdownProps> = ({
  filters,
  onApplyFilters,
  onResetFilters,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<RequestFilterTab>(
    EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.CATEGORY,
  );
  const [draftFilters, setDraftFilters] = useState<EmployeeRequestMultiFilters>(filters);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const prevIsOpenRef = useRef(false);

  // Sync draft state strictly once whenever dropdown opens from closed state
  useEffect(() => {
    if (!prevIsOpenRef.current && isOpen) {
      setDraftFilters(filters);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, filters]);

  // Click outside and Escape key handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleGlobalKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isOpen]);

  // Helper to check if date filtering is active
  const isDateActive = (itemFilters: EmployeeRequestMultiFilters) =>
    itemFilters.dateRange !== 'ALL' ||
    Boolean(itemFilters.startDate) ||
    Boolean(itemFilters.endDate);

  // Total active filter count across all dimensions
  const activeCount =
    filters.categories.length +
    filters.statuses.length +
    filters.priorities.length +
    (isDateActive(filters) ? 1 : 0) +
    (filters.workflowMode !== 'ALL' ? 1 : 0);

  const draftActiveCount =
    draftFilters.categories.length +
    draftFilters.statuses.length +
    draftFilters.priorities.length +
    (isDateActive(draftFilters) ? 1 : 0) +
    (draftFilters.workflowMode !== 'ALL' ? 1 : 0);

  const handleToggleCategory = (categoryItem: EmployeeRequestType) => {
    const nextCategories = draftFilters.categories.includes(categoryItem)
      ? draftFilters.categories.filter((category) => category !== categoryItem)
      : [...draftFilters.categories, categoryItem];
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      categories: nextCategories,
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleSelectAllCategories = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      categories: CATEGORY_FACETS.map((category) => category.value),
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleClearCategories = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      categories: [],
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleToggleStatus = (statusItem: EmployeeRequestStatus) => {
    const nextStatuses = draftFilters.statuses.includes(statusItem)
      ? draftFilters.statuses.filter((status) => status !== statusItem)
      : [...draftFilters.statuses, statusItem];
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      statuses: nextStatuses,
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleSelectAllStatuses = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      statuses: STATUS_FACETS.map((status) => status.value),
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleClearStatuses = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      statuses: [],
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleTogglePriority = (priorityItem: EmployeeRequestPriority) => {
    const nextPriorities = draftFilters.priorities.includes(priorityItem)
      ? draftFilters.priorities.filter((priority) => priority !== priorityItem)
      : [...draftFilters.priorities, priorityItem];
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      priorities: nextPriorities,
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleSelectAllPriorities = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      priorities: PRIORITY_FACETS.map((priority) => priority.value),
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleClearPriorities = () => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      priorities: [],
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleSelectDateRange = (range: DateRangeFilter) => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      dateRange: range,
      startDate: '',
      endDate: '',
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleCustomDateChange = (start?: string, end?: string) => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      dateRange: 'ALL',
      startDate: start !== undefined ? start : draftFilters.startDate,
      endDate: end !== undefined ? end : draftFilters.endDate,
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleSelectWorkflow = (workflow: EmployeeRequestWorkflowMode | 'ALL') => {
    const updated: EmployeeRequestMultiFilters = {
      ...draftFilters,
      workflowMode: workflow,
    };
    setDraftFilters(updated);
    onApplyFilters(updated);
  };

  const handleApply = () => {
    onApplyFilters(draftFilters);
    setIsOpen(false);
  };

  const handleReset = () => {
    const emptyFilters: EmployeeRequestMultiFilters = {
      categories: [],
      statuses: [],
      priorities: [],
      dateRange: 'ALL',
      startDate: '',
      endDate: '',
      workflowMode: 'ALL',
    };
    setDraftFilters(emptyFilters);
    onResetFilters();
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* 1. Filter Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'h-10 px-3.5 border text-xs font-semibold rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98] select-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen || activeCount > 0
            ? 'bg-primary/10 dark:bg-primary/20 border-primary text-primary font-bold'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600',
        )}
        aria-label={EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TRIGGER_ARIA}
      >
        <Filter className="size-4 text-primary" />
        <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TRIGGER}</span>
        {activeCount > 0 && (
          <span className="size-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
            {activeCount}
          </span>
        )}
      </button>

      {/* 2. Multi-Tab Filter Popover Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.DIALOG_ARIA}
          className="absolute right-0 sm:right-0 top-full mt-2 w-[340px] xs:w-[440px] sm:w-[520px] md:w-[580px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.HEADER_TITLE}
              </h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                {draftActiveCount}{' '}
                {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SELECTED_SUFFIX}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CLOSE_ARIA}
            >
              <X className="size-4" />
            </button>
          </div>

          {/* 2-Column Tabs Body */}
          <div className="flex min-h-[310px] max-h-[380px] overflow-hidden">
            {/* Left Tabs Column */}
            <div className="w-38 sm:w-44 border-r border-slate-100 dark:border-slate-800/80 p-2.5 space-y-1 bg-slate-50/40 dark:bg-slate-900/40 shrink-0 select-none overflow-y-auto">
              {/* Category Tab */}
              <button
                type="button"
                onClick={() =>
                  setActiveTab(EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.CATEGORY)
                }
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  activeTab === EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.CATEGORY
                    ? 'bg-primary/10 dark:bg-primary/20 text-primary font-bold border border-primary/20 dark:border-primary/30 shadow-2xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <Tag className="size-3.5 shrink-0" />
                  <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TAB_CATEGORY}</span>
                </div>
                {draftFilters.categories.length > 0 && (
                  <span className="size-4.5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {draftFilters.categories.length}
                  </span>
                )}
              </button>

              {/* Status Tab */}
              <button
                type="button"
                onClick={() => setActiveTab(EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.STATUS)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  activeTab === EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.STATUS
                    ? 'bg-primary/10 dark:bg-primary/20 text-primary font-bold border border-primary/20 dark:border-primary/30 shadow-2xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <Activity className="size-3.5 shrink-0" />
                  <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TAB_STATUS}</span>
                </div>
                {draftFilters.statuses.length > 0 && (
                  <span className="size-4.5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {draftFilters.statuses.length}
                  </span>
                )}
              </button>

              {/* Priority Tab */}
              <button
                type="button"
                onClick={() =>
                  setActiveTab(EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.PRIORITY)
                }
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  activeTab === EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.PRIORITY
                    ? 'bg-primary/10 dark:bg-primary/20 text-primary font-bold border border-primary/20 dark:border-primary/30 shadow-2xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TAB_PRIORITY}</span>
                </div>
                {draftFilters.priorities.length > 0 && (
                  <span className="size-4.5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {draftFilters.priorities.length}
                  </span>
                )}
              </button>

              {/* Date Tab */}
              <button
                type="button"
                onClick={() => setActiveTab(EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.DATE)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  activeTab === EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.DATE
                    ? 'bg-primary/10 dark:bg-primary/20 text-primary font-bold border border-primary/20 dark:border-primary/30 shadow-2xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="size-3.5 shrink-0" />
                  <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TAB_DATE}</span>
                </div>
                {isDateActive(draftFilters) && (
                  <span className="size-2 rounded-full bg-primary shrink-0" />
                )}
              </button>

              {/* Workflow Kind Tab */}
              <button
                type="button"
                onClick={() =>
                  setActiveTab(EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.WORKFLOW)
                }
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  activeTab === EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.TABS.WORKFLOW
                    ? 'bg-primary/10 dark:bg-primary/20 text-primary font-bold border border-primary/20 dark:border-primary/30 shadow-2xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <Layers className="size-3.5 shrink-0" />
                  <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TAB_WORKFLOW}</span>
                </div>
                {draftFilters.workflowMode !== 'ALL' && (
                  <span className="size-2 rounded-full bg-primary shrink-0" />
                )}
              </button>
            </div>

            {/* Right Options Column */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 select-none">
              {/* Tab 1: Category */}
              {activeTab === 'category' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SECTION_CATEGORY}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllCategories}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SELECT_ALL}
                      </button>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <button
                        type="button"
                        onClick={handleClearCategories}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CLEAR}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {CATEGORY_FACETS.map((facet) => {
                      const isChecked = draftFilters.categories.includes(facet.value);
                      return (
                        <button
                          key={facet.value}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => handleToggleCategory(facet.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs cursor-pointer select-none transition-colors border text-left',
                            isChecked
                              ? 'bg-primary/10 border-primary/20 text-primary font-semibold dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                'size-4 rounded flex items-center justify-center shrink-0 border transition-all',
                                isChecked
                                  ? 'bg-primary border-primary text-white'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600',
                              )}
                            >
                              {isChecked && <Check className="size-2.5 stroke-[3]" />}
                            </div>
                            <span className="truncate">{facet.label}</span>
                          </div>
                          <div className="shrink-0 ml-1">{facet.icon}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 2: Status */}
              {activeTab === 'status' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SECTION_STATUS}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllStatuses}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SELECT_ALL}
                      </button>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <button
                        type="button"
                        onClick={handleClearStatuses}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CLEAR}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {STATUS_FACETS.map((facet) => {
                      const isChecked = draftFilters.statuses.includes(facet.value);
                      return (
                        <button
                          key={facet.value}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => handleToggleStatus(facet.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs cursor-pointer select-none transition-colors border text-left',
                            isChecked
                              ? 'bg-primary/10 border-primary/20 text-primary font-semibold dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                'size-4 rounded flex items-center justify-center shrink-0 border transition-all',
                                isChecked
                                  ? 'bg-primary border-primary text-white'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600',
                              )}
                            >
                              {isChecked && <Check className="size-2.5 stroke-[3]" />}
                            </div>
                            <span className="truncate">{facet.label}</span>
                          </div>
                          <div className="shrink-0 ml-1">{facet.icon}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 3: Priority */}
              {activeTab === 'priority' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SECTION_PRIORITY}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllPriorities}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SELECT_ALL}
                      </button>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <button
                        type="button"
                        onClick={handleClearPriorities}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CLEAR}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {PRIORITY_FACETS.map((facet) => {
                      const isChecked = draftFilters.priorities.includes(facet.value);
                      return (
                        <button
                          key={facet.value}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => handleTogglePriority(facet.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs cursor-pointer select-none transition-colors border text-left',
                            isChecked
                              ? 'bg-primary/10 border-primary/20 text-primary font-semibold dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                'size-4 rounded flex items-center justify-center shrink-0 border transition-all',
                                isChecked
                                  ? 'bg-primary border-primary text-white'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600',
                              )}
                            >
                              {isChecked && <Check className="size-2.5 stroke-[3]" />}
                            </div>
                            <span className="truncate">{facet.label}</span>
                          </div>
                          <div className="shrink-0 ml-1">{facet.icon}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 4: Date Range */}
              {activeTab === 'date' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SECTION_DATE}
                    </span>
                    {isDateActive(draftFilters) && (
                      <button
                        type="button"
                        onClick={() => handleSelectDateRange('ALL')}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.RESET}
                      </button>
                    )}
                  </div>

                  {/* Preset Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {DATE_RANGE_FACETS.map((facet) => {
                      const isChecked =
                        draftFilters.dateRange === facet.value &&
                        !draftFilters.startDate &&
                        !draftFilters.endDate;
                      return (
                        <button
                          key={facet.value}
                          type="button"
                          role="radio"
                          aria-checked={isChecked}
                          onClick={() => handleSelectDateRange(facet.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs cursor-pointer select-none transition-colors border text-left',
                            isChecked
                              ? 'bg-primary/10 border-primary/20 text-primary font-semibold dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={cn(
                                'size-3.5 rounded-full flex items-center justify-center shrink-0 border transition-all',
                                isChecked
                                  ? 'border-primary bg-primary text-white'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800',
                              )}
                            >
                              {isChecked && <div className="size-1 rounded-full bg-white" />}
                            </div>
                            <span className="truncate">{facet.label}</span>
                          </div>
                          <Calendar className="size-3 text-slate-400 shrink-0 ml-1" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Date Range Pickers */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CUSTOM_DATE_RANGE}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                          {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.FROM}
                        </label>
                        <input
                          type="date"
                          value={draftFilters.startDate || ''}
                          onChange={(event) =>
                            handleCustomDateChange(event.target.value, undefined)
                          }
                          className="w-full h-8 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                          {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.TO}
                        </label>
                        <input
                          type="date"
                          value={draftFilters.endDate || ''}
                          onChange={(event) =>
                            handleCustomDateChange(undefined, event.target.value)
                          }
                          className="w-full h-8 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 5: Workflow Kind */}
              {activeTab === 'workflow' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.SECTION_WORKFLOW}
                    </span>
                    {draftFilters.workflowMode !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => handleSelectWorkflow('ALL')}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.RESET}
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {WORKFLOW_FACETS.map((facet) => {
                      const isChecked = draftFilters.workflowMode === facet.value;
                      return (
                        <button
                          key={facet.value}
                          type="button"
                          role="radio"
                          aria-checked={isChecked}
                          onClick={() => handleSelectWorkflow(facet.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs cursor-pointer select-none transition-colors border text-left',
                            isChecked
                              ? 'bg-primary/10 border-primary/20 text-primary font-semibold dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                'size-4 rounded-full flex items-center justify-center shrink-0 border transition-all',
                                isChecked
                                  ? 'border-primary bg-primary text-white'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800',
                              )}
                            >
                              {isChecked && <div className="size-1.5 rounded-full bg-white" />}
                            </div>
                            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                              {facet.label}
                            </span>
                          </div>
                          <div className="shrink-0 ml-1">{facet.icon}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="size-3" />
              <span>{EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.RESET_FILTERS}</span>
            </button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8.5 px-3.5 text-xs font-medium rounded-lg cursor-pointer"
              >
                {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.CANCEL}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleApply}
                className="h-8.5 px-4 bg-primary hover:bg-primary text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                {EMPLOYEE_REQUEST_FILTER_DROPDOWN_CONSTANTS.LABELS.APPLY_FILTERS}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeRequestFilterDropdown;
