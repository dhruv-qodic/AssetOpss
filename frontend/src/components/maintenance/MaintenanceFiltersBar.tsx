import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, Tag, Layers, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useCategoryStore } from '@/store/useCategoryStore';
import type { MaintenanceStatus } from '@/types/maintenance';
import { MAINTENANCE_FILTERS_BAR_CONSTANTS } from '@/components/maintenance/constants/MaintenanceFiltersBar.constants';

/**
 * Props interface for MaintenanceFiltersBar component
 * @property {string} search - Search query term filtering maintenance tickets
 * @property {(value: string) => void} onSearchChange - Callback invoked when search input changes
 * @property {MaintenanceStatus | 'Overdue' | 'All'} statusFilter - Active status filter or 'All'
 * @property {(value: MaintenanceStatus | 'Overdue' | 'All') => void} onStatusFilterChange - Callback invoked when status selection changes
 * @property {string} categoryFilter - Active asset category filter or 'All'
 * @property {(value: string) => void} onCategoryFilterChange - Callback invoked when category selection changes
 * @property {() => void} onClearFilters - Callback invoked to reset all active filters
 * @property {number} totalFiltered - Number of tickets matching the active filters
 * @property {number} totalCount - Total number of tickets loaded
 */
export interface MaintenanceFiltersBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: MaintenanceStatus | 'Overdue' | 'All';
  onStatusFilterChange: (value: MaintenanceStatus | 'Overdue' | 'All') => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  onClearFilters: () => void;
  totalFiltered: number;
  totalCount: number;
}

/**
 * @description: Interactive filtering toolbar for maintenance tickets including search, status, and category dropdowns
 * @param {MaintenanceFiltersBarProps} props - Component properties for maintenance filters
 * @returns {React.ReactElement} Maintenance filter toolbar component JSX
 */
