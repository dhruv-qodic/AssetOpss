import React from 'react';
import {
  Layers,
  Package,
  AlertTriangle,
  RotateCcw,
  User,
  Search,
  X,
  ArrowUpDown,
  Filter,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  EMPLOYEE_HISTORY_CONSTANTS,
  type EmployeeHistoryCategory,
} from '@/components/employee/constants/EmployeeHistory.constants';

/**
 * Props for EmployeeHistoryFilterBar component
 * @property {EmployeeHistoryCategory} activeTab - Currently active history category tab
 * @property {(tab: EmployeeHistoryCategory) => void} onTabChange - Callback invoked when switching category tab
 * @property {string} search - Search query string
 * @property {(query: string) => void} onSearchChange - Callback invoked when search input changes
 * @property {string} actionFilter - Filter identifier for specific activity action
 * @property {(action: string) => void} onActionFilterChange - Callback invoked when action filter changes
 * @property {'newest' | 'oldest'} sortOrder - Active sort order
 * @property {(order: 'newest' | 'oldest') => void} onSortOrderChange - Callback invoked when sort order toggles
 * @property {() => void} onClearFilters - Callback invoked to reset all active filters
 * @property {Record<EmployeeHistoryCategory, number>} tabCounts - Total record counts per category tab
 * @property {Record<EmployeeHistoryCategory, number>} tabUnreadCounts - Unread record counts per category tab
 */
export interface EmployeeHistoryFilterBarProps {
  activeTab: EmployeeHistoryCategory;
  onTabChange: (tab: EmployeeHistoryCategory) => void;
  search: string;
  onSearchChange: (query: string) => void;
  actionFilter: string;
  onActionFilterChange: (action: string) => void;
  sortOrder: 'newest' | 'oldest';
  onSortOrderChange: (order: 'newest' | 'oldest') => void;
  onClearFilters: () => void;
  tabCounts: Record<EmployeeHistoryCategory, number>;
  tabUnreadCounts: Record<EmployeeHistoryCategory, number>;
}

/**
 * @description: Filter navigation bar for employee history with category tabs, search, action dropdown, sort order, and clear action
 * @param {EmployeeHistoryFilterBarProps} props - Component properties
 * @returns {React.ReactElement} Employee history filter bar JSX
 */
export const EmployeeHistoryFilterBar: React.FC<EmployeeHistoryFilterBarProps> = ({
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  actionFilter,
  onActionFilterChange,
  sortOrder,
  onSortOrderChange,
  onClearFilters,
  tabCounts,
  tabUnreadCounts,
}) => {
  const tabs: Array<{
    id: EmployeeHistoryCategory;
    label: string;
    icon: React.ElementType;
    testId: string;
  }> = [
    {
      id: EMPLOYEE_HISTORY_CONSTANTS.TABS.ALL,
      label: EMPLOYEE_HISTORY_CONSTANTS.TAB_LABELS.all,
      icon: Layers,
      testId: 'history-tab-all',
    },
    {
      id: EMPLOYEE_HISTORY_CONSTANTS.TABS.REQUESTS,
      label: EMPLOYEE_HISTORY_CONSTANTS.TAB_LABELS.requests,
      icon: Package,
      testId: 'history-tab-requests',
    },
    {
      id: EMPLOYEE_HISTORY_CONSTANTS.TABS.ISSUES,
      label: EMPLOYEE_HISTORY_CONSTANTS.TAB_LABELS.issues,
      icon: AlertTriangle,
      testId: 'history-tab-issues',
    },
    {
      id: EMPLOYEE_HISTORY_CONSTANTS.TABS.ALLOCATIONS,
      label: EMPLOYEE_HISTORY_CONSTANTS.TAB_LABELS.allocations,
      icon: RotateCcw,
      testId: 'history-tab-allocations',
    },
    {
      id: EMPLOYEE_HISTORY_CONSTANTS.TABS.PROFILE,
      label: EMPLOYEE_HISTORY_CONSTANTS.TAB_LABELS.profile,
      icon: User,
      testId: 'history-tab-profile',
    },
  ];

  const hasActiveFilters =
    search.trim() !== '' ||
    actionFilter !== EMPLOYEE_HISTORY_CONSTANTS.TABS.ALL ||
    activeTab !== EMPLOYEE_HISTORY_CONSTANTS.TABS.ALL;

  return (
    <div
      data-testid="employee-history-filter-bar"
      className="space-y-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-left"
    >
      {/* 1. Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar mb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = tabCounts[tab.id] || 0;
          const unread = tabUnreadCounts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              type="button"
              data-testid={tab.testId}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer select-none',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={cn(
                  'px-1.5 py-0.2 rounded-full text-[10px] font-bold font-mono',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
                )}
              >
                {count}
              </span>
              {unread > 0 && (
                <span
                  title={EMPLOYEE_HISTORY_CONSTANTS.FILTER_BAR.UNREAD_TOOLTIP(unread)}
                  className={cn(
                    'size-2 rounded-full shrink-0',
                    isActive ? 'bg-amber-300' : 'bg-primary animate-pulse',
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 2. Search & Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            type="text"
            data-testid="history-search-input"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={EMPLOYEE_HISTORY_CONSTANTS.FILTER_BAR.SEARCH_PLACEHOLDER}
            className="pl-9 pr-8 h-9 text-xs sm:text-sm rounded-xl border-slate-200 dark:border-slate-800 focus-visible:ring-primary"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              title={EMPLOYEE_HISTORY_CONSTANTS.FILTER_BAR.CLEAR_SEARCH_TITLE}
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Dropdowns & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Action Filter Dropdown */}
          <div className="w-40 sm:w-44">
            <Select
              data-testid="history-action-filter"
              value={actionFilter}
              onValueChange={onActionFilterChange}
              options={EMPLOYEE_HISTORY_CONSTANTS.ACTION_FILTERS}
              triggerIcon={<Filter className="size-3.5 text-slate-400" />}
              className="h-9 text-xs rounded-xl"
            />
          </div>

          {/* Sort Order Dropdown */}
          <div className="w-36 sm:w-40">
            <Select
              data-testid="history-sort-order"
              value={sortOrder}
              onValueChange={(value) => onSortOrderChange(value as 'newest' | 'oldest')}
              options={EMPLOYEE_HISTORY_CONSTANTS.SORT_OPTIONS}
              triggerIcon={<ArrowUpDown className="size-3.5 text-slate-400" />}
              className="h-9 text-xs rounded-xl"
            />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              data-testid="history-clear-filters"
              onClick={onClearFilters}
              className="h-9 px-3 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-xl cursor-pointer"
            >
              <X className="size-3.5 mr-1" />
              <span>{EMPLOYEE_HISTORY_CONSTANTS.FILTER_BAR.CLEAR_BUTTON}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeHistoryFilterBar;
