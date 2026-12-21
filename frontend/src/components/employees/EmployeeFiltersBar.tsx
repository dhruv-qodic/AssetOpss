import React, { useTransition } from 'react';
import { Search, X, Building2, Activity, UserCheck, ArrowUpDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import {
  EMPLOYEE_FILTERS_PLACEHOLDERS,
  EMPLOYEE_FILTERS_LABELS,
  EMPLOYEE_FILTERS_DEFAULT_SORT,
  EMPLOYEE_FILTERS_SORT_KEY_MAP,
  EMPLOYEE_FILTERS_MESSAGES,
  EMPLOYEE_FILTERS_TYPES,
} from '@/components/employees/constants/EmployeeFiltersBar.constants';
import {
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYEE_TYPE_OPTIONS,
  EMPLOYEE_SORT_OPTIONS,
} from '@/constant/employee.constants';
import { useDepartmentStore } from '@/store/useDepartmentStore';

/**
 * Props for FilterDropdown component
 * @property {string} label - Display label for the dropdown filter
 * @property {React.ReactNode} [icon] - Optional leading icon node
 * @property {T} value - Currently active selected value
 * @property {{ label: string; value: T }[]} options - Available options list
 * @property {(value: T) => void} onChange - Callback triggered when selection changes
 */
interface FilterDropdownProps<T extends string> {
  label: string;
  icon?: React.ReactNode;
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}

/**
 * @description: Reusable dropdown selector for employee filters delegating to UI Select component
 * @param {FilterDropdownProps<T>} props - Component properties for the filter dropdown
 * @returns {JSX.Element} Filter dropdown component JSX
 */
function FilterDropdown<T extends string>({
  label,
  icon,
  value,
  options,
  onChange,
}: FilterDropdownProps<T>) {
  const selectId = `filter-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex-1 min-w-[130px] sm:min-w-[160px] space-y-1 text-left">
      <label
        htmlFor={selectId}
        className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
      >
        {icon}
        <span>{label}</span>
      </label>
      <Select
        id={selectId}
        aria-label={label}
        value={value}
        onValueChange={(selectedValue) => onChange(selectedValue as T)}
        options={options}
      />
    </div>
  );
}

/**
 * @description: Filter toolbar for employees table containing search input, department/status/type dropdowns, and sorting
 * @returns {JSX.Element} Employee filters bar component JSX
 */
export const EmployeeFiltersBar: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const [isPending, startTransition] = useTransition();

  const departments = useDepartmentStore((state) => state.departments);
  const filters = useEmployeeStore((state) => state.filters);
  const setSearch = useEmployeeStore((state) => state.setSearch);
  const setDepartment = useEmployeeStore((state) => state.setDepartment);
  const setStatus = useEmployeeStore((state) => state.setStatus);
  const setType = useEmployeeStore((state) => state.setType);
  const setSortBy = useEmployeeStore((state) => state.setSortBy);
  const resetFilters = useEmployeeStore((state) => state.resetFilters);

  const allLabel = translateEmployees('filters.all', {
    defaultValue: EMPLOYEE_FILTERS_LABELS.ALL,
  });

  const departmentOptions = [
    { label: allLabel, value: EMPLOYEE_FILTERS_LABELS.ALL },
    ...departments.map((department) => ({
      label: translateEmployees(`departments.${department.name}`, {
        defaultValue: department.name,
      }),
      value: department.name,
    })),
  ];

  const statusOptions = [
    { label: allLabel, value: EMPLOYEE_FILTERS_LABELS.ALL },
    ...EMPLOYEE_STATUS_OPTIONS.map((statusOption) => ({
      label: translateEmployees(`statuses.${statusOption.value}`, {
        defaultValue: statusOption.label,
      }),
      value: statusOption.value,
    })),
  ];

  const typeOptions = [
    { label: allLabel, value: EMPLOYEE_FILTERS_LABELS.ALL },
    ...EMPLOYEE_TYPE_OPTIONS.map((typeOption) => ({
      label: translateEmployees(
        `types.${typeOption.value === EMPLOYEE_FILTERS_TYPES.FULL_TIME ? EMPLOYEE_FILTERS_TYPES.FULL_TIME_KEY : typeOption.value}`,
        {
          defaultValue: typeOption.label,
        },
      ),
      value: typeOption.value,
    })),
  ];

  const sortOptions = EMPLOYEE_SORT_OPTIONS.map((sortOption) => ({
    label: translateEmployees(
      `sort.${EMPLOYEE_FILTERS_SORT_KEY_MAP[sortOption.value] || sortOption.value}`,
      {
        defaultValue: sortOption.label,
      },
    ),
    value: sortOption.value,
  }));

  const hasActiveFilters =
    filters.search !== '' ||
    filters.department !== EMPLOYEE_FILTERS_LABELS.ALL ||
    filters.status !== EMPLOYEE_FILTERS_LABELS.ALL ||
    filters.type !== EMPLOYEE_FILTERS_LABELS.ALL ||
    filters.sortBy !== EMPLOYEE_FILTERS_DEFAULT_SORT;

  return (
    <div className="space-y-3.5 select-none">
      {/* Search Bar Input */}
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Search className="size-4.5" />
        </div>
        <Input
          type="text"
          value={filters.search}
          onChange={(event) => {
            const searchValue = event.target.value;
            startTransition(() => {
              setSearch(searchValue);
            });
          }}
          placeholder={translateEmployees('searchPlaceholder', {
            defaultValue: EMPLOYEE_FILTERS_PLACEHOLDERS.SEARCH,
          })}
          className="h-11 pl-10.5 pr-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 rounded-md shadow-2xs focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => {
              startTransition(() => {
                setSearch('');
              });
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Filter Dropdowns Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-end">
        {/* Department Filter */}
        <FilterDropdown
          label={translateEmployees('filters.department', {
            defaultValue: EMPLOYEE_FILTERS_LABELS.DEPARTMENT,
          })}
          icon={<Building2 className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={filters.department}
          options={departmentOptions}
          onChange={(selectedValue) => {
            startTransition(() => {
              setDepartment(selectedValue);
            });
          }}
        />

        {/* Status Filter */}
        <FilterDropdown
          label={translateEmployees('filters.status', {
            defaultValue: EMPLOYEE_FILTERS_LABELS.STATUS,
          })}
          icon={<Activity className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={filters.status}
          options={statusOptions}
          onChange={(selectedValue) => {
            startTransition(() => {
              setStatus(selectedValue);
            });
          }}
        />

        {/* Employment Type Filter */}
        <FilterDropdown
          label={translateEmployees('filters.type', {
            defaultValue: EMPLOYEE_FILTERS_LABELS.TYPE,
          })}
          icon={<UserCheck className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={filters.type || EMPLOYEE_FILTERS_LABELS.ALL}
          options={typeOptions}
          onChange={(selectedValue) => {
            startTransition(() => {
              setType(selectedValue);
            });
          }}
        />

        {/* Sort Filter */}
        <FilterDropdown
          label={translateEmployees('sort.label', {
            defaultValue: EMPLOYEE_FILTERS_LABELS.SORT,
          })}
          icon={<ArrowUpDown className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={filters.sortBy}
          options={sortOptions}
          onChange={(selectedValue) => {
            startTransition(() => {
              setSortBy(selectedValue);
            });
          }}
        />
      </div>

      {/* Active Filter Chips / Reset */}
      {(hasActiveFilters || isPending) && (
        <div className="flex items-center gap-2 pt-1">
          {hasActiveFilters && (
            <>
              <span className="text-[11px] text-slate-500 font-medium">
                {translateEmployees('filters.activeFilters', {
                  defaultValue: EMPLOYEE_FILTERS_LABELS.ACTIVE_FILTERS,
                })}
              </span>
              <button
                type="button"
                onClick={() => {
                  startTransition(() => {
                    resetFilters();
                  });
                }}
                className="text-[11px] text-primary hover:underline font-medium cursor-pointer"
              >
                {translateEmployees('filters.clearAll', {
                  defaultValue: EMPLOYEE_FILTERS_LABELS.CLEAR_ALL,
                })}
              </button>
            </>
          )}
          {isPending && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary ml-auto animate-pulse">
              <span className="size-1.5 rounded-full bg-primary animate-ping" />
              <span>{EMPLOYEE_FILTERS_MESSAGES.FILTERING}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeFiltersBar;