export const MaintenanceFiltersBar: React.FC<MaintenanceFiltersBarProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onClearFilters,
  totalFiltered,
  totalCount,
}) => {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const isFiltered =
    search.trim() !== '' ||
    statusFilter !== MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE ||
    categoryFilter !== MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE;
  const categories = useCategoryStore((state) => state.categories);

  const statusOptions = [
    {
      label: translateMaintenance('filters.allStatuses', {
        defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_STATUSES_LABEL,
      }),
      value: MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE,
    },
    {
      label: translateMaintenance('statuses.OPEN', { defaultValue: 'Open' }),
      value: 'Open',
    },
    {
      label: translateMaintenance('statuses.IN_PROGRESS', { defaultValue: 'In Progress' }),
      value: 'In Progress',
    },
    {
      label: translateMaintenance('statuses.OVERDUE', { defaultValue: 'Overdue' }),
      value: 'Overdue',
    },
    {
      label: translateMaintenance('statuses.COMPLETED', { defaultValue: 'Completed' }),
      value: 'Completed',
    },
    {
      label: translateMaintenance('statuses.CANCELLED', { defaultValue: 'Cancelled' }),
      value: 'Cancelled',
    },
  ];

  const categoryOptions = [
    {
      label: translateMaintenance('filters.allCategories', {
        defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_CATEGORIES_LABEL,
      }),
      value: MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE,
    },
    ...categories.map((category) => ({
      label: category.name,
      value: category.name,
    })),
  ];

  const { STYLES } = MAINTENANCE_FILTERS_BAR_CONSTANTS;

  return (
    <div className={STYLES.CONTAINER}>
      <div className={STYLES.TOP_ROW}>
        {/* Search Input */}
        <div className={STYLES.SEARCH_WRAPPER}>
          <Search className={STYLES.SEARCH_ICON} />
          <Input
            id={MAINTENANCE_FILTERS_BAR_CONSTANTS.SEARCH_INPUT_ID}
            data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.SEARCH_INPUT_TEST_ID}
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={translateMaintenance('filters.searchPlaceholder', {
              defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.SEARCH_PLACEHOLDER,
            })}
            className={STYLES.SEARCH_INPUT}
          />
          {search && (
            <button
              type="button"
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.CLEAR_SEARCH_BUTTON_TEST_ID}
              onClick={() => onSearchChange('')}
              className={STYLES.CLEAR_SEARCH_BUTTON}
              aria-label={translateMaintenance('filters.clearSearchAria', {
                defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.CLEAR_SEARCH_ARIA_LABEL,
              })}
            >
              <X className={STYLES.CLEAR_SEARCH_ICON} />
            </button>
          )}
        </div>

        {/* Dropdown Filters */}
        <div className={STYLES.CONTROLS_ROW}>
          {/* Status Filter */}
          <div className={STYLES.SELECT_WRAPPER}>
            <Select
              id={MAINTENANCE_FILTERS_BAR_CONSTANTS.STATUS_FILTER_ID}
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.STATUS_FILTER_TEST_ID}
              aria-label={MAINTENANCE_FILTERS_BAR_CONSTANTS.STATUS_FILTER_ARIA_LABEL}
              value={statusFilter}
              onValueChange={(value) =>
                onStatusFilterChange(value as MaintenanceStatus | 'Overdue' | 'All')
              }
              options={statusOptions}
              className={STYLES.SELECT_INPUT}
            />
          </div>

          {/* Category Filter */}
          <div className={STYLES.SELECT_WRAPPER}>
            <Select
              id={MAINTENANCE_FILTERS_BAR_CONSTANTS.CATEGORY_FILTER_ID}
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.CATEGORY_FILTER_TEST_ID}
              aria-label={MAINTENANCE_FILTERS_BAR_CONSTANTS.CATEGORY_FILTER_ARIA_LABEL}
              value={categoryFilter}
              onValueChange={onCategoryFilterChange}
              options={categoryOptions}
              className={STYLES.SELECT_INPUT}
            />
          </div>

          {/* Clear Filters Button */}
          {isFiltered && (
            <Button
              type="button"
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.RESET_BUTTON_TEST_ID}
              variant="outline"
              onClick={onClearFilters}
              className={STYLES.RESET_BUTTON}
            >
              <RotateCcw className={STYLES.RESET_ICON} />
              <span>
                {translateMaintenance('filters.reset', {
                  defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.RESET_BUTTON,
                })}
              </span>
            </Button>
          )}
        </div>
      </div>

      {/* Results Status Line */}
      <div className={STYLES.STATUS_LINE}>
        <div className={STYLES.COUNT_WRAPPER}>
          <Layers className={STYLES.COUNT_ICON} />
          <span>
            {translateMaintenance('filters.showing', {
              defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.SHOWING,
            })}{' '}
            <strong className={STYLES.COUNT_HIGHLIGHT}>{totalFiltered}</strong>{' '}
            {translateMaintenance('filters.of', {
              defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.OF,
            })}{' '}
            <strong className={STYLES.COUNT_HIGHLIGHT}>{totalCount}</strong>{' '}
            {translateMaintenance('filters.tickets', {
              defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.TICKETS,
            })}
          </span>
          {isFiltered && (
            <span className={STYLES.FILTERED_BADGE}>
              {translateMaintenance('filters.filtered', {
                defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.FILTERED_BADGE,
              })}
            </span>
          )}
        </div>

        <div className={STYLES.ACTIVE_TAGS_WRAPPER}>
          {statusFilter !== MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE && (
            <span
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.ACTIVE_STATUS_BADGE_TEST_ID}
              className={STYLES.ACTIVE_TAG_BADGE}
            >
              <Tag className={STYLES.ACTIVE_TAG_ICON} />
              {translateMaintenance('filters.statusPrefix', {
                defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.STATUS_BADGE_PREFIX,
              })}
              {translateMaintenance(
                `statuses.${statusFilter === 'Overdue' ? 'OVERDUE' : statusFilter === 'In Progress' ? 'IN_PROGRESS' : statusFilter.toUpperCase()}`,
                { defaultValue: statusFilter },
              )}
            </span>
          )}
          {categoryFilter !== MAINTENANCE_FILTERS_BAR_CONSTANTS.ALL_VALUE && (
            <span
              data-testid={MAINTENANCE_FILTERS_BAR_CONSTANTS.ACTIVE_CATEGORY_BADGE_TEST_ID}
              className={STYLES.ACTIVE_TAG_BADGE}
            >
              <Tag className={STYLES.ACTIVE_TAG_ICON} />
              {translateMaintenance('filters.categoryPrefix', {
                defaultValue: MAINTENANCE_FILTERS_BAR_CONSTANTS.CATEGORY_BADGE_PREFIX,
              })}
              {categoryFilter}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MaintenanceFiltersBar;
